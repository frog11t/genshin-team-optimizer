/* Local visualization for verified simulation detail DTO v1. No fetch, storage or dependency. */
(function (root) {
  'use strict'
  const finite = n => typeof n === 'number' && Number.isFinite(n)
  const num = n => finite(n) && n >= 0
  const list = v => Array.isArray(v) ? v : []
  const label = v => typeof v === 'string' || typeof v === 'number' ? String(v) : ''
  const number = Array.from({length: 5}, (_, d) => new Intl.NumberFormat('ru-RU', {maximumFractionDigits:d}))
  const fmt = (n, d=0) => finite(n) ? number[d].format(n) : '—'
  const dict = {
    targetoverlap:'Перекрытие целей', insufficientenergy:'Нехватка энергии', insufficientstamina:'Нехватка выносливости', swapcd:'Откат смены героя', skillcd:'Откат навыка', dashcd:'Откат рывка', burstcd:'Откат взрыва стихии',
    weapon:'Оружие', artifact:'Артефакт', element:'Стихия', round:'Круг', roundend:'Конец круга', application:'Наложение стихии', particle:'Частица', addingenergy:'Получение энергии', drainingenergy:'Расход энергии', specialskill:'Особый навык', highplunge:'Высокая атака в падении', lowplunge:'Низкая атака в падении', walk:'Шаг',
    pyro:'Пиро', hydro:'Гидро', electro:'Электро', cryo:'Крио', geo:'Гео', dendro:'Дендро', anemo:'Анемо', physical:'Физический', none:'Без стихии',
    attack:'Обычная атака', charge:'Заряженная атака', charged:'Заряженная атака', skill:'Элементальный навык', burst:'Взрыв стихии', dash:'Рывок', swap:'Смена героя', jump:'Прыжок', plunge:'Атака в падении', aim:'Прицеливание', hit:'Попадание', heal:'Лечение', shield:'Щит', action:'Действие', reaction:'Реакция', energy:'Энергия', damage:'Урон',
    vaporize:'Пар', melt:'Таяние', swirl:'Рассеивание', crystallize:'Кристаллизация', superconduct:'Сверхпроводник', overloaded:'Перегрузка', overload:'Перегрузка', electrocharged:'Заряжен', freeze:'Заморозка', frozen:'Заморозка', burning:'Горение', bloom:'Бутонизация', burgeon:'Цветение', hyperbloom:'Вегетация', quicken:'Стимуляция', aggravate:'Обострение', spread:'Разрастание', shatter:'Разбит', shatterdamage:'Разбит'
  }
  const friendly = key => {const k=label(key).toLowerCase().replace(/[ _-]/g,'');return Object.hasOwn(dict,k)?dict[k]:label(key)}
  const elementClass = key => ['pyro','hydro','electro','cryo','geo','dendro','anemo','physical'].includes(label(key).toLowerCase()) ? 'dd-ink-'+label(key).toLowerCase() : ''
  function renderDetailDashboard(detail, opts={}) {
    const doc = opts.document || root.document
    const e = (tag,cl='',str) => {
      const n=doc.createElement(tag)
      if (cl) n.className=cl
      if (str !== undefined) n.textContent=String(str)
      return n
    }
    const svg = (tag,attrs={}) => {
      const n=doc.createElementNS('http://www.w3.org/2000/svg',tag)
      for (const [k,v] of Object.entries(attrs)) n.setAttribute(k,String(v))
      return n
    }
    const titleOf = c => {
      const s=(typeof opts.nameOf==='function' && c?.key) ? opts.nameOf(c.key) : null
      return label(s) || label(c?.name) || label(c?.key) || 'Персонаж'
    }
    const notice = str => e('p','dd-note',str)
    const tag = (s) => e('span','dd-tag',s)
    const panel = (title,code) => {
      const n=e('div','dd-panel'); n.dataset.chart=code
      n.append(e('h4','dd-title',title)); return n
    }
    const more = (caption,make) => {
      const n=e('details','dd-more'), s=e('summary','',caption)
      n.append(s)
      let done=false
      n.addEventListener('toggle',()=>{if(n.open&&!done){done=true;make(n)}})
      return n
    }
    const rootNode=e('details','sim-dashboard'); rootNode.dataset.dashboard='v1'
    const opener=e('summary','dd-opener'); opener.append(e('span','dd-opener-title','Подробная статистика'))
    rootNode.append(opener)
    const ens=detail?.version===1 && detail?.ensemble?.scope==='ensemble' ? detail.ensemble : null
    if(ens&&Number.isSafeInteger(ens.iterations)&&ens.iterations>0) opener.append(tag('Прогонов: '+fmt(ens.iterations)))
    // The native warning flags are ensemble diagnostics, not proof that a
    // mandatory burst was missed. Show the actual flags even while collapsed.
    const warningKeys=['target_overlap','insufficient_energy','insufficient_stamina','swap_cd','skill_cd','dash_cd','burst_cd']
    const reportedWarnings=warningKeys.filter(k=>list(ens?.warnings).includes(k))
    if(reportedWarnings.length){
      const warnings=e('span','dd-warning-strip')
      warnings.append(e('span','dd-warning-title','Предупреждения симулятора:'))
      for(const key of reportedWarnings){
        const badge=e('span','dd-warning-tag',friendly(key))
        badge.title=key==='target_overlap'?'Цели перекрывались хотя бы в одном прогоне.':
          'Среднее ожидание по этой причине не меньше 1 с за прогон; это не обязательно означает пропуск ульты.'
        warnings.append(badge)
      }
      opener.append(warnings)
    }
    let hydrated=false
    rootNode.addEventListener('toggle',()=>{
      if(!rootNode.open || hydrated)return
      hydrated=true
      if(!ens){rootNode.append(notice('Для этого замера подробная статистика не сохранена.'));return}
      build(ens)
    })
    function rowsData(data) {
      return list(data).filter(x=>x&&label(x.key)&&num(x.value))
    }
    function bars(title,code,rows,unit,{pct=false,colors=false,digits=1}={}) {
      const data=rowsData(rows)
      if(!data.length)return null
      const n=panel(title,code), grid=e('ul','dd-bars')
      const sorted=data.slice().sort((a,b)=>b.value-a.value)
      const max=pct?100:sorted[0].value
      const draw=(item,ix)=>{
        const li=e('li','dd-barrow')
        const l=e('span','dd-key',label(item.display)||friendly(item.key))
        const value=e('span','dd-number',fmt(item.value,digits)+(unit?' '+unit:''))
        li.append(l,value)
        const s=svg('svg',{viewBox:'0 0 100 4',height:4,preserveAspectRatio:'none','aria-hidden':'true',focusable:'false',class:'dd-rail'})
        const w=max>0?Math.min(100,100*(item.value/max)):0
        s.append(svg('rect',{x:0,y:0,width:w,height:4,class:'dd-fill '+(colors?elementClass(item.key):'dd-ink-'+(ix%4))}))
        li.append(s); return li
      }
      sorted.slice(0,6).forEach((r,i)=>grid.append(draw(r,i)))
      n.append(grid)
      if(sorted.length>6)n.append(more('Ещё '+(sorted.length-6),d=>{
        const rest=e('ul','dd-bars'); sorted.slice(6).forEach((r,i)=>rest.append(draw(r,i+6)));d.append(rest)
      }))
      return n
    }
    function tabulation(captions,rows) {
      const wrap=e('div','dd-tablewrap'),t=e('table','dd-table'),h=e('thead'),hr=e('tr')
      for(const cap of captions){const th=e('th','',cap);th.scope='col';hr.append(th)} h.append(hr);t.append(h)
      const b=e('tbody')
      for(const r of rows){const tr=e('tr');for(const x of r)tr.append(e('td','',x));b.append(tr)}
      t.append(b);wrap.append(t);return wrap
    }
    function chart(title,code,entries,xunit,yunit,xdigits,ydigits) {
      // Each interval has its own real width: never infer or interpolate missing periods.
      const n=panel(title,code)
      const f=e('figure','dd-figure'), width=600,height=108
      let xmin=entries[0].a,xmax=entries[0].b,ymax=0
      for(const p of entries){xmin=Math.min(xmin,p.a);xmax=Math.max(xmax,p.b);ymax=Math.max(ymax,p.v)}
      const a=svg('svg',{viewBox:'0 0 '+width+' '+height,preserveAspectRatio:'none',role:'img','aria-label':title+'. По горизонтали: '+xunit+'. По вертикали: '+yunit+'. Числа в таблице ниже.',class:'dd-plot'})
      for(const yy of [0,0.5,1])a.append(svg('line',{x1:0,x2:width,y1:1+yy*(height-2),y2:1+yy*(height-2),class:'dd-gridline'}))
      for(const p of entries){
        const range=xmax-xmin
        const x=range?(p.a-xmin)/range*width:0
        const w=range?(p.b-p.a)/range*width:width
        const v=ymax?p.v/ymax*(height-3):0
        const bar=svg('rect',{x,y:height-1-v,width:Math.max(0,w),height:v,class:'dd-fill dd-plotbar'})
        const t=svg('title');t.textContent=(p.a===p.b?fmt(p.a,xdigits):fmt(p.a,xdigits)+'–'+fmt(p.b,xdigits))+' '+xunit+': '+fmt(p.v,ydigits)+' '+yunit
        bar.append(t);a.append(bar)
      }
      const y=e('div','dd-yaxis');y.append(e('span','',fmt(ymax,ydigits)+' '+yunit),e('span','','0'))
      const plot=e('div','dd-chart-body');plot.append(y,a)
      const axis=e('figcaption','dd-xaxis');axis.append(e('span','',fmt(xmin,xdigits)+' '+xunit),e('span','',fmt(xmax,xdigits)+' '+xunit))
      f.append(plot,axis);n.append(f)
      n.append(more('Значения графика', d=>d.append(tabulation(['От, '+xunit,'До, '+xunit,yunit],entries.map(v=>[fmt(v.a,xdigits),fmt(v.b,xdigits),fmt(v.v,ydigits)])))))
      return n
    }
    function histogram(o,iters){
      const h=o?.histogram
      if(!num(o?.min)||!num(o?.max)||o.max<o.min||!Array.isArray(h)||!h.length||h.length>1024||!h.every(v=>Number.isSafeInteger(v)&&v>=0)||!Number.isSafeInteger(iters)||iters<=0||h.reduce((a,b)=>a+b,0)!==iters)return null
      const step=(o.max-o.min)/h.length
      const entries=o.min===o.max?[{a:o.min,b:o.max,v:iters}]:h.map((v,i)=>({a:o.min+i*step,b:i===h.length-1?o.max:o.min+(i+1)*step,v}))
      const n=chart('Распределение DPS','dps-distribution',entries,'DPS','прогонов',1,0)
      if(num(o.q2))n.append(notice('Медиана: '+fmt(o.q2)+' DPS'))
      return n
    }
    function timeframe(t) {
      const points=list(t?.points)
      if(!points.length || points.length>4096 || !points.every((p,i)=>num(p?.startSeconds)&&num(p?.endSeconds)&&p.endSeconds>p.startSeconds&&(!i||p.startSeconds+1e-8>=points[i-1].endSeconds)&&num(p.dps)))return null
      const n=chart('DPS по времени','damage-timeline',points.map(p=>({a:p.startSeconds,b:p.endSeconds,v:p.dps})),'с','DPS',2,1)
      n.append(notice('Средний DPS за каждый интервал, не накопительный.'));return n
    }
    function addChildren(node,nodes){for(const v of nodes)if(v)node.append(v)}
    function perChar(chars) {
      if(!chars.some(c=>['damageSources','damageInstances','elements','reactions','energySources','actions','failedActions'].some(k=>rowsData(c[k]).length)||num(c.endingEnergy)))return null
      const n=panel('Подробности по герою','character-detail'),control=e('div','dd-switch'),detailArea=e('div','dd-grid')
      control.setAttribute('role','group');control.setAttribute('aria-label','Герой для подробной статистики')
      const buttons=[]
      function show(i){
        const c=chars[i]
        buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
        detailArea.replaceChildren()
        addChildren(detailArea,[
          bars('Источники урона','source-dps',c.damageSources,'DPS'),bars('Урон по стихиям','character-elements',c.elements,'DPS',{colors:true}),
          bars('Действия за прогон','actions',c.actions,''),bars('Срабатывания реакций','reactions',c.reactions,''),
          bars('Источники энергии¹','energy-sources',c.energySources,'ед.'),bars('Попадания по источникам','instances',c.damageInstances,''),
          rowsData(c.failedActions).some(x=>x.value>0)?bars('Время ожидания действий','failed-actions',rowsData(c.failedActions).filter(x=>x.value>0),'с',{digits:2}):null,
          num(c.endingEnergy)?notice('Энергия в конце: '+fmt(c.endingEnergy,1)+' ед.'):null])
        if(rowsData(c.energySources).length)detailArea.append(notice('¹ Энергия учитывается до ограничения шкалы.'))
        if(!detailArea.childElementCount)detailArea.append(notice('Для этого героя разбивка не записана.'))
      }
      chars.forEach((c,i)=>{const b=e('button','dd-pill',titleOf(c));b.type='button';buttons.push(b);b.addEventListener('click',()=>show(i));control.append(b)})
      n.append(control,detailArea);show(0);return n
    }
    function kpi(k,src,unit,digits,hint){
      if(!num(src?.mean))return null
      const n=e('div','dd-kpi');n.append(e('span','dd-kpi-label',k),e('strong','dd-kpi-value',fmt(src.mean,digits)+(unit?' '+unit:'')))
      if(hint)n.title=hint
      return n
    }
    function teamCards(chars) {
      if(!chars.length)return null
      const cards=e('div','dd-team');cards.setAttribute('aria-label','Персонажи отряда')
      chars.forEach((c,ix)=>{
        const card=e('div','dd-char')
        const icon=e('span','dd-avatar dd-avatar-'+ix)
        icon.setAttribute('aria-hidden','true'); icon.append(e('span','',titleOf(c).slice(0,1)))
        const asset=typeof opts.portrait==='function' && c.key? opts.portrait(c.key):null
        if(typeof asset==='string'&&/^[A-Za-z0-9_][A-Za-z0-9_.-]+\.(png|webp|jpg)$/.test(asset)&&!asset.includes('..')){
          const img=e('img');img.loading='lazy';img.decoding='async';img.alt=''
          const url='./media/'+asset,retryDelays=[300,1000,3000,7000]
          let retry=0,timer=null
          img.addEventListener('load',()=>{
            if(timer!==null){clearTimeout(timer);timer=null}
            icon.classList.add('with-image')
          })
          img.addEventListener('error',()=>{
            icon.classList.remove('with-image')
            if(timer!==null)return
            if(retry>=retryDelays.length){img.remove();return}
            const delay=retryDelays[retry++]
            timer=setTimeout(()=>{
              timer=null
              if(img.isConnected)img.src=url+'?icon-retry='+retry
            },delay)
          })
          icon.append(img);img.src=url
        }
        const body=e('span','dd-charcopy');body.append(e('strong','',titleOf(c)));if(num(c.dps))body.append(e('small','',fmt(c.dps)+' DPS'))
        card.append(icon,body);cards.append(card)
      })
      return cards
    }
    function samplePanel(sample,chars) {
      if(sample?.scope!=='sample'||!['ensemble-first-trial','control-sample'].includes(sample.relation)||!Array.isArray(sample.events))return null
      const n=more('Журнал одного прогона', (p)=>{
        const rel=sample.relation==='ensemble-first-trial'?'Первый прогон серии':'Отдельный контрольный прогон'
        const sub=rel+(sample.seed!=null?' · seed '+label(sample.seed):'')+'. Это не среднее по серии.'
        const evs=sample.events.filter(v=>v&&num(v.timeSeconds)&&label(v.kind))
        p.append(notice(sub))
        if(!evs.length){p.append(notice('Событий в записи нет.'));return}
        const names=new Map(chars.map(c=>[c.key,titleOf(c)]))
        let shown=0
        const events=e('ol','dd-events')
        const steps=e('button','dd-pill','Ещё события');steps.type='button'
        const counter=notice('');counter.setAttribute('aria-live','polite')
        const fill=()=>{
          for(const v of evs.slice(shown,shown+24)){
            const entry=e('li','dd-event'),at=e('time','dd-event-time',fmt(v.timeSeconds,2)+' с')
            const main=e('div','dd-event-copy');main.append(e('strong','',friendly(v.kind)+(v.actor?' · '+(names.get(v.actor)||label(v.actor)):'')))
            const pieces=[v.label&&friendly(v.label),Number.isSafeInteger(v.round)?'Круг '+v.round:null,v.source&&friendly(v.source),v.target!=null?'Цель '+label(v.target):null,v.element&&friendly(v.element),v.reaction&&friendly(v.reaction),finite(v.amount)?fmt(v.amount,1):null,v.crit===true?'крит':null,finite(v.energyBefore)&&finite(v.energyAfter)?fmt(v.energyBefore,1)+' → '+fmt(v.energyAfter,1)+' ед.':null].filter(Boolean)
            if(pieces.length)main.append(e('small','',[...new Set(pieces)].join(' · ')))
            entry.append(at,main);events.append(entry)
          }
          shown=Math.min(shown+24,evs.length);steps.hidden=shown>=evs.length
          counter.textContent='Показано событий: '+shown+' из '+evs.length+(sample.truncated?' в сохранённом фрагменте'+(Number.isSafeInteger(sample.totalEvents)?' (всего '+fmt(sample.totalEvents)+')':''):'')
        }
        steps.addEventListener('click',fill);p.append(events,counter,steps);fill()
      });n.dataset.dashboardPart='sample';return n
    }
    function build(data){
      const block=e('div','dd-content');block.dataset.dashboardPart='ensemble'
      const chars=list(data.characters).filter(c=>c&&label(c.key)).slice(0,4)
      const cards=teamCards(chars);if(cards)block.append(cards)
      const oo=data.overview||{};const kpis=e('div','dd-kpis')
      const peak=opts.peak
      const peakCard=num(peak?.dps)&&peak.dps>0?kpi('Пик накопительного DPS',{mean:peak.dps},'',0):null
      if(peakCard&&num(peak.atSeconds))peakCard.append(e('small','dd-kpi-label','на '+fmt(peak.atSeconds,2)+' с'))
      addChildren(kpis,[
        kpi('Средний DPS',oo.dps,'',0),peakCard,kpi('Урон за прогон',oo.totalDamage,'',0),kpi('Длительность',oo.duration,'с',2),
        kpi('Реакции / с',oo.rps,'',2),kpi('Энергия / с',oo.eps,'',2,'Предложенная энергия до ограничения шкалы; не восстановление энергии в %.'),
        kpi('Лечение / с',oo.hps,'HP',1),kpi('Средний щит',oo.shp,'HP',1,'Средняя по времени нормализованная эффективная прочность щита.')])
      if(kpis.childElementCount)block.append(kpis)
      const targetSettings=[]
      if(Number.isInteger(opts.targetLevel)&&opts.targetLevel>0)targetSettings.push('ур. '+fmt(opts.targetLevel))
      if(finite(opts.targetResistance))targetSettings.push('базовое сопротивление '+fmt(100*opts.targetResistance,2)+'%')
      if(targetSettings.length)block.append(notice('Цель: '+targetSettings.join(' · ')))
      if(data.omitted && Object.values(data.omitted).some(v=>Number.isSafeInteger(v)&&v>0))block.append(notice('В длинных списках сохранены только основные источники.'))
      const grid=e('div','dd-grid')
      const rows=(k)=>chars.filter(c=>num(c[k])).map(c=>({key:c.key,display:titleOf(c),value:c[k]}))
      const distribution=histogram(oo.dps,data.iterations),timeline=timeframe(data.timeline)
      addChildren(grid,[distribution,timeline,bars('DPS по героям','character-dps',rows('dps'),'DPS'),
        bars('DPS по стихиям','element-dps',data.elements,'DPS',{colors:true}),bars('Время на поле','field-time',rows('fieldSeconds'),'с')])
      list(data.targets).forEach((t,ix)=>{
        if(!t)return
        const targetName=label(t.name)||'Цель '+(ix+1)
        if(num(t.dps)||rowsData(t.aura).length){
          const part=panel(targetName,'target');if(num(t.dps))part.append(notice('Урон по цели: '+fmt(t.dps)+' DPS'))
          addChildren(part,[bars('Время действия ауры','target-aura',t.aura,'%',{pct:true,colors:true})]);grid.append(part)
        }
      })
      if(grid.childElementCount)block.append(grid)
      const charPanel=perChar(chars);if(charPanel)block.append(charPanel)
      if(!block.childElementCount)block.append(notice('Подробные показатели не записаны для этого результата.'))
      rootNode.append(block)
      const sample=samplePanel(detail.sample,chars);if(sample)rootNode.append(sample)
    }
    return rootNode
  }
  root.GO_TEAM_DETAIL_DASHBOARD = Object.freeze({renderDetailDashboard})
})(globalThis)
