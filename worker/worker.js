const {next}=require('./queue');
const {transcode}=require('./transcode');
async function loop(){
 while(true){
  const job=next();
  if(job){try{await transcode(job.input,job.output);console.log('completed',job.id)}catch(e){console.error('failed',job.id,e)}}
  await new Promise(r=>setTimeout(r,1000));
 }
}
loop();
