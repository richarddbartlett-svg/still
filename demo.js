'use strict'
// Original practice material. The two translated lines also exercise speech.
const Demo=(()=>{
  const dialogue=[
    [0,3.8,'The tide is coming in.'],
    [4.5,7.4,'What did the boatman say?'],
    [8,12,'Meet me by the last blue lamp.'],
    [14,17,'Can you see it from here?'],
    [19,22,'There, just past the pier.'],
    [23,25.4,'Wait. He’s calling again.'],
    [26,30,'Leave the basket on the shore.'],
    [32,36,'But that’s our supper.'],
    [38,44,'Then we’ll have to fish for it.']
  ]
  return {dialogue,speech:[dialogue[2],dialogue[6]]}
})()
