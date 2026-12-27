'use strict'
const $=id=>document.getElementById(id), E=Engine, now=()=>performance.now()/1000
const save=(k,v)=>{try{localStorage.setItem('still2-'+k,JSON.stringify(v));return true}catch{return false}}
const load=k=>{try{return JSON.parse(localStorage.getItem('still2-'+k))}catch{return null}}
const time=t=>{let s=Math.floor(Math.max(0,t)),pad=n=>String(n).padStart(2,'0');return(s>=3600?pad(Math.floor(s/3600))+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60)}
let sample,sampleVoice,testStart,testEnd,loadId=0
let thirdRows=load('partThree7')
if(!PartThree.matches(thirdRows))thirdRows=null
const threeSelected=()=>!!thirdRows&&english===thirdRows
const signed=x=>(x>=0?'+':'−')+Math.abs(x).toFixed(1)+'s'
// The built-in edition takes precedence over any files saved by older versions.
let otherTrack=load('custom6')
let full=false,english=otherTrack?.lines?.length?otherTrack.lines:null,customStart=0,scene,start,end,limit
let filename=english?otherTrack.name:''
if(thirdRows&&load('edition7')===3){english=thirdRows;filename='Dune: Part Three'}
function updateSample(){
 const three=threeSelected()
 testStart=three?1040:0
 testEnd=testStart+45
 const inside=([t])=>t>=testStart&&t<testEnd
 sample=(three?english:Demo.dialogue).filter(inside)
 sampleVoice=(three?builtIn:Demo.speech).filter(inside)
 $('testTitle').textContent=three?'Dune: Part Three':'After sunset'
 $('testWindow').textContent=time(testStart)+' – '+time(testEnd)
 $('testAt').textContent=three?'Start the film at 17:20.':'Try a 45-second scene.'
}
try{localStorage.removeItem('still2-lastCheck');localStorage.removeItem('still2-checkEnded')}catch{}
let nudged=0
let active=false,running=false,base=0,epoch=0,seen=-1,previous=-1,lock=null,hideTimer,messageTimer,gesture=null,seenCount=new Set()
let black=false,ended=false,wallEpoch=0,wakePending=false,retryTimer,wakeRetries=0
// Browsers can suspend the monotonic timer when the phone is locked.
const wall=()=>Date.now()/1000
const getTime=()=>base+(running?now()-epoch:0)
function reconcileSleep(){
  if(!active||!running||gesture?.held)return
  const gap=(wall()-wallEpoch)-(now()-epoch)
  if(gap>.25){base=getTime()+gap;wallEpoch=wall();epoch=now()}
}
const sessionKey='still6-live'
function keepPlace(){
  if(!active||ended||gesture?.held)return
  try{
    sessionStorage.setItem(sessionKey,JSON.stringify({full,part3:threeSelected(),filename:full?filename:'',count:scene.length,
      at:getTime(),stamp:wall(),running,black,nudged}))
  }catch{}
}
function forgetPlace(){try{sessionStorage.removeItem(sessionKey)}catch{}}
function recover(){
  let last
  try{last=JSON.parse(sessionStorage.getItem(sessionKey))}catch{return}
  if(!last||!!last.part3!==threeSelected())return
  const track=last.full?english:sample
  const t=last.at+(last.running?Math.max(0,wall()-last.stamp):0)
  if(!track||track.length!==last.count||(last.full&&last.filename!==filename)||!Number.isFinite(t)||
     t>=(last.full?track.at(-1)[1]+2:testEnd)){forgetPlace();return}
  select(last.full);begin(t,last)
}

function select(isFull){
  if(full!==isFull){if(threeSelected())silence();else resetVoice()}
  full=isFull;updateSample();refreshVoice()
  const three=threeSelected()
  $('loadPanel').hidden=true
  $('start').hidden=$('note').hidden=$('soundRow').hidden=false
  $('three').ariaPressed=String(full&&three)
  $('long').textContent='Your film'
  $('trackTitle').textContent=three?'Dune: Part Three':'After sunset'
  $('trackDetails').textContent='890 English lines · 193 spoken translations'
  $('mixedTest').textContent=three?'Try at 17:20':'Try at 18:03'
  $('quick').ariaPressed=String(!full);$('long').ariaPressed=String(full&&!three)
  $('test').hidden=full;$('files').hidden=!full
  $('start').lastElementChild.textContent=full?'Start film':'Start 45-second test'
  $('note').textContent='Tap Blackout to go dark. Tap anywhere to return.'
  const bundled=three
  $('readyTrack').hidden=!bundled
  $('customBrowse').hidden=bundled
  $('otherFilm').hidden=!full||!bundled
  const isDune=!!builtIn
  $('movie').textContent=three?'Dune: Part Three':!full?'After sunset':isDune?'Dune: Part Two':/dune[. :_-]*(part[. :_-]*)?(3|three)/i.test(filename)?'Dune: Part Three':'Your film'
  $('start').disabled=full&&!english
  $('from').textContent='Start at '+time(customStart)
  $('clear').hidden=bundled||!english
  $('from').hidden=!english
  $('cue').hidden=!english||english.at(-1)[0]<customStart
  $('cue').textContent=customStart?'Cue next line':'Cue first line'
  $('einfo').textContent=english?english.length.toLocaleString('en-GB')+' lines · '+time(english.at(-1)[1])+' last cue':'Choose a full .srt file'
  $('fileMsg').textContent='The full file sets the clock. Manage the shorter Forced English file under Spoken translations below.'
  if(!english)$('fileMsg').textContent='Choose your full English SRT. You can add a translations-only SRT under Spoken translations. Files stay in this browser.'
  if(three)$('fileMsg').textContent='Hold and slide to find a line. Release as the actor starts speaking. Check sync again around 56 minutes.'
  if(filename&&!three){const file=document.createElement('small');file.className='filename';file.textContent=filename;$('fileMsg').prepend(file)}

}
$('quick').onclick=()=>{loadId++;select(false)}
$('long').onclick=()=>{loadId++;if(threeSelected())useCustom();else select(true)}
function showThird(rows){
  resetVoice()
  thirdRows=english=rows;filename='Dune: Part Three';customStart=0
  loadPair();select(true)
  const cached=save('partThree7',rows)
  save('edition7',3)
  $('note').textContent=cached?'Saved on this device · Cinema timings may vary':'Ready for this visit only. Keep the tab open.'
}
$('direct3').href=PartThree.sources[0]
$('three').onclick=$('retry3').onclick=async()=>{
  const id=++loadId
  if(threeSelected()){select(true);return}
  if(thirdRows){showThird(thirdRows);return}
  $('movie').textContent='Dune: Part Three'
  $('three').ariaPressed='true';$('long').ariaPressed=$('quick').ariaPressed='false'
  $('start').hidden=$('note').hidden=$('soundRow').hidden=true
  $('files').hidden=$('test').hidden=true
  $('loadPanel').hidden=false
  $('otherFilm').hidden=$('retry3').hidden=$('fallback3').hidden=true
  $('loadState').textContent='Loading and checking English subtitles from The Subtitle Database…'
  try{
    const rows=await PartThree.download()
    if(id===loadId)showThird(rows)
  }catch{
    if(id!==loadId)return
    $('loadState').textContent='Couldn’t load the checked edition. Check your connection and try again.'
    $('otherFilm').hidden=$('retry3').hidden=$('fallback3').hidden=false
  }
}
async function parseFile(f){
  if(f.size>4e6)throw Error('Choose a plain .srt file under 4 MB.')
  const bytes=await f.arrayBuffer()
  let text=new TextDecoder().decode(bytes)
  if(text.includes('\0'))text=new TextDecoder('utf-16').decode(bytes)
  else if(text.includes('�'))text=new TextDecoder('windows-1252').decode(bytes)
  const c=E.srt(text)
  if(!c.length||c.length>15000)throw Error('No usable lines. Choose an unzipped SRT file.')
  return c
}
$('otherFile').onchange=$('english').onchange=async e=>{
 const f=e.target.files[0];e.target.value=''
 if(!f)return
 try{
  const c=await parseFile(f)
  loadId++
  if(PartThree.matches(c)){showThird(c);return}
  if((c.length===196||c.length===207||/forced/i.test(f.name))&&!confirm('This looks like a translations-only file. Use it anyway?'))return
  resetVoice()
  if(pairKey!==Translations.signature(c))save('forced6',null)
  english=c;filename=f.name;customStart=0;save('edition7',0);loadPair()
  select(true)
  otherTrack={lines:c,name:filename}
  if(!save('custom6',otherTrack))$('fileMsg').append(' Storage unavailable. Reload the file next visit.')
 }catch(err){$('fileMsg').textContent=err.message}
}
function useCustom(){
 resetVoice();save('edition7',0);english=otherTrack?.lines||null;filename=otherTrack?.name||'';customStart=0
 loadPair();select(true)
}
$('clear').onclick=()=>{otherTrack=null;save('custom6',null);save('forced6',null);useCustom()}
function prefs(){
  const p={size:$('size').value,light:$('light').value,buzz:$('buzz').checked}
  document.documentElement.style.setProperty('--size',p.size+'px')
  document.documentElement.style.setProperty('--light',p.light/100)
  save('prefs',p)
}
const stored=load('prefs')
if(stored){$('size').value=stored.size;$('light').value=stored.light;$('buzz').checked=stored.buzz}
for(let id of ['size','light','buzz'])$(id).oninput=prefs
$('buzz').disabled=!navigator.vibrate
let pairKey='',builtIn=null,imported=null,audioTrack=[],spoken=-1,voiceGeneration=0
let voiceFailed=false
const canSpeak=!!(window.speechSynthesis&&window.SpeechSynthesisUtterance)
function loadPair(){
 pairKey=english?Translations.signature(english):''
 builtIn=threeSelected()?PartThree.speech(english):Translations.builtIn(pairKey,english)
 const saved=load('forced6')
 imported=!threeSelected()&&!!english&&pairKey&&saved?.key===pairKey&&saved.audio?.length?saved:null
}
loadPair()
function silence(){
 voiceGeneration++
 window.speechSynthesis?.cancel()
 spoken=-1
}
function refreshVoice(){
 audioTrack=full?(imported?.audio||builtIn||[]):sampleVoice
 const ready=!!audioTrack.length
 const paired=full&&!threeSelected()&&!!english
 $('pairing').hidden=!paired
 $('forcedName').textContent=imported?.name||(builtIn?'Optional override · .srt':'Translations only · .srt')
 $('clearForced').hidden=!imported
 $('voice').disabled=$('testVoice').disabled=!canSpeak||!ready
 if($('voice').disabled)$('voice').checked=false
 const enabled=$('voice').checked
 $('voiceInfo').textContent=!canSpeak?'Speech is unavailable in this browser.':
   threeSelected()?(full?'Part Three · 193 translations ready. Speech uses the full English clock, including during Blackout.':'Only the two translated lines at 17:40 and 17:45 are spoken.'):
   !full?'The demo speaks only the lines at 00:08 and 00:26.':
   !english?'Choose your full English file first.':
   imported?audioTrack.length+' of '+imported.total+' entries matched to the full English clock. Unmatched lines stay silent.':
   builtIn?'Part Two · '+builtIn.length+' spoken lines matched. Full English stays on screen.':
   'Choose the shorter English SRT below. Only matching lines will be spoken, timed to your full file.'
 $('soundSetup').textContent='Spoken translations · '+(enabled?'On':'Off')
 $('soundSetup').classList.toggle('on',enabled)
 $('mixedTest').hidden=!(enabled&&full&&builtIn)
 $('voiceAlert').textContent=''
}
function resetVoice(){
 silence()
 $('voice').checked=false
}
function speakLine(track,i,test=false){
 const [a,b,text]=track[i],gen=voiceGeneration
 const utterance=new SpeechSynthesisUtterance(text)
 const voices=(speechSynthesis.getVoices?.()||[]).filter(v=>/^en([-_]|$)/i.test(v.lang))
 const british=v=>/^en[-_]GB$/i.test(v.lang)
 const preferred=voices.find(v=>british(v)&&v.localService)||voices.find(v=>v.localService)||voices.find(british)||voices[0]
 if(preferred)utterance.voice=preferred
 utterance.lang=preferred?.lang||'en-GB'
 utterance.onstart=()=>{
   if(gen!==voiceGeneration)return
   voiceFailed=false
   $('voiceAlert').textContent=test?'Playing test…':''
 }
 if(test)utterance.onend=()=>{
   if(gen===voiceGeneration)$('voiceAlert').textContent='Test finished. If you heard nothing, check media volume and headphones.'
 }
 const gap=(track[i+1]?.[0]??b)-a
 const words=text.split(/\s+/).length
 utterance.rate=Math.min(1.6,Math.max(1.16,words/(2.8*Math.max(.7,gap-.16))))
 utterance.onerror=e=>{
   if(gen!==voiceGeneration||e.error==='canceled'||e.error==='interrupted')return
   const warning='Voice unavailable. Check English speech settings and try again.'
   $('voiceAlert').textContent=warning
   if(active&&!black&&!voiceFailed)note(warning,3500)
   voiceFailed=true
 }
 // Let adjacent translations finish, but never let a queue build up behind the film.
 if(speechSynthesis.pending)speechSynthesis.cancel()
 speechSynthesis.speak(utterance)
}
function readAt(t){
 if(!running||!$('voice').checked||!audioTrack.length)return
 const i=E.cueAt(audioTrack,t)
 if(i===spoken)return
 spoken=i
 if(i>=0)speakLine(audioTrack,i)
}
$('voice').checked=false
$('voice').onchange=()=>{
 voiceFailed=false;silence();refreshVoice()
 if(active)paint()
}
$('testVoice').onclick=()=>{
 if(!audioTrack.length)return
 silence()
 $('voiceAlert').textContent=''
 if(active)spoken=E.cueAt(audioTrack,getTime())
 speakLine(audioTrack,0,true)
}
$('mixedTest').onclick=()=>{
 if(threeSelected()){
   customStart=1040;select(true)
   $('note').textContent='At 17:20 English is silent. Listen for translations at 17:40 and 17:45.'
   return
 }
 customStart=1083;select(true)
 $('note').textContent='Start the film at 18:03. Listen for speech around 18:07, silence at 18:14 and speech again at 18:17.'
}
$('forced').onchange=async e=>{
 const f=e.target.files[0];e.target.value=''
 if(!f||!english)return
 const key=pairKey
 try{
   const cues=await parseFile(f)
   if(key!==pairKey||!full)return
   const result=Translations.pair(english,cues)
   resetVoice()
   imported={key,name:f.name,...result}
   refreshVoice()
   if(!save('forced6',imported))$('voiceAlert').textContent='File loaded for this visit only.'
 }catch(err){
   resetVoice();refreshVoice()
   $('voiceAlert').textContent=err.message
 }
}
$('clearForced').onclick=()=>{
 resetVoice();imported=null;save('forced6',null);refreshVoice()
}
prefs();select(!!english)
function openBox(id){
 clearTimeout(hideTimer);$(id).showModal()
 if(id==='prefs'&&canSpeak)speechSynthesis.getVoices?.()
}
function dismiss(){document.querySelector('dialog[open]')?.close()}
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openBox(b.dataset.open))
document.querySelectorAll('.x,.done').forEach(b=>b.onclick=dismiss)
document.querySelectorAll('dialog').forEach(d=>{
  d.addEventListener('close',()=>{if(active&&running&&d.id!=='cueBox')showControls()})
  d.oncancel=e=>{if(d.id==='finish'){e.preventDefault();home()}}
})
function note(s,ms=2200){
  clearTimeout(messageTimer);$('toast').textContent=s
  messageTimer=setTimeout(()=>$('toast').textContent='',ms)
}
function showControls(show=true,ms=4800){
  if(black)show=false
  clearTimeout(hideTimer)
  $('controls').hidden=!show;$('stage').classList.toggle('show',show)
  if(show&&running&&!document.querySelector('dialog[open]'))hideTimer=setTimeout(()=>showControls(false),ms)
}
function setTime(t,keepOffset=false){
  if(!keepOffset)nudged=0
  base=Math.max(+$('scrub').min,Math.min(limit,t));epoch=now();wallEpoch=wall()
  if(!keepOffset||Math.abs(base-previous)>1.5){seen=-1;silence()}
  paint();keepPlace()
}
function adjust(dt){
  const t=getTime(),target=Math.max(+$('scrub').min,Math.min(limit,t+dt))
  nudged+=target-t
  setTime(target,true)
  note('Total shift  ·  '+signed(nudged),1000)
}
function paint(){
  if(!active||ended||gesture?.held||document.hidden)return
  let t=getTime()
  if(t>=end&&running){finish();return}
  previous=t
  readAt(t)
  const index=E.cueAt(scene,t)
  if(index!==seen){
    seen=index
    $('line').textContent=index<0?'':scene[index][2]
    if(index>=0&&running){
      if(!black)seenCount.add(index)
      if($('buzz').checked&&(!index||scene[index][0]-scene[index-1][1]>9))navigator.vibrate?.(45)
    }
  }
  if(!$('controls').hidden){$('digits').textContent=time(t);$('offset').textContent=signed(nudged);$('scrub').value=t}
}
setInterval(paint,55)
function wakeStatus(label,warning=false){
  $('wakeState').textContent=label
  $('wakeState').classList.toggle('warn',warning)
  $('wakeState').setAttribute('aria-label',warning?'Screen may time out. Tap to retry':label)
}
function releaseWake(){
  clearTimeout(retryTimer)
  const l=lock;lock=null
  l?.release().catch(()=>{})
}
async function awake(){
  if(!active||ended||document.hidden||wakePending||lock&&!lock.released)return
  if(!navigator.wakeLock){wakeStatus('No wake lock',true);if(!black)note('Screen may time out in this browser.',3000);return}
  clearTimeout(retryTimer);wakePending=true;wakeStatus('Checking…')
  try{
    const l=await navigator.wakeLock.request('screen')
    if(!active||ended||document.hidden){await l.release();return}
    if(l.released)throw Error('Released')
    lock=l;wakeStatus('Awake')
    const since=now()
    l.onrelease=()=>{
      if(lock!==l)return
      lock=null
      if(!active||ended||document.hidden)return
      wakeStatus('Retry',true)
      if(now()-since>15)wakeRetries=0
      if(wakeRetries++<3)retryTimer=setTimeout(awake,750)
      else if(!black)note('Screen may time out. Tap Retry in controls.',3500)
    }
  }catch{
    if(active&&!ended&&!document.hidden){
      wakeStatus('Retry',true)
      if(!black)note('Screen may time out. Check power saving.',3200)
    }
  }finally{wakePending=false}
}
$('wakeState').onclick=()=>{
 if(lock&&!lock.released){note('Keeping the screen awake');return}
 if(!navigator.wakeLock){note('Keep-awake unavailable in this browser');return}
 wakeRetries=0;awake()
}
function conceal(on){
  black=on
  $('shade').hidden=!black
  $('stage').classList.toggle('black',black)
  showControls(false)
  clearTimeout(messageTimer);$('toast').textContent=''
  if(black){
    $('shade').focus({preventScroll:true})
  }else if(ended){
    openBox('finish')
  }else{
    reconcileSleep();paint()
    if(!running&&!ended)showControls()
    else if(!ended&&seen<0)note(time(getTime()),850)
  }
  awake();keepPlace()
}
$('blackout').onclick=()=>conceal(true)
$('shade').onclick=()=>conceal(false)
$('shade').oncontextmenu=e=>e.preventDefault()
function leavePage(){
  abortGesture();silence();keepPlace();releaseWake()
}
function returnToPage(){
  if(!active||document.hidden||ended)return
  reconcileSleep();paint();wakeRetries=0;awake()
}
document.addEventListener('visibilitychange',()=>document.hidden?leavePage():returnToPage())
window.addEventListener('pagehide',leavePage)
window.addEventListener('pageshow',returnToPage)
window.addEventListener('focus',returnToPage)
function begin(fromCue,last=null){
  scene=full?english:sample
  start=fromCue??(full?customStart:testStart)
  end=full?scene.at(-1)[1]+2:testEnd
  limit=end-.02
  $('scrub').min=full?0:testStart;$('scrub').max=limit
  $('stage').hidden=false;$('home').hidden=true
  document.body.style.overflow='hidden'
  ended=false;active=true;running=last?.running??true;previous=-1;seen=-1;seenCount.clear()
  black=!!last?.black;$('shade').hidden=!black;$('stage').classList.toggle('black',black)
  nudged=last?.nudged??0;wakeRetries=0
  $('line').textContent='';$('toast').textContent=''
  updateToggle()
  setTime(start,!!last);showControls(!running)
  if(!black)note((running?'Playing':'Paused')+'  ·  '+time(start),1500)
  awake()
  if(!last&&document.fullscreenEnabled&&window.matchMedia?.('(pointer: coarse)').matches&&!document.fullscreenElement){
    document.documentElement.requestFullscreen().catch(()=>{})
  }
}
function home(){
  abortGesture();active=running=black=ended=false;dismiss();forgetPlace()
  $('shade').hidden=true;$('stage').classList.toggle('black',false)
  $('stage').hidden=true;$('home').hidden=false;document.body.style.overflow=''
  silence()
  releaseWake()
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  select(full)
}
function finish(){
  ended=true;running=false;dismiss();forgetPlace();releaseWake()
  $('line').textContent='';silence()
  $('finished').textContent=full?'Playback complete':'Test complete'
  $('report').textContent=seenCount.size+' subtitle lines shown.'
  if(!black)openBox('finish')
}
$('back').onclick=$('return').onclick=home
$('again').onclick=()=>{home();$('start').click()}
$('start').onclick=()=>{begin()}
function pause(){
  const t=getTime();running=!running
  if(!running){silence()}
  updateToggle()
  setTime(t,true);showControls()
}
$('toggle').onclick=pause
$('minus').onclick=()=>adjust(-.5);$('plus').onclick=()=>adjust(.5)
$('scrub').oninput=e=>{setTime(+e.target.value);showControls()}
function skip(dir){
  const t=getTime()
  const cues=scene.filter(c=>c[0]>=+$('scrub').min)
  const target=dir>0?cues.find(c=>c[0]>t+.1):cues.filter(c=>c[0]<t-.35).at(-1)
  if(target)setTime(target[0]);else note(dir>0?'Last cue':'First cue')
}
$('prev').onclick=()=>skip(-1);$('next').onclick=()=>skip(1)
$('expandBtn').hidden=!document.fullscreenEnabled
$('expandBtn').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{note('Full screen unavailable')}}
$('hide').onclick=()=>showControls(false)
$('controls').onclick=e=>{e.stopPropagation();if(!$('controls').hidden)showControls()}
function updateToggle(){
  $('toggle').querySelector('use').setAttribute('href',running?'#pause':'#play')
  $('toggle').setAttribute('aria-label',running?'Pause':'Play')
}
const surface=$('surface')
const rows=Array.from({length:5},(_,i)=>{
 const row=document.createElement('div')
 row.className='cueRow'+(i===2?' selected':i===0||i===4?' far':'')
 row.append(document.createElement('time'),document.createElement('span'))
 $('dialogue').append(row)
 return row
})
function drawCues(index){
 $('holdTime').textContent=time(scene[index][0])
 rows.forEach((row,i)=>{
   const cue=scene[index+i-2]
   row.style.visibility=cue?'visible':'hidden'
   row.firstChild.textContent=cue?time(cue[0]):''
   row.lastChild.textContent=cue?cue[2]:''
 })
}
function engage(g){
 if(gesture!==g||g.held)return
 clearTimeout(g.timer)
 g.held=true
 base=g.at;running=false
 silence()
 showControls(false)
 $('toast').textContent=''
 $('dock').hidden=true;$('line').hidden=true;$('picker').hidden=false
 drawCues(g.index)
}
function releasePointer(g){
 clearTimeout(g.timer);gesture=null
 if(surface.hasPointerCapture(g.id))surface.releasePointerCapture(g.id)
 $('picker').hidden=true;$('line').hidden=false;$('dock').hidden=false
}
function abortGesture(){
 if(!gesture)return
 const g=gesture
 releasePointer(g)
 if(g.held){
   running=g.playing;updateToggle()
   setTime(g.at+(running?now()-g.down:0),true)
   showControls(!running)
 }
}
surface.addEventListener('contextmenu',e=>e.preventDefault())
surface.addEventListener('pointerdown',e=>{
 if(!active||black||ended||gesture||e.button!==0||!e.isPrimary||document.querySelector('dialog[open]'))return
 e.preventDefault()
 const at=getTime(),index=E.anchor(scene,at)
 const g=gesture={id:e.pointerId,y:e.clientY,at,down:now(),playing:running,
   held:false,index,fraction:index,step:Math.min(68,Math.max(40,innerHeight*.085))}
 surface.setPointerCapture(g.id)
 g.timer=setTimeout(()=>engage(g),210)
})
surface.addEventListener('pointermove',e=>{
 const g=gesture
 if(!g||g.id!==e.pointerId)return
 if(!g.held&&Math.abs(e.clientY-g.y)<9)return
 engage(g)
 const before=g.index
 E.slide(g,e.clientY,scene.length)
 if(before!==g.index)drawCues(g.index)
})
surface.addEventListener('pointerup',e=>{
 const g=gesture
 if(!g||g.id!==e.pointerId)return
 if(!g.held&&(now()-g.down>=.21||Math.abs(e.clientY-g.y)>=9)){
   engage(g);E.slide(g,e.clientY,scene.length)
 }
 releasePointer(g)
 if(g.held){
   // Use exactly the highlighted start time. Finger lift must not add another step.
   running=true;updateToggle();seen=-1;setTime(scene[g.index][0]);showControls(false)
 }else{
   showControls($('controls').hidden)
 }
})
for(const event of ['pointercancel','lostpointercapture'])surface.addEventListener(event,e=>{
 if(gesture?.id===e.pointerId)abortGesture()
})
window.addEventListener('blur',abortGesture)
document.addEventListener('keydown',e=>{
 if(!active||gesture||document.querySelector('dialog[open]')||e.target.matches('input'))return
 if(e.key.toLowerCase()==='b'){e.preventDefault();if(!e.repeat)conceal(!black);return}
 if(black){if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();conceal(false)}return}
 if(e.key===' '){e.preventDefault();pause()}
 if(e.key==='ArrowRight')adjust(.5)
 if(e.key==='ArrowLeft')adjust(-.5)
 if(e.key==='Escape')home()
})
function seek(){
  $('position').value=time(active?getTime():customStart)
  $('timeNote').textContent='Enter minutes and seconds, or hours, minutes and seconds.'
  openBox('seek');$('position').select()
}
$('clock').onclick=$('from').onclick=seek
$('timeForm').onsubmit=e=>{
  e.preventDefault();const n=E.seconds($('position').value)
  const max=active?limit:english.at(-1)[1]
  const min=active?+$('scrub').min:0
  if(!Number.isFinite(n)||n<min||n>max){$('timeNote').textContent='Choose a time from '+time(min)+' to '+time(max)+'.';return}
  dismiss();if(active)setTime(n);else{customStart=n;select(true)}
}
let anchorIndex
function renderAnchor(){
 const [at,,phrase]=english[anchorIndex]
 $('whichCue').textContent='English dialogue'+' · '+time(at)
 $('anchor').textContent=phrase
 $('laterCue').disabled=anchorIndex>=english.length-1
}
$('cue').onclick=()=>{
 anchorIndex=english.findIndex(c=>c[0]>=customStart)
 if(anchorIndex<0)return
 renderAnchor();openBox('cueBox')
}
$('laterCue').onclick=()=>{anchorIndex++;renderAnchor()}
$('goCue').onclick=()=>{dismiss();begin(english[anchorIndex][0])}

recover()
