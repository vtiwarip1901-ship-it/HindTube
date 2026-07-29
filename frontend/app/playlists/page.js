'use client';
import{useEffect,useState}from'react';
const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000/api';
export default function Playlists(){
 const [items,setItems]=useState([]),[name,setName]=useState(''),[msg,setMsg]=useState('');
 async function load(){const t=localStorage.getItem('hindtube_token');if(t){const r=await fetch(API+'/my/playlists',{headers:{Authorization:'Bearer '+t}});if(r.ok)setItems(await r.json())}}
 useEffect(()=>{load()},[]);
 async function create(){const t=localStorage.getItem('hindtube_token');const r=await fetch(API+'/playlists',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({name})});setMsg(r.ok?'Playlist created':'Failed');if(r.ok){setName('');load()}}
 return <main style={{maxWidth:700,margin:'auto',padding:28}}><h1>Your Playlists</h1><input value={name} onChange={e=>setName(e.target.value)} placeholder="New playlist name"/><button onClick={create}>Create</button><p>{msg}</p>{items.map(x=><div key={x.id} style={{padding:15,background:'#181818',marginTop:10,borderRadius:8}}>{x.name}</div>)}<style jsx>{`input{padding:13px;background:#111;color:#fff;border:1px solid #444;border-radius:8px;margin-right:8px}`}</style></main>
}
