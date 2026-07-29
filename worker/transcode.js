const {spawn}=require('child_process');
const fs=require('fs');
const path=require('path');
function run(cmd,args){return new Promise((resolve,reject)=>{const p=spawn(cmd,args,{stdio:'inherit'});p.on('close',c=>c===0?resolve():reject(new Error(cmd+' exited '+c)));});}
async function transcode(input,outDir){
 fs.mkdirSync(outDir,{recursive:true});
 const variants=[
  {name:'360p',height:360,videoBitrate:'800k'},
  {name:'720p',height:720,videoBitrate:'2500k'},
  {name:'1080p',height:1080,videoBitrate:'5000k'}
 ];
 for(const v of variants){
  const dir=path.join(outDir,v.name);fs.mkdirSync(dir,{recursive:true});
  await run('ffmpeg',['-y','-i',input,'-vf',`scale=-2:${v.height}`,'-c:v','libx264','-preset','veryfast','-b:v',v.videoBitrate,'-c:a','aac','-b:a','128k','-hls_time','6','-hls_playlist_type','vod','-hls_segment_filename',path.join(dir,'seg_%03d.ts'),path.join(dir,'index.m3u8')]);
 }
}
if(require.main===module){const [input,out]=process.argv.slice(2);if(!input||!out){console.error('Usage: node transcode.js input.mp4 output-dir');process.exit(1)}transcode(input,out).catch(e=>{console.error(e);process.exit(1)})}
module.exports={transcode};
