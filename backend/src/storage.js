const fs=require('fs');
const path=require('path');
const uploads=path.join(process.cwd(),'uploads');
if(!fs.existsSync(uploads))fs.mkdirSync(uploads,{recursive:true});
function safeName(name){return name.replace(/[^a-zA-Z0-9._-]/g,'_')}
function uploadPath(original){return path.join(uploads,Date.now()+'-'+safeName(original))}
module.exports={uploads,uploadPath};
