// Local-only coordinator for two independent GOOD inventories.
// The queue never reads live inventory, UI state or simulator implementation.
const terminal = new Set(['completed', 'failed', 'cancelled'])
const jobTerminal = new Set(['done', 'error', 'cancelled'])
const jobStates = new Set(['queued', 'running', ...jobTerminal])
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const cancelledError = () => new DOMException('Сравнение отменено.', 'AbortError')

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return value
  seen.add(value)
  // Plans are JSON request snapshots, not mutable classes or collection types.
  if (!Array.isArray(value) && ![Object.prototype, null].includes(Object.getPrototypeOf(value)))
    throw new TypeError('Expected a plain JSON snapshot.')
  for (const entry of Object.values(value)) deepFreeze(entry, seen)
  return Object.freeze(value)
}

function snapshot(value) {
  return deepFreeze(structuredClone(value))
}

function notify(callback, ...args) {
  // A renderer must not change the state of a running queue or mask its result.
  try {
    const possiblePromise = callback(...args)
    possiblePromise?.catch?.(() => {})
  } catch { /* UI callback failed; transport state is still authoritative. */ }
}

/**
 * Start two independent plans sequentially, or one explicit remaining plan. The caller owns
 * request validation and verification of measured simulator results.
 *
 * run(plan, { signal, index }) must resolve a verified result, or throw.
 * cancel() is cooperative: the queue waits for run to settle before becoming
 * cancelled. It will never launch the second job after an abort or error.
 */
export function createComparisonQueue(plans, { run, onProgress = () => {}, allowSingle = false } = {}) {
  if (!Array.isArray(plans) || plans.length !== 2 && !(allowSingle === true && plans.length === 1)) throw new TypeError('Exactly two comparison plans required unless resuming a single remaining plan.')
  if (typeof run !== 'function') throw new TypeError('Comparison runner required.')
  if (typeof onProgress !== 'function') throw new TypeError('Invalid progress callback.')
  for (const plan of plans) {
    if (!object(plan) || typeof plan.profileId !== 'string' || !plan.profileId.trim() || !object(plan.request))
      throw new TypeError('A profile ID and request snapshot are required.')
  }
  if (plans.length === 2 && plans[0].profileId === plans[1].profileId) throw new TypeError('Choose two different inventories.')
  const steps = snapshot(plans)
  const controller = new AbortController()
  let state = 'idle', promise = null, index = -1, entries = []

  const resultList = () => Object.freeze(entries.slice())
  function emit(status, error) {
    notify(onProgress, Object.freeze({
      status, index, plan: steps[index] ?? null, results: resultList(),
      ...(error !== undefined ? { error } : {}),
    }))
  }
  function finish(status, error) {
    state = status
    const outcome = Object.freeze({
      status, results: resultList(), ...(error !== undefined ? { error } : {}),
    })
    emit(status, error)
    return outcome
  }

  async function execute() {
    try {
      for (let i = 0; i < steps.length; i++) {
        if (controller.signal.aborted) return finish('cancelled')
        index = i
        emit('running')
        // onProgress may itself synchronously request cancellation.
        if (controller.signal.aborted) return finish('cancelled')
        const result = await run(steps[i], { signal: controller.signal, index: i })
        if (controller.signal.aborted) return finish('cancelled')
        if (result === undefined || result === null) throw Error('Comparison runner returned no result.')
        entries.push(Object.freeze({ plan: steps[i], result: snapshot(result) }))
      }
      return finish('completed')
    } catch (error) {
      return controller.signal.aborted || error?.name === 'AbortError'
        ? finish('cancelled') : finish('failed', error)
    }
  }

  return Object.freeze({
    get status() { return state },
    start() {
      if (!promise) {
        if (state === 'idle') state = 'running'
        // Assign before invoking run or callbacks: concurrent starts share
        // the same promise even if a synchronous progress handler starts again.
        promise = Promise.resolve().then(execute)
      }
      return promise
    },
    cancel() {
      if (terminal.has(state) || state === 'cancelling' || controller.signal.aborted) return false
      if (state === 'idle') {
        controller.abort()
        // Establish a single terminal promise, even if no caller starts it.
        state = 'cancelling'
        promise = Promise.resolve().then(execute)
      } else {
        state = 'cancelling'
        controller.abort()
      }
      emit('cancelling')
      return true
    },
  })
}

function abortableDelay(ms, signal) {
  if (signal.aborted) return Promise.reject(cancelledError())
  return new Promise((resolve, reject) => {
    const finish = () => {
      signal.removeEventListener('abort', abort)
      resolve()
    }
    const abort = () => {
      clearTimeout(timer)
      signal.removeEventListener('abort', abort)
      reject(cancelledError())
    }
    const timer = setTimeout(finish, ms)
    signal.addEventListener('abort', abort, { once: true })
  })
}

async function jsonBody(response, message) {
  if (!response?.headers?.get('content-type')?.toLowerCase().includes('json'))
    throw Error(message)
  try { return await response.json() }
  catch { throw Error(message) }
}

function errorMessage(body, fallback) {
  return typeof body?.error === 'string' && body.error.trim() ? body.error : fallback
}

/**
 * Independent transport for an exact queued plan. scoreFetch is the existing
 * revision-checking fetch from the app. No global active job ID is used.
 *
 * Don't cancel the initial POST prematurely: knowing its returned ID is the
 * only reliable way to revoke a job created just as the user cancels.
 */
export async function runComparisonJob(plan, {
  signal, index = 0, scoreFetch, onProgress = () => {}, pollInterval = 450,
} = {}) {
  if (!signal || typeof scoreFetch !== 'function' || !object(plan?.request))
    throw new TypeError('Comparison job requires a request, signal and fetch.')
  if (!Number.isFinite(pollInterval) || pollInterval < 0) throw new TypeError('Invalid poll interval.')
  if (signal.aborted) throw cancelledError()

  let id = null, lastState = null
  try {
    const start = await scoreFetch('/api/team-optimizer/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(plan.request),
    })
    let job = await jsonBody(start, 'Локальный сервер не вернул прогресс сравнения.')
    // Capture any trustworthy ID even on an invalid response, so cancellation
    // or a malformed response can't leave a known job running in the background.
    if (typeof job?.id === 'string' && job.id && job.id.length <= 128) id = job.id
    if (signal.aborted) throw cancelledError()
    if (!start.ok) throw Error(errorMessage(job, 'Не удалось начать расчёт сравнения.'))
    if (!id) throw Error('Расчёт сравнения не вернул идентификатор.')

    for (;;) {
      if (signal.aborted) throw cancelledError()
      if (!object(job) || job.id !== id || !jobStates.has(job.state))
        throw Error('Сервер вернул некорректный идентификатор или статус расчёта.')
      lastState = job.state
      notify(onProgress, job, index, plan)
      if (signal.aborted) throw cancelledError()
      if (job.state === 'done') {
        if (!object(job.result)) throw Error('Расчёт завершён без результата.')
        return job.result
      }
      if (job.state === 'error') throw Error(errorMessage(job, 'Расчёт сравнения завершился ошибкой.'))
      if (job.state === 'cancelled') throw cancelledError()

      await abortableDelay(pollInterval, signal)
      const req = await scoreFetch('/api/team-optimizer/jobs/' + encodeURIComponent(id), {
        method: 'GET', cache: 'no-store', signal,
      })
      job = await jsonBody(req, 'Не удалось прочитать прогресс расчёта сравнения.')
      if (signal.aborted) throw cancelledError()
      if (!req.ok) throw Error(errorMessage(job, 'Расчёт сравнения больше недоступен.'))
    }
  } catch (error) {
    // If fetch reports an AbortError after cancellation, standardize it.
    if (signal.aborted) throw cancelledError()
    throw error
  } finally {
    if (id && !jobTerminal.has(lastState)) {
      // No already-aborted signal on DELETE. Wait before releasing the queue.
      try {
        await scoreFetch('/api/team-optimizer/jobs/' + encodeURIComponent(id), {
          method: 'DELETE', cache: 'no-store', keepalive: true,
        })
      } catch { /* No known viable cleanup path; reject rather than start B. */ }
    }
  }
}
