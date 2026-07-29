const express=require('express');
const helmet=require('helmet');
const cors=require('cors');
const {Pool}=require('pg');
const {signup,login,me,auth}=require('./auth');
const app=express(),pool=new Pool({connectionString:process.env.DATABASE_URL});
app.use(cors());app.use(express.json({limit:'4mb'}));
app.use((req,res,next)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');next();});
app.use('/uploads',express.static('uploads'));
const upload=require('./upload-route');

app.get('/api/notifications',auth,async(req,res)=>{
 const {rows}=await pool.query('SELECT * FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50',[req.user.id]);res.json(rows);
});
app.post('/api/notifications/:id/read',auth,async(req,res)=>{
 await pool.query('UPDATE notifications SET read=true WHERE id=$1 AND user_id=$2',[req.params.id,req.user.id]);res.json({read:true});
});
app.post('/api/reports',auth,async(req,res)=>{
 const {target_type,target_id,reason,details=''}=req.body;
 if(!['video','comment','channel'].includes(target_type)||!target_id||!reason)return res.status(400).json({error:'target_type, target_id and reason required'});
 const {rows}=await pool.query('INSERT INTO reports(reporter_id,target_type,target_id,reason,details) VALUES($1,$2,$3,$4,$5) RETURNING *',[req.user.id,target_type,target_id,reason,details]);
 res.status(201).json(rows[0]);
});
app.post('/api/videos/:id/process',auth,async(req,res)=>{
 const own=await pool.query(`SELECT v.id FROM videos v JOIN channels c ON c.id=v.channel_id WHERE v.id=$1 AND c.owner_id=$2`,[req.params.id,req.user.id]);
 if(!own.rows.length)return res.status(404).json({error:'Video not found or not owned'});
 const {rows}=await pool.query("UPDATE videos SET media_status='processing' WHERE id=$1 RETURNING id,media_status",[req.params.id]);
 res.json({job_id:rows[0].id,status:rows[0].media_status});
});
app.get('/api/videos/:id/status',async(req,res)=>{
 const {rows}=await pool.query('SELECT id,media_status,playback_url FROM videos WHERE id=$1',[req.params.id]);
 if(!rows.length)return res.status(404).json({error:'Video not found'});
 res.json(rows[0]);
});
app.post('/api/videos/:id/queue',auth,async(req,res)=>{
 const own=await pool.query(`SELECT v.id,v.video_url FROM videos v JOIN channels c ON c.id=v.channel_id WHERE v.id=$1 AND c.owner_id=$2`,[req.params.id,req.user.id]);
 if(!own.rows.length)return res.status(404).json({error:'Video not found or not owned'});
 await pool.query("UPDATE videos SET media_status='processing' WHERE id=$1",[req.params.id]);
 res.status(202).json({job_id:req.params.id,status:'processing',source:own.rows[0].video_url});
});
app.get('/api/health',async(_,res)=>{try{await pool.query('SELECT 1');res.json({ok:true,name:'HindTube API',database:'connected',independent:true})}catch(e){res.status(503).json({ok:false,database:'unavailable'})}});
app.post('/api/auth/signup',signup);
app.post('/api/auth/login',login);
app.get('/api/auth/me',auth,me);

app.post('/api/upload-thumbnail',auth,upload.single('thumbnail'),async(req,res)=>{
 if(!req.file)return res.status(400).json({error:'Thumbnail required'});
 res.status(201).json({url:'/uploads/'+req.file.filename});
});
app.post('/api/upload',auth,upload.single('video'),async(req,res)=>{
 if(!req.file)return res.status(400).json({error:'Video file required'});
 const url='/uploads/'+req.file.filename;
 if(req.body.channel_id && req.body.title){
  const owned=await pool.query('SELECT id FROM channels WHERE id=$1 AND owner_id=$2',[req.body.channel_id,req.user.id]);
  if(!owned.rows.length)return res.status(403).json({error:'Channel not owned by user'});
  const {rows}=await pool.query('INSERT INTO videos(channel_id,title,video_url,visibility) VALUES($1,$2,$3,$4) RETURNING *',[req.body.channel_id,req.body.title,url,'public']);
  return res.status(201).json({video:rows[0]});
 }
 res.status(201).json({filename:req.file.filename,url,size:req.file.size,message:'File uploaded; provide channel_id and title to publish'});
});
app.post('/api/playlists',auth,async(req,res)=>{
 const {name,description='',is_public=true}=req.body;
 if(!name)return res.status(400).json({error:'Playlist name required'});
 const {rows}=await pool.query('INSERT INTO playlists(user_id,name,description,is_public) VALUES($1,$2,$3,$4) RETURNING *',[req.user.id,name,description,is_public]);res.status(201).json(rows[0]);
});
app.get('/api/my/playlists',auth,async(req,res)=>{
 const {rows}=await pool.query('SELECT * FROM playlists WHERE user_id=$1 ORDER BY created_at DESC',[req.user.id]);res.json(rows);
});
app.delete('/api/playlists/:id/videos/:videoId',auth,async(req,res)=>{
 const own=await pool.query('SELECT id FROM playlists WHERE id=$1 AND user_id=$2',[req.params.id,req.user.id]);
 if(!own.rows.length)return res.status(404).json({error:'Playlist not found'});
 await pool.query('DELETE FROM playlist_videos WHERE playlist_id=$1 AND video_id=$2',[req.params.id,req.params.videoId]);res.json({removed:true});
});
app.get('/api/playlists/:id/videos',async(req,res)=>{
 const {rows}=await pool.query(`SELECT v.* FROM playlist_videos pv JOIN videos v ON v.id=pv.video_id WHERE pv.playlist_id=$1 ORDER BY pv.position,pv.created_at DESC`,[req.params.id]);res.json(rows);
});
app.post('/api/playlists/:id/videos',auth,async(req,res)=>{
 const own=await pool.query('SELECT id FROM playlists WHERE id=$1 AND user_id=$2',[req.params.id,req.user.id]);
 if(!own.rows.length)return res.status(404).json({error:'Playlist not found'});
 await pool.query('INSERT INTO playlist_videos(playlist_id,video_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[req.params.id,req.body.video_id]);
 res.json({added:true});
});
app.get('/api/my/analytics',auth,async(req,res)=>{
 const {rows}=await pool.query(`SELECT COUNT(v.id)::int AS videos,COALESCE(SUM(v.views),0)::bigint AS views,COALESCE(SUM(v.likes),0)::bigint AS likes,COALESCE(SUM(c.subscribers),0)::bigint AS subscribers FROM channels c LEFT JOIN videos v ON v.channel_id=c.id WHERE c.owner_id=$1`,[req.user.id]);
 res.json(rows[0]);
});
app.get('/api/my/videos',auth,async(req,res)=>{
 const {rows}=await pool.query(`SELECT v.*,c.name AS channel FROM videos v JOIN channels c ON c.id=v.channel_id WHERE c.owner_id=$1 ORDER BY v.created_at DESC`,[req.user.id]);res.json(rows);
});
app.patch('/api/videos/:id',auth,async(req,res)=>{
 const {title,description,thumbnail,visibility}=req.body;
 const {rows}=await pool.query(`UPDATE videos v SET title=COALESCE($1,v.title),description=COALESCE($2,v.description),thumbnail=COALESCE($3,v.thumbnail),visibility=COALESCE($4,v.visibility) FROM channels c WHERE v.id=$5 AND v.channel_id=c.id AND c.owner_id=$6 RETURNING v.*`,
 [title,description,thumbnail,visibility,req.params.id,req.user.id]);
 if(!rows.length)return res.status(404).json({error:'Video not found or not owned'});
 res.json(rows[0]);
});
app.delete('/api/videos/:id',auth,async(req,res)=>{
 const {rows}=await pool.query(`DELETE FROM videos v USING channels c WHERE v.id=$1 AND v.channel_id=c.id AND c.owner_id=$2 RETURNING v.id`,[req.params.id,req.user.id]);
 if(!rows.length)return res.status(404).json({error:'Video not found or not owned'});
 res.json({deleted:true});
});
app.get('/api/videos',async(_,res)=>{
 const {rows}=await pool.query(`SELECT v.id,v.title,v.description,v.thumbnail,v.video_url,v.views,v.likes,v.created_at,c.name AS channel,c.handle FROM videos v JOIN channels c ON c.id=v.channel_id WHERE v.visibility='public' ORDER BY v.created_at DESC LIMIT 50`);
 res.json(rows);
});
app.get('/api/videos/:id',async(req,res)=>{
 const {rows}=await pool.query(`SELECT v.*,c.name AS channel,c.handle,c.logo FROM videos v JOIN channels c ON c.id=v.channel_id WHERE v.id=$1`,[req.params.id]);
 if(!rows.length)return res.status(404).json({error:'Video not found'});
 await pool.query('UPDATE videos SET views=views+1 WHERE id=$1',[req.params.id]);res.json(rows[0]);
});
app.get('/api/search',async(req,res)=>{
 const q=`%${req.query.q||''}%`;
 const {rows}=await pool.query(`SELECT v.id,v.title,v.thumbnail,v.views,c.name AS channel FROM videos v JOIN channels c ON c.id=v.channel_id WHERE v.visibility='public' AND (v.title ILIKE $1 OR v.description ILIKE $1) ORDER BY v.views DESC LIMIT 50`,[q]);res.json(rows);
});
app.post('/api/channels',auth,async(req,res)=>{
 const {name,handle,description=''}=req.body;
 if(!name||!handle)return res.status(400).json({error:'Name and handle required'});
 try{const {rows}=await pool.query('INSERT INTO channels(owner_id,name,handle,description) VALUES($1,$2,$3,$4) RETURNING *',[req.user.id,name,handle,description]);res.status(201).json(rows[0])}
 catch(e){res.status(409).json({error:'Handle already exists'});}
});
app.get('/api/my/channels',auth,async(req,res)=>{
 const {rows}=await pool.query('SELECT * FROM channels WHERE owner_id=$1 ORDER BY created_at DESC',[req.user.id]);res.json(rows);
});
app.get('/api/channels/:id/subscription',auth,async(req,res)=>{
 const {rows}=await pool.query('SELECT 1 FROM subscriptions WHERE subscriber_id=$1 AND channel_id=$2',[req.user.id,req.params.id]);res.json({subscribed:!!rows.length});
});
app.delete('/api/channels/:id/subscribe',auth,async(req,res)=>{
 await pool.query('DELETE FROM subscriptions WHERE subscriber_id=$1 AND channel_id=$2',[req.user.id,req.params.id]);
 await pool.query('UPDATE channels SET subscribers=(SELECT COUNT(*) FROM subscriptions WHERE channel_id=$1) WHERE id=$1',[req.params.id]);res.json({subscribed:false});
});
app.get('/api/channels/:handle',async(req,res)=>{
 const {rows}=await pool.query('SELECT id,name,handle,description,banner,logo,subscribers FROM channels WHERE handle=$1',[req.params.handle]);
 if(!rows.length)return res.status(404).json({error:'Channel not found'});res.json(rows[0]);
});
app.post('/api/videos/:id/like',auth,async(req,res)=>{
 const value=Number(req.body.value)===-1?-1:1;
 await pool.query(`INSERT INTO video_likes(user_id,video_id,value) VALUES($1,$2,$3) ON CONFLICT(user_id,video_id) DO UPDATE SET value=EXCLUDED.value`,[req.user.id,req.params.id,value]);
 const {rows}=await pool.query(`SELECT COALESCE(SUM(CASE WHEN value=1 THEN 1 ELSE 0 END),0)::int likes,COALESCE(SUM(CASE WHEN value=-1 THEN 1 ELSE 0 END),0)::int dislikes FROM video_likes WHERE video_id=$1`,[req.params.id]);
 await pool.query('UPDATE videos SET likes=$1 WHERE id=$2',[rows[0].likes,req.params.id]);res.json(rows[0]);
});
app.post('/api/channels/:id/subscribe',auth,async(req,res)=>{
 const result=await pool.query('INSERT INTO subscriptions(subscriber_id,channel_id) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING channel_id',[req.user.id,req.params.id]);
 await pool.query('UPDATE channels SET subscribers=(SELECT COUNT(*) FROM subscriptions WHERE channel_id=$1) WHERE id=$1',[req.params.id]);
 if(result.rows.length){
  const owner=await pool.query('SELECT owner_id FROM channels WHERE id=$1',[req.params.id]);
  if(owner.rows.length && owner.rows[0].owner_id!==req.user.id)
   await pool.query("INSERT INTO notifications(user_id,type,title,body,link) VALUES($1,'subscriber','New subscriber','Someone subscribed to your channel',$2)",[owner.rows[0].owner_id,'/channel']);
 }
 res.json({subscribed:true});
});
app.post('/api/comments/:id/reply',auth,async(req,res)=>{
 if(!req.body.body?.trim())return res.status(400).json({error:'Reply required'});
 const parent=await pool.query('SELECT video_id FROM comments WHERE id=$1',[req.params.id]);
 if(!parent.rows.length)return res.status(404).json({error:'Comment not found'});
 const {rows}=await pool.query('INSERT INTO comments(video_id,user_id,parent_id,body) VALUES($1,$2,$3,$4) RETURNING *',[parent.rows[0].video_id,req.user.id,req.params.id,req.body.body.trim()]);
 res.status(201).json(rows[0]);
});
app.get('/api/videos/:id/comments/all',async(req,res)=>{
 const {rows}=await pool.query(`SELECT c.id,c.parent_id,c.body,c.likes,c.created_at,u.username,u.avatar FROM comments c JOIN users u ON u.id=c.user_id WHERE c.video_id=$1 ORDER BY c.created_at ASC`,[req.params.id]);res.json(rows);
});
app.get('/api/videos/:id/comments',async(req,res)=>{
 const {rows}=await pool.query(`SELECT c.id,c.body,c.likes,c.created_at,u.username,u.avatar FROM comments c JOIN users u ON u.id=c.user_id WHERE c.video_id=$1 AND c.parent_id IS NULL ORDER BY c.created_at DESC`,[req.params.id]);res.json(rows);
});
app.post('/api/videos/:id/comments',auth,async(req,res)=>{
 if(!req.body.body?.trim())return res.status(400).json({error:'Comment required'});
 const {rows}=await pool.query('INSERT INTO comments(video_id,user_id,body) VALUES($1,$2,$3) RETURNING *',[req.params.id,req.user.id,req.body.body.trim()]);res.status(201).json(rows[0]);
});
app.listen(4000,()=>console.log('HindTube API running on port 4000'));
