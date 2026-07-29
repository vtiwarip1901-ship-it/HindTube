const bcrypt=require('bcryptjs');
const jwt=require('jsonwebtoken');
const {Pool}=require('pg');
const pool=new Pool({connectionString:process.env.DATABASE_URL});

function sign(user){return jwt.sign({id:user.id,username:user.username,email:user.email},process.env.JWT_SECRET,{expiresIn:'7d'});}
function auth(req,res,next){
 const h=req.headers.authorization||'';
 const token=h.startsWith('Bearer ')?h.slice(7):null;
 if(!token)return res.status(401).json({error:'Authentication required'});
 try{req.user=jwt.verify(token,process.env.JWT_SECRET);next();}
 catch(e){res.status(401).json({error:'Invalid or expired token'});}
}
async function signup(req,res){
 const {username,email,password}=req.body;
 if(!username||!email||!password||password.length<6)return res.status(400).json({error:'Username, email and 6+ character password required'});
 try{
  const hash=await bcrypt.hash(password,12);
  const {rows}=await pool.query('INSERT INTO users(username,email,password_hash) VALUES($1,$2,$3) RETURNING id,username,email,avatar,bio,verified,created_at',[username,email,hash]);
  res.status(201).json({user:rows[0],token:sign(rows[0])});
 }catch(e){res.status(409).json({error:'Username or email already exists'});}
}
async function login(req,res){
 const {email,password}=req.body;
 const {rows}=await pool.query('SELECT * FROM users WHERE email=$1',[email]);
 if(!rows.length||!(await bcrypt.compare(password,rows[0].password_hash)))return res.status(401).json({error:'Invalid credentials'});
 const u=rows[0]; delete u.password_hash;
 res.json({user:u,token:sign(u)});
}
async function me(req,res){
 const {rows}=await pool.query('SELECT id,username,email,avatar,banner,bio,verified,created_at FROM users WHERE id=$1',[req.user.id]);
 if(!rows.length)return res.status(404).json({error:'User not found'});
 res.json(rows[0]);
}
module.exports={signup,login,me,auth};
