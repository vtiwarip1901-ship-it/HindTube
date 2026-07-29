const {S3Client,PutObjectCommand,GetObjectCommand}=require('@aws-sdk/client-s3');
const fs=require('fs');
const client=new S3Client({
 region:process.env.S3_REGION||'auto',
 endpoint:process.env.S3_ENDPOINT||undefined,
 forcePathStyle:!!process.env.S3_ENDPOINT,
 credentials:process.env.S3_ACCESS_KEY?{accessKeyId:process.env.S3_ACCESS_KEY,secretAccessKey:process.env.S3_SECRET_KEY}:undefined
});
const bucket=process.env.S3_BUCKET;
async function putFile(key,filePath,contentType){
 await client.send(new PutObjectCommand({Bucket:bucket,Key:key,Body:fs.createReadStream(filePath),ContentType:contentType}));
 return (process.env.CDN_BASE_URL||'')+'/'+key;
}
module.exports={client,bucket,putFile};
