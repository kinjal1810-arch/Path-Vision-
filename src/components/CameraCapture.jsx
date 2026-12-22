import {useRef,useState,useEffect} from 'react'
export default function CameraCapture({onCapture}){
const v=useRef(),s=useRef();const[on,setOn]=useState(false);const[err,setErr]=useState('')
useEffect(()=>{if(on&&v.current){v.current.srcObject=s.current;v.current.play()}},[on])
useEffect(()=>()=>s.current?.getTracks().forEach(t=>t.stop()),[])
async function start(){setErr('');try{s.current=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});setOn(true)}catch{setErr('Camera blocked or unavailable. Allow camera permission and try again.')}}
function stop(){s.current?.getTracks().forEach(t=>t.stop());setOn(false)}
function snap(){const el=v.current,k=Math.min(1,800/el.videoWidth),c=document.createElement('canvas');c.width=el.videoWidth*k;c.height=el.videoHeight*k;c.getContext('2d').drawImage(el,0,0,c.width,c.height);onCapture(c.toDataURL('image/jpeg',.7));stop()}
return(<div>{!on&&<button type="button" onClick={start} className="btn-ghost !py-2 text-sm">📷 Open camera</button>}
{on&&<div className="space-y-2"><video ref={v} playsInline muted className="w-full max-h-72 rounded-md bg-black"/><div className="flex gap-2"><button type="button" onClick={snap} className="btn-primary !py-2">Capture</button><button type="button" onClick={stop} className="btn-ghost !py-2">Cancel</button></div></div>}
{err&&<p className="text-red-400 text-sm">{err}</p>}</div>)}