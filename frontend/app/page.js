'use client';
import{useEffect,useState}from'react';
const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000/api';
export default function Home(){
 const[videos,setVideos]=useState([]),[q,setQ]=useState(''),[loading,setLoading]=useState(true);
 useEffect(()=>{fetch(API+'/videos').then(r=>r.json()).then(setVideos).finally(()=>setLoading(false))},[]);
 async function search(e){e.preventDefault();if(!q.trim())return;setVideos(await (await fetch(API+'/search?q='+encodeURIComponent(q))).json())}
 return <><header className="top"><a className="logo" href="/">▶ HindTube</a><form onSubmit={search} style={{flex:1,display:'flex',justifyContent:'center'}}><input className="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search HindTube"/></form><a href="/profile">👤</a></header><div className="layout"><aside className="side"><a href="/">🏠 Home</a><a href="/subscriptions">📺 Subscriptions</a><a href="/history">🕘 History</a><a href="/playlists">📁 Playlists</a><a href="/notifications">🔔 Notifications</a><a href="/studio">🎬 Creator Studio</a></aside><main className="content"><h1>Recommended</h1>{loading?<p className="muted">Loading...</p>:<div className="grid">{videos.length?videos.map(v=><a href={'/watch/'+v.id} className="card" key={v.id}>{v.thumbnail?<img src={v.thumbnail} className="thumbimg"/>:<div className="thumb">▶</div>}<h3>{v.title}</h3><div className="muted">{v.channel} · {v.views||0} views</div></a>):<p className="muted">No public videos yet.</p>}</div>}</main></div></>}
