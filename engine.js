'use strict'
const Engine = (()=>{
function seconds(s) {
  if(!/^\d{1,3}(:\d{1,2}){0,2}([.,]\d+)?$/.test(s.trim())) return NaN
  const p=s.trim().replace(',','.').split(':').map(Number)
  if(p.slice(1).some(n=>n>=60))return NaN
  return p.reduce((x,y)=>60*x+y,0)
}
function srt(raw){
  const marks=[...raw.replace(/^\ufeff/,'').replace(/\r/g,'').matchAll(/^\s*(\d{1,3}:\d{1,2}:\d{1,2}[.,]\d+)\s*-->\s*(\d{1,3}:\d{1,2}:\d{1,2}[.,]\d+)[^\n]*\n([\s\S]*?)(?=\n[ \t]*\n|$\s*(?![\s\S]))/gm)]
  return marks.map(m=>[seconds(m[1]),seconds(m[2]),m[3].replace(/<[^>]*>|\{\\[^}]*\}/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim()]).filter(([a,b,s])=>b>a&&s).sort((a,b)=>a[0]-b[0])
}
function cueAt(c,t){
  let a=0,b=c.length
  while(a<b){let i=(a+b)>>1;if(c[i][0]<=t)a=i+1;else b=i}
  return a&&t<c[a-1][1]?a-1:-1
}
// Anchor at the next spoken line in a gap, and the last one after the dialogue ends.
function anchor(cues,t){
 const current=cueAt(cues,t)
 if(current>=0)return current
 const next=cues.findIndex(c=>c[0]>t)
 return next<0?cues.length-1:next
}
// A small hysteresis band stops thumb tremor flipping between adjacent lines.
function slide(g,y,length){
 const raw=g.fraction+(g.y-y)/g.step
 g.fraction=Math.min(length-1,Math.max(0,raw))
 g.y=y
 if(Math.abs(g.fraction-g.index)>.60)g.index=Math.round(g.fraction)
 return g.index
}
return {seconds,srt,cueAt,anchor,slide}
})()
if(typeof module!=='undefined')module.exports=Engine
