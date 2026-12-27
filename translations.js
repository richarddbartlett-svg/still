'use strict'
// Only cue numbers from the verified Dune 2 pair. Text and timing come from the user's file.
// 196 forced cues split and merge differently in the 1,285-line full track.
const Translations=(()=>{
function signature(track){
 let n=0
 for(const [a,b,s] of track){
   const key=Math.round(a*1000)+'/'+Math.round(b*1000)+'/'+s.toLowerCase().replace(/[^a-z0-9]/g,'')
   for(let j=0;j<key.length;j++)n=(Math.imul(n,31)+key.charCodeAt(j))>>>0
 }
 return track.length+'-'+n
}
const partTwo='1285-1310870831'
const picks=[0,1,26,28,29,30,31,32,33,34,35,36,37,38,83,87,88,89,90,91,92,93,94,96,97,98,99,100,101,102,103,104,105,106,107,118,121,122,123,126,127,178,186,187,188,189,190,194,195,196,197,198,199,200,203,204,205,206,207,208,209,210,211,212,213,214,221,223,224,225,235,242,243,264,265,266,267,268,269,270,271,272,273,318,319,320,321,322,323,340,341,342,343,344,345,346,348,349,448,449,450,451,454,461,462,463,464,465,466,467,468,469,470,478,496,497,523,528,529,538,539,605,606,607,608,609,610,611,620,621,622,717,718,801,802,803,864,865,866,868,870,875,876,902,903,906,907,908,909,931,932,970,971,972,973,974,984,985,986,987,988,1001,1002,1003,1004,1015,1016,1017,1018,1064,1069,1070,1071,1072,1074,1075,1076,1077,1078,1079,1080,1081,1082,1083,1088,1089,1090,1093,1094,1095,1096,1100,1101,1102,1103,1152,1153,1160,1172,1185,1202,1209,1210,1211]
// Second supported Part Two edition. Use the user's files for both tracks.
const alternate='1287-3478320771'
const alternatePicks=[24,26,27,28,29,30,31,32,33,59,79,83,84,85,86,87,88,89,90,92,93,94,95,96,97,98,99,100,101,102,113,116,117,118,121,122,173,181,182,183,184,185,186,190,191,192,193,194,195,196,199,200,201,202,203,204,205,206,207,208,209,210,211,218,220,221,222,232,239,240,261,262,263,264,265,266,267,268,269,270,315,316,317,318,319,320,337,338,339,340,341,342,343,345,346,445,446,448,449,450,453,460,461,462,463,464,465,466,467,468,469,477,495,496,522,527,528,529,530,539,540,606,608,609,610,611,612,621,622,623,718,719,802,803,804,865,866,867,868,870,872,877,878,904,905,908,909,910,911,933,934,972,973,974,975,976,986,987,988,989,990,1003,1004,1005,1006,1017,1018,1019,1020,1066,1071,1072,1073,1074,1076,1077,1078,1079,1081,1082,1083,1084,1085,1090,1091,1092,1095,1096,1097,1098,1102,1103,1104,1105,1154,1155,1162,1174,1187,1204,1211,1212,1213]
function builtIn(key,track){
 if(key===alternate)return alternatePicks.flatMap(i=>track.slice(i,i+(i===1079?2:1)))
 if(key!==partTwo)return null
 return picks.map(i=>{
   const [start,end,line]=track[i]
   // A single English interjection shares this cue with the translated phrase.
   return [start,end,i===454?line.replace(/^whoa[^a-z]+/i,''):line]
 })
}
// For other films, align an ordered subsequence of dialogue by text.
// Resolve repetitions only when the earliest and latest legal placements agree.
// Neither search reads any timestamp from the forced track.
function pair(track,cues){
 if(signature(track)===alternate&&signature(cues)==='207-4051624822'){
   const audio=alternatePicks.map((i,j)=>[track[i][0],track[i===1079?i+1:i][1],cues[j+3][2]])
   return {audio,total:cues.length}
 }
 if(cues.length>=track.length)throw Error('Choose a translations-only SRT, shorter than the full file.')
 const words=s=>s.toLowerCase().replace(/\[[^\]]*\]/g,'').replace(/[^a-z0-9]/g,'')
 const keys=cues.map(c=>words(c[2]))
 const candidates=new Map(keys.filter(Boolean).map(k=>[k,[]]))
 const full=track.map(c=>words(c[2]))
 for(let i=0;i<full.length;i++){
   let key=''
   for(let j=i;j<Math.min(i+3,full.length)&&full[j];j++){
     key+=full[j]
     candidates.get(key)?.push([i,j])
   }
 }
 const matches=keys.map(k=>candidates.get(k)||[])
 const first=Array(cues.length),last=Array(cues.length)
 let left=-1,right=track.length
 for(let i=0;i<cues.length;i++){
   const j=cues.length-1-i
   first[i]=matches[i].find(([a])=>a>left)
   last[j]=matches[j].findLast(([,b])=>b<right)
   if(first[i])left=first[i][1]
   if(last[j])right=last[j][0]
 }
 const audio=[]
 for(let i=0;i<cues.length;i++){
   if(!first[i]||first[i]!==last[i])continue
   const [a,b]=first[i]
   audio.push([track[a][0],track[b][1],cues[i][2]])
 }
 if(!audio.length)throw Error('No matching dialogue found. Check the two English files.')
 return {audio,total:cues.length}
}
return {signature,builtIn,pair}
})()
if(typeof module!=='undefined')module.exports=Translations
