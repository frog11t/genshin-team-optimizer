// Reversible local UI language switch. Nothing here modifies inventories,
// rotations, form values, score data, job state, or server requests.
;(function(){
 'use strict'
 const KEY='go-team-language-v1'
 const dictionaries=Array.isArray(window.GO_I18N_DICTIONARIES)?window.GO_I18N_DICTIONARIES:[]
 const exact=Object.assign(Object.create(null),...dictionaries.map(d=>d?.exact||{}))
 const fragments=Object.assign(Object.create(null),...dictionaries.map(d=>d?.fragments||{}))
 const patterns=dictionaries.flatMap(d=>Array.isArray(d?.patterns)?d.patterns:[]).flatMap(entry=>{
  try{const [pattern,replacement]=entry;return [[Object.prototype.toString.call(pattern)==='[object RegExp]'?new RegExp(pattern.source,pattern.flags):new RegExp(pattern,'u'),replacement]]}catch{return []}
 })
 const escaped=s=>s.replace(/[.*+?^$`{}()|[\]\\]/g,'\\$&')
 const keys=Object.keys(fragments).filter(Boolean).sort((a,b)=>b.length-a.length)
 const fragmentPattern=keys.length?new RegExp('(?<![\\p{L}\\p{N}_])(?:'+keys.map(escaped).join('|')+')(?![\\p{L}\\p{N}_])','gu'):null
 function toEnglish(value,split=true){
  if(typeof value!=='string'||!value)return value
  if(Object.hasOwn(exact,value))return exact[value]
  const trimmed=value.trim()
  if(!trimmed)return value
  if(Object.hasOwn(exact,trimmed))return value.slice(0,value.indexOf(trimmed))+exact[trimmed]+value.slice(value.indexOf(trimmed)+trimmed.length)
  if(!/[А-Яа-яЁё]/.test(trimmed)&&!/^[A-Za-z][A-Za-z0-9_-]{1,120}$/.test(trimmed))return value
  let translated=trimmed
  for(const [re,replacement] of patterns){
   try{re.lastIndex=0;translated=translated.replace(re,replacement)}catch{/* A malformed optional rule cannot disable the UI. */}
  }
  if(fragmentPattern)translated=translated.replace(fragmentPattern,s=>fragments[s])
  if(split&&(/[А-Яа-яЁё]/.test(translated)||/[_-]/.test(translated))&&/\s[·|]\s|:\s/.test(translated))translated=translated.split(/(\s+[·|]\s+|:\s+)/u).map(part=>toEnglish(part,false)).join('')
  if(translated===trimmed)return value
  const begin=value.indexOf(trimmed)
  return value.slice(0,begin)+translated+value.slice(begin+trimmed.length)
 }
 let language='ru'
 try{if(window.localStorage.getItem(KEY)==='en')language='en'}catch{/* Browser storage may be disabled. */}
 const textRecords=new WeakMap(),attributeRecords=new WeakMap()
 const ATTRS=['title','placeholder','aria-label','aria-description','aria-valuetext','alt','label']
 const FORBIDDEN='[data-i18n-skip],script,style,pre,code,noscript'
 const isLiveText=node=>{
  const parent=node.parentElement
  if(!parent||parent.closest(FORBIDDEN+',textarea'))return false
  // An option without a declared value derives it from its visible text.
  const option=parent.closest('option')
  return !option||option.hasAttribute('value')
 }
 const elementAllowed=node=>!node.closest(FORBIDDEN)
 const t=value=>language==='en'?toEnglish(value):value
 function replaceText(node){
  if(!isLiveText(node))return
  const current=node.nodeValue,old=textRecords.get(node)
  // App code may update an existing node in either language mode. When the
  // observed value differs from our last rendering it is a new source string.
  const source=old&&old.shown===current?old.source:current
  const desired=t(source)
  textRecords.set(node,{source,shown:desired})
  if(desired!==current)node.nodeValue=desired
 }
 function replaceAttribute(node,key){
  if(!elementAllowed(node)||!ATTRS.includes(key))return
  if(key==='label'&&!['OPTION','OPTGROUP'].includes(node.tagName))return
  if(key==='label'&&node.tagName==='OPTION'&&!node.hasAttribute('value'))return
  let map=attributeRecords.get(node)
  if(!map){map=new Map();attributeRecords.set(node,map)}
  if(!node.hasAttribute(key)){map.delete(key);return}
  const current=node.getAttribute(key),old=map.get(key),source=old&&old.shown===current?old.source:current
  const desired=t(source)
  map.set(key,{source,shown:desired})
  if(desired!==current)node.setAttribute(key,desired)
 }
 function walk(node){
  if(node.nodeType===3){replaceText(node);return}
  if(node.nodeType===1){
   if(!elementAllowed(node))return
   for(const key of ATTRS)if(node.hasAttribute(key)||attributeRecords.get(node)?.has(key))replaceAttribute(node,key)
  }
  if(node.nodeType===1||node.nodeType===9||node.nodeType===11)
   for(const child of node.childNodes)walk(child)
 }
 let languageButton=null
 function bindButton(){
  const button=document.getElementById('language-toggle')
  if(!button)return
  if(languageButton!==button){
   languageButton=button
   button.setAttribute('data-i18n-skip','')
   button.addEventListener('click',()=>toggle())
  }
  const label=language==='ru'?'EN':'RU'
  const help=language==='ru'?'Переключить на английский':'Switch to Russian'
  if(button.textContent!==label)button.textContent=label
  if(button.getAttribute('aria-label')!==help)button.setAttribute('aria-label',help)
  if(button.getAttribute('title')!==help)button.setAttribute('title',help)
 }
 function refresh(){
  if(document.documentElement.lang!==language)document.documentElement.lang=language
  bindButton()
  walk(document.documentElement)
 }
 function toggle(next){
  language=next==='ru'||next==='en'?next:language==='ru'?'en':'ru'
  try{window.localStorage.setItem(KEY,language)}catch{/* Preference only; translator remains functional. */}
  refresh()
  return language
 }
 window.GO_TEAM_I18N=Object.freeze({t,toEnglish,toggle,refresh,get language(){return language}})
 // Observe new dynamic result cards, chart labels, status messages, profile
 // switches, and changed accessible descriptions. Track self-writes by value
 // so observer feedback never loses the original source or loops.
 const observer=new MutationObserver(records=>{
  bindButton()
  const nodes=new Set()
  for(const record of records){
   if(record.type==='attributes'){replaceAttribute(record.target,record.attributeName);continue}
   if(record.type==='characterData'){nodes.add(record.target);continue}
   for(const node of record.addedNodes)nodes.add(node)
  }
  for(const node of nodes)if(node.isConnected!==false)walk(node)
 })
 observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS})
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true})
 else refresh()
})()