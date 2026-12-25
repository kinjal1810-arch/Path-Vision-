import {useState,useEffect,useMemo} from 'react';import Discussions from '../components/Discussions';import {Link} from 'react-router-dom'
import {listReports} from '../services/db';import {pointsFor} from '../services/store';import {useAuth} from '../auth/AuthContext';import {sb} from '../services/supabase';import {geocode} from '../services/geo';import {ACT} from '../services/activities'
const BADGES=[['Community Contributor','Submit your first report'],['Green Guardian','Reach 100 points'],['Clean City Champion','Reach 250 points'],['Water Saver','Attend 2 activities']]
const WK=[['Report 2 civic problems','reports',2],['Attend an activity','joins',1],['Report 3 problems with photos','photos',3]]
const km=(a,b,c,d)=>{const t=x=>x*Math.PI/180,h=Math.sin(t(c-a)/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(t(d-b)/2)**2;return 12742*Math.asin(Math.sqrt(h))}
export default function Community(){const{user,configured,updateDemo}=useAuth()
const[n,setN]=useState('');const[reps,setR]=useState([]);const[err,setErr]=useState('')
const[ev,setEv]=useState([]);const[mj,setMj]=useState({});const[act,setAct]=useState('All');const[loc,setLoc]=useState(null);const[q,setQ]=useState('')
const[area,setArea]=useState('');const[areaMsg,setAreaMsg]=useState('');const[st,setSt]=useState(null)
useEffect(()=>{if(user)listReports().then(setR).catch(()=>{})},[user?.id])
useEffect(()=>{if(!sb)return;sb.from('events').select('*').gte('starts_at',new Date(Date.now()-9*36e5).toISOString()).order('starts_at').then(({data,error})=>error?setErr(error.message):setEv(data||[]))},[])
useEffect(()=>{if(!sb||!user)return;sb.from('event_joins').select('event_id,status,attended_at').eq('user_id',user.id).then(({data})=>setMj(Object.fromEntries((data||[]).map(x=>[x.event_id,x]))));sb.from('profiles').select('area').eq('id',user.id).maybeSingle().then(({data})=>setArea(data?.area||''))},[user?.id])
const mine=reps.filter(r=>r.userId?r.userId===user?.id:r.user===user?.name);const attended=Object.values(mj).filter(x=>x.attended_at).length
const pts=mine.reduce((s,r)=>s+pointsFor(r),0)+attended*10
useEffect(()=>{if(!sb||!user)return;sb.rpc('my_standing').then(({data})=>setSt(data?.[0]||null))},[user?.id,pts])
const earned=[mine.length>=1,pts>=100,pts>=250,attended>=2]
const here=()=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{setErr('');setLoc({lat:p.coords.latitude,lon:p.coords.longitude,name:'your location'})},()=>setErr('Location permission was denied. Search a place instead.')):setErr('Location is not supported on this device')
async function findPlace(e){e.preventDefault();setErr('');try{setLoc(await geocode(q))}catch(x){setErr(x.message)}}
async function saveArea(){setAreaMsg('');const{error}=await sb.rpc('set_my_area',{p_area:area});setAreaMsg(error?error.message:'Saved')}
async function join(e){if(!user)return;const s=mj[e.id];try{if(s){const{error}=await sb.from('event_joins').delete().eq('event_id',e.id).eq('user_id',user.id);if(error)throw error;const m={...mj};delete m[e.id];setMj(m)}else{const{error}=await sb.from('event_joins').insert({event_id:e.id,user_id:user.id});if(error)throw error;setMj({...mj,[e.id]:{status:'pending'}})}}catch(x){setErr(x.message)}}
const list=useMemo(()=>ev.filter(e=>act==='All'||e.activity===act).map(e=>({...e,d:loc?km(loc.lat,loc.lon,e.lat,e.lng):null})).sort((a,b)=>loc?a.d-b.d:new Date(a.starts_at)-new Date(b.starts_at)),[ev,act,loc])
const label=s=>!s?'':s.attended_at?'Attended ✔':s.status==='approved'?'Approved ✔ (scan the QR at the venue)':s.status==='pending'?'Request sent (waiting for approval)':'Not approved'
return<main className="pt-20 sm:pt-24 max-w-5xl mx-auto px-3 sm:px-4 pb-16"><h1 className="font-display text-2xl sm:text-3xl">Community & Impact</h1>{err&&<p className="text-red-400 text-sm mt-2">{err}</p>}
{!user?(configured?<p className="mt-4">Please <Link to="/login" className="text-cyan-300 underline">sign in</Link> to participate.</p>:<form onSubmit={e=>{e.preventDefault();if(n.trim().length>=2)updateDemo({name:n.trim(),joined:[]})}} className="glass p-4 mt-4 flex gap-2"><input value={n} onChange={e=>setN(e.target.value)} placeholder="Display name (demo mode)" className="flex-1 bg-transparent p-2 outline-none"/><button className="btn-primary !py-2">Start</button></form>):
<><div className="glass p-4 sm:p-5 mt-4"><span className="font-display text-4xl sm:text-5xl glow-text">{pts}</span> Green Points · {user.name}
{st&&pts>0&&<p className="text-sm text-slate-300 mt-1">Your position: #{st.pos} of {st.total} active members</p>}
<p className="text-xs text-slate-400 mt-1">Report points rise as it moves forward (5 → 15 → 30 when Resolved). Each activity you attend gives 10.</p>
{configured&&<div className="flex flex-col sm:flex-row gap-2 mt-3"><input value={area} onChange={e=>setArea(e.target.value)} maxLength={80} placeholder="Your area, e.g. Navrangpura, Ahmedabad" className="flex-1 glass p-2 bg-transparent text-sm"/><button onClick={saveArea} className="btn-ghost !py-1 text-sm">Save area</button>{areaMsg&&<span className="text-xs text-slate-500 self-center">{areaMsg}</span>}</div>}</div>
<div className="flex flex-wrap gap-2 mt-4">{BADGES.map((b,i)=><span key={b[0]} title={b[1]} className={`px-3 py-1 text-xs sm:text-sm rounded-md ${earned[i]?'bg-emerald-400/20 text-emerald-300':'glass text-slate-500'}`}>{b[0]}</span>)}</div></>}
{user&&(()=>{const w=WK[Math.floor(Date.now()/6048e5)%WK.length];const wk=mine.filter(r=>Date.now()-new Date(r.date)<6048e5);const v=w[1]==='joins'?attended:w[1]==='photos'?wk.filter(r=>r.img).length:wk.length;return <div className="glass p-4 mt-6"><small className="text-cyan-300">WEEKLY CHALLENGE</small><p className="font-semibold">{w[0]}</p><div className="h-2 bg-slate-200 mt-2 rounded"><div className="h-2 rounded bg-emerald-400" style={{width:Math.min(100,v/w[2]*100)+'%'}}/></div><small className="text-slate-400">{Math.min(v,w[2])}/{w[2]}</small></div>})()}
<h2 className="font-display text-xl mt-8">Join an activity near you</h2>
{!configured?<p className="text-sm text-slate-500 mt-2">Activities need the live database.</p>:<>
<div className="flex gap-2 mt-3 overflow-x-auto pb-1 sm:flex-wrap">{['All',...ACT].map(a=><button key={a} onClick={()=>setAct(a)} className={`shrink-0 px-3 py-1.5 rounded-full text-sm border ${act===a?'bg-teal-50 border-teal-600 text-teal-800':'border-slate-300'}`}>{a}</button>)}</div>
<div className="flex flex-col sm:flex-row gap-2 mt-3"><button onClick={here} className="btn-ghost !py-2 text-sm">📍 Use my location</button><form onSubmit={findPlace} className="flex gap-2 flex-1"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Or type your area, landmark or pincode" className="flex-1 min-w-0 glass p-2 bg-transparent"/><button className="btn-primary !py-2 text-sm">Set</button></form></div>
{loc&&<p className="text-xs text-slate-500 mt-2">Sorted by distance from {loc.name.split(',')[0]}. <button onClick={()=>setLoc(null)} className="underline">Clear</button></p>}
<div className="grid gap-3 mt-3 md:grid-cols-2">{list.length===0&&<p className="text-sm text-slate-500">No upcoming activities{act!=='All'?` for ${act}`:''} yet. Check back soon.</p>}
{list.map((e,i)=><div key={e.id} className="glass p-4 flex flex-col"><div className="flex justify-between gap-2"><b>{e.title}</b>{loc&&i===0&&<span className="text-[10px] h-fit bg-emerald-400/20 text-emerald-300 px-2 py-0.5 rounded">Nearest</span>}</div>
<span className="text-xs text-cyan-300">{e.activity}</span>
<p className="text-sm text-slate-300 mt-1">🕒 {new Date(e.starts_at).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}</p>
<p className="text-sm text-slate-300">📍 {e.place}{e.d!=null&&<> · <b>{e.d<1?Math.round(e.d*1000)+' m':e.d.toFixed(1)+' km'}</b> away</>}</p>
{e.description&&<p className="text-sm text-slate-400 mt-1">{e.description}</p>}
<div className="flex flex-wrap items-center gap-2 mt-3"><a target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${e.lat}&mlon=${e.lng}#map=17/${e.lat}/${e.lng}`} className="text-xs text-cyan-300 underline">Open map</a>
{user?(mj[e.id]?.attended_at?<span className="text-sm text-emerald-300 ml-auto">{label(mj[e.id])}</span>:<button onClick={()=>join(e)} className="btn-ghost !py-1 text-sm ml-auto w-full sm:w-auto">{mj[e.id]?`${label(mj[e.id])} · Cancel`:'Request to join'}</button>):<Link to="/login" className="text-xs underline ml-auto">Sign in to join</Link>}</div></div>)}</div></>}
<Discussions user={user}/></main>}