import {useState,useEffect} from 'react'
import {MapContainer,TileLayer,CircleMarker,useMapEvents,useMap} from 'react-leaflet'
import {CATS,STATUSES} from '../services/store';import {listReports,addReport,listUpdates,listNotifications,markRead,confirmResolution} from '../services/db';import {useAuth} from '../auth/AuthContext';import {searchPlaces} from '../services/geo'
import ImageAnalyzer from '../components/ImageAnalyzer'
import CameraCapture from '../components/CameraCapture'
function Pick({pos,set}){useMapEvents({click:e=>set([e.latlng.lat,e.latlng.lng])});return pos?<CircleMarker center={pos} radius={9} pathOptions={{color:'#0d9488'}}/>:null}
function Fly({to}){const m=useMap();useEffect(()=>{if(to)m.flyTo(to,17)},[to]);return null}
export default function Report(){
const sc=JSON.parse(localStorage.getItem('pv_city')||'null')
const[cat,setCat]=useState(CATS[0]);const[desc,setDesc]=useState('');const[pos,setPos]=useState(null);const[img,setImg]=useState('');const[err,setErr]=useState({});const[ok,setOk]=useState(false);const[list,setList]=useState([]);const[ups,setUps]=useState([]);const[notes,setNotes]=useState([]);const[cerr,setCerr]=useState('');const[fb,setFb]=useState({});const[busy,setBusy]=useState(false)
const[q,setQ]=useState('');const[res,setRes]=useState([]);const[serr,setSerr]=useState('');const[finding,setFinding]=useState(false);const[to,setTo]=useState(null)
const{user,configured}=useAuth()
useEffect(()=>{listReports().then(setList).catch(()=>{});listUpdates().then(setUps).catch(()=>{})},[])
useEffect(()=>{if(user)listNotifications().then(setNotes).catch(()=>{})},[user])
async function find(){setSerr('');setRes([]);if(q.trim().length<3)return setSerr('Type a landmark, address or 6-digit pincode');setFinding(true);try{const r=await searchPlaces(q);if(!r.length)setSerr('Nothing found. Try a nearby landmark, the area name or the pincode');setRes(r)}catch(z){setSerr(z.message)}setFinding(false)}
const pickPlace=r=>{setPos([r.lat,r.lon]);setTo([r.lat,r.lon]);setRes([]);setQ(r.name.split(',').slice(0,2).join(','))}
async function answer(id,yes){setCerr('');const f=fb[id]||{};if(yes&&!f.rating)return setCerr('Please give a star rating before choosing Satisfied');try{await confirmResolution(id,yes,f.rating||null,f.text||null);setList(await listReports());setUps(await listUpdates());setNotes(await listNotifications())}catch(z){setCerr(z.message)}}
async function submit(e){e.preventDefault();const x={};if(desc.trim().length<10)x.desc='Describe the problem (min 10 characters)';if(!pos)x.pos='Search a place or click the map to pick the location';if(!img)x.img='Please capture a live photo with the camera';if(configured&&!user)x.auth='Please sign in to submit a report';setErr(x);if(Object.keys(x).length)return
setBusy(true);try{await addReport({category:cat,desc:desc.trim(),lat:pos[0],lng:pos[1],img},user);setList(await listReports());setOk(true);setDesc('');setImg('');setPos(null);setTimeout(()=>setOk(false),4000)}catch(z){setErr({img:z.message})}setBusy(false)}
const afterOf=id=>[...ups].filter(u=>u.report_id===id&&u.status==='Resolved'&&u.image_url).pop()?.image_url
return(<main className="pt-24 max-w-7xl mx-auto px-4 pb-16 grid lg:grid-cols-2 gap-8"><form onSubmit={submit} className="space-y-4"><h1 className="font-display text-3xl">Report a Problem</h1>
<select value={cat} onChange={e=>setCat(e.target.value)} className="w-full glass p-3 rounded-md">{CATS.map(c=><option key={c}>{c}</option>)}</select>
<textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={4} placeholder="What is the problem?" className="w-full glass p-3 rounded-md bg-transparent"/>{err.desc&&<p className="text-red-400 text-sm">{err.desc}</p>}
{!img?<CameraCapture onCapture={setImg}/>:<div><img src={img} className="h-32 rounded-md"/><button type="button" onClick={()=>setImg('')} className="text-sm text-cyan-300 mt-1">Retake photo</button></div>}{err.img&&<p className="text-red-400 text-sm">{err.img}</p>}
<ImageAnalyzer image={img}/>
<div><label className="text-sm text-slate-400">Find the location: landmark, nearby place, address or pincode</label>
<div className="flex gap-2 mt-1"><input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();find()}}} placeholder="e.g. Law Garden, Ahmedabad or 380006" className="flex-1 glass p-3 bg-transparent"/><button type="button" onClick={find} disabled={finding} className="btn-primary !py-2">{finding?'Searching…':'Search'}</button></div>
{serr&&<p className="text-red-400 text-sm mt-1">{serr}</p>}
{res.length>0&&<div className="glass mt-2 divide-y divide-slate-200 max-h-56 overflow-auto">{res.map((r,i)=><button type="button" key={i} onClick={()=>pickPlace(r)} className="block w-full text-left text-sm p-2 hover:bg-teal-50">{r.name}</button>)}</div>}</div>
<div style={{height:280}} className="rounded-md overflow-hidden border border-slate-200"><MapContainer center={[sc?.lat||23.0225,sc?.lon||72.5714]} zoom={12} style={{height:'100%'}}><TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap"/><Fly to={to}/><Pick pos={pos} set={setPos}/></MapContainer></div><p className="text-xs text-slate-500">After searching, click the map to move the pin to the exact spot.</p>{err.pos&&<p className="text-red-400 text-sm">{err.pos}</p>}
<button disabled={busy} className="btn-primary">{busy?'Saving…':'Submit report'}</button>{err.auth&&<p className="text-red-400 text-sm">{err.auth}</p>}{ok&&<p className="text-emerald-300">Report saved ✔ (saved)</p>}</form>
<section>
{notes.length>0&&<div className="glass p-4 rounded-md mb-4"><h3 className="font-display text-lg mb-2">Notifications</h3>{notes.map(n=><div key={n.id} onClick={()=>markRead(n.id).then(()=>setNotes(x=>x.map(y=>y.id===n.id?{...y,read:true}:y)))} className={`text-sm py-1 cursor-pointer ${n.read?'text-slate-500':'text-cyan-300 font-medium'}`}>{n.read?'':'● '}{n.message}</div>)}</div>}
{cerr&&<p className="text-red-400 text-sm mb-2">{cerr}</p>}
<h2 className="font-display text-2xl mb-4">Reports ({list.length})</h2><div className="space-y-3">{list.length===0&&<p className="text-slate-500">No reports yet.</p>}{list.map(r=>{const aft=afterOf(r.id);const mine=user&&r.userId===user.id;const f=fb[r.id]||{};return<div key={r.id} className="glass p-4 rounded-md"><div className="flex gap-3">{r.img&&!aft&&<img src={r.img} className="w-20 h-20 object-cover rounded"/>}<div className="flex-1"><b>{r.category}</b><p className="text-sm text-slate-400">{r.desc}</p>
<div className="flex flex-wrap gap-1 mt-2">{STATUSES.map((s,i)=><span key={s} className={`text-[10px] px-2 py-0.5 rounded ${i<=STATUSES.indexOf(r.status)?'bg-emerald-400/20 text-emerald-300':'bg-white/5 text-slate-500'}`}>{s}</span>)}</div></div></div>
{aft&&<div className="grid grid-cols-2 gap-2 mt-3"><div><small className="text-slate-400">Before</small>{r.img&&<img src={r.img} className="w-full h-32 object-cover rounded"/>}</div><div><small className="text-emerald-300">After</small><img src={aft} className="w-full h-32 object-cover rounded"/></div></div>}
{r.confirmation==='confirmed'&&<p className="text-xs text-emerald-300 mt-2">✔ Reporter is satisfied {r.rating?'★'.repeat(r.rating):''}{r.feedback?` · "${r.feedback}"`:''}</p>}
{r.confirmation==='rejected'&&<p className="text-xs text-amber-300 mt-2">Reporter is not satisfied {r.rating?'★'.repeat(r.rating):''}{r.feedback?` · "${r.feedback}"`:''}</p>}
{r.confirmation==='pending'&&mine&&<div className="mt-3 p-3 rounded bg-emerald-400/10 space-y-2"><p className="text-sm">The authority marked this resolved. Are you satisfied with the work?</p>
<div>{[1,2,3,4,5].map(n=><button type="button" key={n} onClick={()=>setFb({...fb,[r.id]:{...f,rating:n}})} className={`text-2xl ${n<=(f.rating||0)?'text-amber-300':'text-slate-300'}`}>★</button>)}</div>
<textarea rows={2} value={f.text||''} onChange={e=>setFb({...fb,[r.id]:{...f,text:e.target.value}})} placeholder="Comment (optional)" className="w-full glass p-2 bg-transparent text-sm"/>
<div className="flex gap-2"><button type="button" onClick={()=>answer(r.id,true)} className="btn-primary !py-1 text-sm">Satisfied</button><button type="button" onClick={()=>answer(r.id,false)} className="btn-ghost !py-1 text-sm">Not satisfied</button></div></div>}
{r.confirmation==='pending'&&!mine&&<p className="text-xs text-slate-400 mt-2">Waiting for the reporter to confirm</p>}
{ups.filter(u=>u.report_id===r.id).map(u=><div key={u.id} className="text-xs mt-2 border-l-2 border-cyan-400 pl-2"><b>{u.author_name}</b> · {u.status}<br/>{u.note}{u.image_url&&<img src={u.image_url} className="h-16 mt-1 rounded"/>}</div>)}</div>})}</div></section></main>)}