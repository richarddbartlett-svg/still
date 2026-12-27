'use strict'
// Only the positions of forced dialogue are bundled. TSDB 14272225 retains
// the full file's cue numbering. Skip both chant descriptions (one is misnumbered).
const PartThree=(()=>{
 const spoken=[14,15,16,17,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,68,69,163,164,165,166,167,168,169,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,201,379,392,406,407,408,409,410,411,412,413,414,415,416,417,418,419,459,460,461,462,463,464,465,466,467,468,474,475,476,477,478,479,480,481,482,483,484,485,576,577,578,579,580,581,582,583,584,585,586,587,588,589,620,627,628,629,630,631,638,642,644,647,648,650,679,683,691,692,693,694,695,696,712,713,714,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,749,752,753,754,755,756,757,763,764,773,774,775,776,777,778,779,802,803,813,855,879,880,881,882,883,884,885,886,887,888,889,890]
 const sources=["https://api.thesubtitledb.org/get/EaZJjc7Sh4QuOwyLBJdOXQ?client=web", "https://api.thesubtitledb.org/get/tIObOk96alUxgQ_LbJ5LFA?client=web"]
 function matches(rows){
   return Array.isArray(rows)&&rows.length===890&&
     ['890-4079770585','890-3614205298'].includes(Translations.signature(rows))
 }
 function speech(rows){
   if(!matches(rows))throw Error('Different subtitle edition')
   return spoken.map(n=>{
     const [a,b,text]=rows[n-1]
     return [a,b,text]
   })
 }
 async function download(){
   for(const url of sources){
     const controller=new AbortController()
     const timeout=setTimeout(()=>controller.abort(),25000)
     try{
       const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'})
       if(!response.ok)continue
       const rows=Engine.srt(await response.text())
       if(matches(rows))return rows
     }catch{}finally{clearTimeout(timeout)}
   }
   throw Error('Could not load the verified edition.')
 }
 return {matches,speech,download,sources}
})()
