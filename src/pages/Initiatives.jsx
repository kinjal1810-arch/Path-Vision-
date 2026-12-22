import {useState,useEffect} from 'react';import {Link} from 'react-router-dom';import {useAuth} from '../auth/AuthContext'
import {listInitiatives,createInitiative,deleteInitiative,listMembers,requestJoin,leaveInitiative,setMember} from '../services/db'
const empty={title:'',place:'',starts_at:'',description:''}
export default function Initiatives(){
const{user,isAdmin,configured}=useAuth();const[items,setItems]=useState([]);const[mem,setMem]=useState([]);const[f,setF]=useState(empty);const[err,setErr]=useState('');const[busy,setBusy]=useState(false)
const load=async()=>{try{setItems(await listInitiatives());setMem(user?await listMembers():[])}catch(x){setErr(x.message)}}
useEffect(()=>{load()},[user])
async function create(e){e.preventDefault();setErr('');if(f.title.trim().length<3||!f.place.trim()||!f.starts_at)return setErr('Enter event name, place and time');setBusy(true)
try{await createInitiative(user,{...f,starts_at:new Date(f.starts_at).toISOString()});setF(empty);await load()}catch(x){setErr(x.message)}setBusy(false)}
const act=fn=>async(...a)=>{setErr('');try{await fn(...a);await load()}catch(x){setErr(x.message)}}
const mine=id=>mem.find(m=>m.initiative_id===id&&m.user_id===user?.id)
const pending=mem.filter(m=>m.status==='pending')
const inp="w-full glass p-3 rounded-md bg-transparent"
if(!configured)return<main className="pt-32 max-w-md mx-auto px-4"><p className="text-amber-300">Initiatives need Supabase to be configured.</p></main>
return(<main className="pt-24 max-w-5xl mx-auto px-4 pb-16"><h1 className="font-display text-3xl">Community Initiatives</h1>{err&&<p className="text-red-400 text-sm mt-2">{err}</p>}
{isAdmin&&<form onSubmit={create} className="glass p-4 rounded-md mt-4 space-y-3"><h2 className="font-display text-xl">Create an initiative</h2>
<input className={inp} placeholder="Event name" value={f.title} onChange={x=>setF({...f,title:x.target.value})}/><input className={inp} placeholder="Place" value={f.place} onChange={x=>setF({...f,place:x.target.value})}/>
<input className={inp} type="datetime-local" value={f.starts_at} onChange={x=>setF({...f,starts_at:x.target.value})}/><textarea className={inp} rows={2} placeholder="Details (optional)" value={f.description} onChange={x=>setF({...f,description:x.target.value})}/>
<button disabled={busy} className="btn-primary">{busy?'Publishing…':'Publish and notify citizens'}</button></form>}
{isAdmin&&<section className="mt-6"><h2 className="font-display text-xl mb-2">Join requests ({pending.length})</h2>{pending.length===0&&<p className="text-slate-500 text-sm">No pending requests.</p>}
{pending.map(m=><div key={m.initiative_id+m.user_id} className="glass p-3 rounded-md flex flex-wrap items-center gap-3 mb-2"><span className="flex-1 text-sm"><b>{m.user_name}</b> wants to join <b>{items.find(i=>i.id===m.initiative_id)?.title}</b></span>
<button onClick={()=>act(setMember)(m.initiative_id,m.user_id,'approved')} className="btn-primary !py-1 text-sm">Approve</button><button onClick={()=>act(setMember)(m.initiative_id,m.user_id,'rejected')} className="btn-ghost !py-1 text-sm">Reject</button></div>)}</section>}
<section className="mt-6 space-y-3"><h2 className="font-display text-xl">Upcoming and past</h2>{items.length===0&&<p className="text-slate-500">No initiatives yet.</p>}
{items.map(i=>{const m=mine(i.id);const approved=mem.filter(x=>x.initiative_id===i.id&&x.status==='approved').length
return<div key={i.id} className="glass p-4 rounded-md"><div className="flex justify-between gap-3"><div><b className="text-lg">{i.title}</b><p className="text-sm text-slate-300">📍 {i.place} · 🕒 {new Date(i.starts_at).toLocaleString()}</p>{i.description&&<p className="text-sm text-slate-400 mt-1">{i.description}</p>}{isAdmin&&<p className="text-xs text-slate-500 mt-1">{approved} approved</p>}</div>
{isAdmin&&<button onClick={()=>act(deleteInitiative)(i.id)} className="text-xs text-red-400 self-start">Delete</button>}</div>
{!isAdmin&&<div className="mt-3 text-sm">{!user?<Link to="/login" className="text-cyan-300">Sign in to join</Link>:!m?<button onClick={()=>act(requestJoin)(user,i.id)} className="btn-primary !py-1">Request to join</button>
:m.status==='pending'?<span className="text-amber-300">Request sent · waiting for approval <button onClick={()=>act(leaveInitiative)(user,i.id)} className="underline ml-2">Cancel</button></span>
:m.status==='approved'?<span className="text-emerald-300">✔ Approved. See you there! <button onClick={()=>act(leaveInitiative)(user,i.id)} className="underline ml-2 text-slate-400">Leave</button></span>
:<span className="text-red-300">Your request was not approved</span>}</div>}</div>})}</section></main>)}