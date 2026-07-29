'use client';
import {useEffect,useRef} from 'react';
export default function VideoPlayer({src,poster}){
 const ref=useRef(null);
 useEffect(()=>{if(!ref.current||!src)return;const video=ref.current;
  if(src.endsWith('.m3u8')&&video.canPlayType('application/vnd.apple.mpegurl'))video.src=src;else video.src=src;
 },[src]);
 return <video ref={ref} poster={poster} controls playsInline preload="metadata" style={{width:'100%',height:'100%',background:'#000'}}/>
}
