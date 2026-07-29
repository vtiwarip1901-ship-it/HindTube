'use client';
import {useState} from 'react';
export default function Dashboard(){
 const [title,setTitle]=useState('');const [file,setFile]=useState(null);const [msg,setMsg]=useState('');
 async function upload(){
  const token=localStorage.getItem('hindtube_token'); if(!token)return setMsg('Please login first.');
  if(!file||!title)return setMsg('Title and video are required.');
  const fd=new FormData();fd.append('video',file);fd.append('title',title);
  const r=await fetch((process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000/api')+'/upload',{method:'POST',headers:{Authorization:'Bearer '+token},body:fd});
  const d=await r.json();setMsg(r.ok?'Uploaded file: '+d.filename:(d.error||'Upload failed'));
 }
 return <main style={{maxWidth:760,margin:'40px auto',padding:24}}><h1>Creator Studio</h1><p style={{color:'#aaa'}}>Upload and manage your HindTube videos.</p><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Video title" style={{display:'block',width:'100%',padding:14,margin:'15px 0',background:'#181818',color:'#fff',border:'1px solid #444',borderRadius:8}}/><input type="file" accept="video/*" onChange={e=>setFile(e.target.files?.[0])}/><button onClick={upload} style={{display:'block',marginTop:20,padding:'12px 24px',background:'#ff3030',color:'#fff',border:0,borderRadius:8}}>Upload</button><p>{msg}</p></main>
}
