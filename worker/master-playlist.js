const fs=require('fs');
const path=require('path');
function createMaster(outDir){
 const lines=['#EXTM3U','#EXT-X-VERSION:3',
 '#EXT-X-STREAM-INF:BANDWIDTH=1000000,RESOLUTION=640x360','360p/index.m3u8',
 '#EXT-X-STREAM-INF:BANDWIDTH=3000000,RESOLUTION=1280x720','720p/index.m3u8',
 '#EXT-X-STREAM-INF:BANDWIDTH=6000000,RESOLUTION=1920x1080','1080p/index.m3u8'];
 fs.writeFileSync(path.join(outDir,'master.m3u8'),lines.join('\\n')+'\\n');
}
if(require.main===module)createMaster(process.argv[2]||'.');
module.exports={createMaster};
