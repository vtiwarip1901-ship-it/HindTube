'use client';
import{useEffect,useState}from'react';
const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000/api';
export default function Processing(){
 const[id,setId]=useState(''),[status,setStatus]=useState(null);
 async function check(){if(!id)return;const r=await fetch(API+'/videos/'+id+'/status');if(r.ok)setStatus(await r.json())}
 useEffect(()=>{if(!status||status.media_status==='ready'||status.media_status==='failed')return;const x=setInterval(check,3000);return()=>clearInterval(x)},[status]);
 return <main style={{maxWidth:650,margin:'auto',padding:28}}><h1>Video Processing</h1><input value={id} onChange={e=>setId(e.target.value)} placeholder="Video ID"/><button onClick={check}>Check status</button>{status&&<div style={{marginTop:20,padding:20,background:'#181818',borderRadius:12}}><h2>{status.media_status}</h2>{status.playback_url&&<a href={status.playback_url}>Open playback</a>}</div>}<style jsx>{`input{padding:12px;width:70%;background:#111;color:#fff;border:1px solid #444;border-radius:8px}button{padding:12px;margin-left:8px;background:#ff3030;color:#fff;border:0;border-radius:8px}`}</style></main>
}
