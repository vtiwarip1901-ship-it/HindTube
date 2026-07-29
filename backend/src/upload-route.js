const multer=require('multer');
const {uploadPath}=require('./storage');
const upload=multer({storage:multer.diskStorage({destination:(_r,_f,cb)=>cb(null,'uploads'),filename:(_r,f,cb)=>cb(null,Date.now()+'-'+f.originalname.replace(/[^a-zA-Z0-9._-]/g,'_'))}),limits:{fileSize:2*1024*1024*1024}});
module.exports=upload;
