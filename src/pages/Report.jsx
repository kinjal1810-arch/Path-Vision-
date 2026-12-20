import {useState,useEffect} from 'react'
import {MapContainer,TileLayer,CircleMarker,useMapEvents} from 'react-leaflet'
import {CATS,STATUSES} from '../services/store';import {listReports,addReport} from '../services/db';import {useAuth} from '../auth/AuthContext'
import ImageAnalyzer from '../components/ImageAnalyzer'
function Pick({pos,set}){useMapEvents({click:e=>set([e.latlng.lat,e.latlng.lng])});return pos?<CircleMarker center={pos} radius={9} pathOptions={{color:'#22d3ee'}}/>:null}
function shrink(file){return new Promise(res=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,800/im.width),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.7))};im.src=fr.result};fr.readAsDataURL(file)})}
export default function Report(){
const[cat,setCat]=useState(CATS[0]);const[desc,setDesc]=useState('');const[pos,setPos]=useState(null);const[img,setImg]=useState('');const[err,setErr]=useState({});const[ok,setOk]=useState(false);const[list,setList]=useState([]);const[busy,setBusy]=useState(false);const{user,configured}=useAuth()
useEffect(()=>{listReports().then(setList).catch(()=>{})},[])
async function file(e){const f=e.target.files[0];if(!f)return;if(!f.type.startsWith('image/'))return setErr({img:'Please choose an image'});setErr({});setImg(await shrink(f))}
async function submit(e){e.preventDefault();const x={};if(desc.trim().length<10)x.desc='Describe the problem (min 10 characters)';if(!pos)x.pos='Click the map to pick the location';if(configured&&!user)x.auth='Please sign in to submit a report';setErr(x);if(Object.keys(x).length)return
setBusy(true);try{await addReport({category:cat,desc:desc.trim(),lat:pos[0],lng:pos[1],img},user);setList(await listReports());setOk(true);setDesc('');setImg('');setPos(null);setTimeout(()=>setOk(false),4000)}catch(z){setErr({img:z.message})}setBusy(false)}
return(<main className="pt-24 max-w-7xl mx-auto px-4 pb-16 grid lg:grid-cols-2 gap-8"><form onSubmit={submit} className="space-y-4"><h1 className="font-display text-3xl">Report a Problem</h1>
<select value={cat} onChange={e=>setCat(e.target.value)} className="w-full glass p-3 rounded-md bg-navy-900">{CATS.map(c=><option key={c}>{c}</option>)}</select>
<textarea value={desc} onChange={e=>setDesc(e.target.value)} rows={4} placeholder="What is the problem?" className="w-full glass p-3 rounded-md bg-transparent"/>{err.desc&&<p className="text-red-400 text-sm">{err.desc}</p>}
<input type="file" accept="image/*" onChange={file} className="text-sm"/>{err.img&&<p className="text-red-400 text-sm">{err.img}</p>}{img&&<img src={img} className="h-32 rounded-md"/>}
<ImageAnalyzer image={img}/>
<div style={{height:260}} className="rounded-md overflow-hidden"><MapContainer center={[23.0225,72.5714]} zoom={12} style={{height:'100%'}}><TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap"/><Pick pos={pos} set={setPos}/></MapContainer></div>{err.pos&&<p className="text-red-400 text-sm">{err.pos}</p>}
<button disabled={busy} className="btn-primary">{busy?'Saving…':'Submit report'}</button>{err.auth&&<p className="text-red-400 text-sm">{err.auth}</p>}{ok&&<p className="text-emerald-300">Report saved ✔ (saved)</p>}</form>
<section><h2 className="font-display text-2xl mb-4">Reports ({list.length})</h2><div className="space-y-3">{list.length===0&&<p className="text-slate-500">No reports yet.</p>}{list.map(r=><div key={r.id} className="glass p-4 rounded-md flex gap-3">{r.img&&<img src={r.img} className="w-20 h-20 object-cover rounded"/>}<div><b>{r.category}</b><p className="text-sm text-slate-400">{r.desc}</p>
<div className="flex gap-1 mt-2">{STATUSES.map((s,i)=><span key={s} className={`text-[10px] px-2 py-0.5 ${i<=STATUSES.indexOf(r.status)?'bg-emerald-400/20 text-emerald-300':'bg-white/5 text-slate-500'}`}>{s}</span>)}</div></div></div>)}</div></section></main>)}