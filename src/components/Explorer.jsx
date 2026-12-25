import {useEffect,useState,useRef,Fragment} from 'react'
import {MapContainer,TileLayer,CircleMarker,Circle,Popup,useMap} from 'react-leaflet'
import {Search,Loader2} from 'lucide-react'
import L from '../services/leafletGlobal';import 'leaflet.heat'
import {findAddress,STATES,overpass,airGrid,aqiColor,stations,pmBand} from '../services/geo'
import {listReports} from '../services/db'
const LAYERS=[['reports','Problems to avoid','Citizen reports (open issues)'],['air','Air Quality','Open-Meteo (modelled)'],['stations','Ground air stations','OpenAQ reference monitors (CPCB and others), latest PM2.5'],['green','Green Cover','OpenStreetMap parks'],['waste','Waste Hotspots','OSM waste points (not hotspots – mapped bins)'],['water','Water Resources','OpenStreetMap'],['traffic','Traffic Signals','OSM signals (proxy, not live traffic)'],['infra','Public Infrastructure','OpenStreetMap'],['airheat','Pollution Heatmap','Open-Meteo (modelled, 7x7 grid)'],['heat','Report Heatmap','Citizen reports density']]
const COL={green:'#10b981',waste:'#fb923c',water:'#0ea5e9',traffic:'#f472b6',infra:'#8b5cf6'}
const CATCOL={'Damaged roads':'#dc2626','Water leakage':'#2563eb','Drainage issues':'#0891b2','Garbage dumping':'#ca8a04','Illegal waste disposal':'#ea580c','Streetlight problems':'#7c3aed','Pollution':'#475569','Other civic problems':'#64748b'}
const AVOID=['Damaged roads','Drainage issues','Water leakage']
const SEV={1:'Minor',2:'Medium',3:'Major'}
function Heat({points}){const m=useMap();useEffect(()=>{const h=L.heatLayer(points,{radius:38,blur:28,maxZoom:15,gradient:{.3:'#22d3ee',.6:'#10e0a0',1:'#ef4444'}}).addTo(m);return()=>{m.removeLayer(h)}},[points]);return null}
function Fly({c}){const m=useMap();useEffect(()=>{m.flyTo([c.lat,c.lon],c.zoom||13)},[c]);return null}
function MapNav(){const m=useMap();const ref=useRef(null);useEffect(()=>{if(ref.current){L.DomEvent.disableClickPropagation(ref.current);L.DomEvent.disableScrollPropagation(ref.current)}},[])
const b='w-10 h-10 sm:w-9 sm:h-9 grid place-items-center bg-white border border-slate-300 rounded-lg shadow text-slate-700 text-lg active:bg-slate-100'
return<div ref={ref} style={{position:'absolute',right:10,bottom:24,zIndex:1000}} className="flex flex-col items-center gap-1">
<button type="button" className={b} onClick={()=>m.panBy([0,-160])} aria-label="Move up">▲</button>
<div className="flex gap-1"><button type="button" className={b} onClick={()=>m.panBy([-160,0])} aria-label="Move left">◀</button><button type="button" className={b} onClick={()=>m.panBy([160,0])} aria-label="Move right">▶</button></div>
<button type="button" className={b} onClick={()=>m.panBy([0,160])} aria-label="Move down">▼</button>
<div className="flex gap-1 mt-1"><button type="button" className={b} onClick={()=>m.zoomIn()} aria-label="Zoom in">+</button><button type="button" className={b} onClick={()=>m.zoomOut()} aria-label="Zoom out">−</button></div>
<button type="button" className={b} onClick={()=>m.locate({setView:true,maxZoom:16})} aria-label="My location" title="My location">◎</button></div>}
const inp='glass px-3 py-2.5 bg-transparent outline-none w-full'
export default function Explorer(){
const[f,setF]=useState({state:'Gujarat',city:'Ahmedabad',sector:'',area:'',building:'',landmark:'',pin:'',full:''})
const[c,setC]=useState({lat:23.0225,lon:72.5714,name:'Ahmedabad',zoom:13})
const[note,setNote]=useState('')
const[layer,setLayer]=useState('reports');const[pts,setPts]=useState([]);const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const[cat,setCat]=useState('All');const[showRes,setShowRes]=useState(false)
const set=k=>e=>setF({...f,[k]:e.target.value})
async function search(e){e?.preventDefault();setErr('');setNote('');setBusy(true);try{const g=await findAddress(f);setC(g);localStorage.setItem('pv_city',JSON.stringify(g));setNote(g.level==='exact address'?'Found the exact address.':`Could not find the exact address, so the map shows ${g.level}.`)}catch(x){setErr(x.message)}setBusy(false)}
const here=()=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{const g={lat:p.coords.latitude,lon:p.coords.longitude,name:'Your location',zoom:15};setC(g);setNote('Showing your current location.')},()=>setErr('Location permission was denied.')):setErr('Location is not supported on this device')
useEffect(()=>{let ok=true;(async()=>{setBusy(true);setErr('');try{
 let r=[];if(layer==='air')r=await airGrid(c.lat,c.lon);else if(layer==='stations')r=await stations(c.lat,c.lon);else if(layer==='airheat')r=await airGrid(c.lat,c.lon,3,.03);else if(layer==='heat'||layer==='reports')r=(await listReports()).map(x=>({...x,lon:x.lng}));else r=await overpass(layer,c.lat,c.lon)
 if(ok)setPts(r)}catch(x){if(ok){setErr(x.message);setPts([])}}if(ok)setBusy(false)})();return()=>{ok=false}},[layer,c])
const info=LAYERS.find(l=>l[0]===layer)
const view=layer==='reports'?pts.filter(p=>(showRes||p.status!=='Resolved')&&(cat==='All'||p.category===cat)):pts
return(<div className="pt-20 max-w-7xl mx-auto px-3 sm:px-4 pb-10"><h1 className="font-display text-2xl sm:text-3xl mb-3">City Explorer</h1>
<form onSubmit={search} className="glass p-3 space-y-3">
<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
<label className="text-xs text-slate-500">1. State<select value={f.state} onChange={set('state')} className={inp+' bg-white mt-1'}><option value="">Select state</option>{STATES.map(s=><option key={s}>{s}</option>)}</select></label>
<label className="text-xs text-slate-500">2. City<input value={f.city} onChange={set('city')} className={inp+' mt-1'} placeholder="e.g. Gandhinagar"/></label>
<label className="text-xs text-slate-500">3. Sector or locality<input value={f.sector} onChange={set('sector')} className={inp+' mt-1'} placeholder="e.g. Sector 21"/></label>
<label className="text-xs text-slate-500">4. Area, society or colony<input value={f.area} onChange={set('area')} className={inp+' mt-1'} placeholder="e.g. Shyamal Society"/></label>
<label className="text-xs text-slate-500">5. Building or house number<input value={f.building} onChange={set('building')} className={inp+' mt-1'} placeholder="e.g. B-12"/></label></div>
<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
<label className="text-xs text-slate-500 lg:col-span-2">Nearby landmark (optional)<input value={f.landmark} onChange={set('landmark')} className={inp+' mt-1'} placeholder="e.g. Law Garden"/></label>
<label className="text-xs text-slate-500">Pincode (optional)<input value={f.pin} onChange={set('pin')} inputMode="numeric" maxLength={6} className={inp+' mt-1'} placeholder="380006"/></label>
<label className="text-xs text-slate-500 sm:col-span-2 lg:col-span-5">Or type the full address in one line<input value={f.full} onChange={set('full')} className={inp+' mt-1'} placeholder="e.g. B-12, Shyamal Society, Sector 21, Gandhinagar, Gujarat 382021"/></label></div>
<p className="text-xs text-slate-500">Searching for: {f.full.trim()||[f.building,f.area,f.sector,f.city,f.state,f.pin].map(x=>x.trim()).filter(Boolean).join(', ')||'—'}</p>
<div className="flex gap-2"><button className="btn-primary flex items-center justify-center gap-2 flex-1 sm:flex-none"><Search size={18}/>Search</button><button type="button" onClick={here} className="btn-ghost flex-1 sm:flex-none">📍 My location</button></div></form>
{note&&<p className="text-xs text-slate-500 mt-2">{note}</p>}
<div className="flex gap-2 my-3 overflow-x-auto pb-1 md:flex-wrap">{LAYERS.map(([k,n])=><button key={k} onClick={()=>setLayer(k)} className={`shrink-0 px-3 py-1.5 rounded-md text-sm ${layer===k?'bg-cyan-400 text-navy-950':'glass'}`}>{n}</button>)}</div>
{layer==='reports'&&<div className="flex gap-2 items-center mb-3 text-xs overflow-x-auto pb-1 md:flex-wrap"><button onClick={()=>setCat('All')} className={`shrink-0 px-2 py-1 rounded-full border ${cat==='All'?'border-teal-600 bg-teal-50 text-teal-800':'border-slate-300'}`}>All types</button>{Object.entries(CATCOL).map(([k,v])=><button key={k} onClick={()=>setCat(k)} className={`shrink-0 px-2 py-1 rounded-full border flex items-center gap-1 ${cat===k?'border-teal-600 bg-teal-50 text-teal-800':'border-slate-300'}`}><span style={{background:v}} className="inline-block w-2 h-2 rounded-full"/>{k}</button>)}<label className="shrink-0 ml-2 flex items-center gap-1"><input type="checkbox" checked={showRes} onChange={e=>setShowRes(e.target.checked)}/>Show resolved</label></div>}
<p className="text-sm text-slate-400 mb-2">{busy&&<Loader2 className="inline animate-spin mr-1" size={14}/>}Source: {info[2]} · {view.length} points{layer!=='reports'&&<> · within ~3 km of {c.name.split(',')[0]}</>}{layer==='reports'&&<> · dashed circles mark roads, drains and leaks to avoid</>}</p>
{err&&<p className="text-red-400 text-sm mb-2">{err}</p>}
<div className="relative rounded-lg overflow-hidden border border-slate-200" style={{height:'70vh',minHeight:380}}>
<MapContainer center={[c.lat,c.lon]} zoom={c.zoom||13} zoomControl={false} style={{height:'100%'}}><TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><Fly c={c}/><MapNav/>
{layer.endsWith('heat')&&pts.length>0&&<Heat points={pts.map(p=>[p.lat,p.lon,layer==='airheat'?Math.min(1,(p.aqi||0)/200):0.7])}/>}
{layer==='reports'&&view.map(p=><Fragment key={p.id}>{AVOID.includes(p.category)&&<Circle center={[p.lat,p.lng]} radius={80} pathOptions={{color:CATCOL[p.category],weight:1,dashArray:'4',fillOpacity:.12}}/>}
<CircleMarker center={[p.lat,p.lng]} radius={p.severity===3?10:7} pathOptions={{color:CATCOL[p.category]||'#64748b',fillOpacity:.85}}><Popup>{p.img&&<img src={p.img} style={{width:170,borderRadius:6,marginBottom:4}}/>}<br/><b>{p.category}</b><br/>{p.desc}<br/>Status: {p.status}{p.severity?<><br/>Severity: {SEV[p.severity]}</>:null}{p.department?<><br/>Handled by: {p.department}</>:null}<br/><small>{p.date?new Date(p.date).toLocaleDateString():''}</small></Popup></CircleMarker></Fragment>)}
{layer==='stations'&&pts.map(p=>{const[b,col]=pmBand(p.pm25);return<CircleMarker key={p.id} center={[p.lat,p.lon]} radius={14} pathOptions={{color:col,fillOpacity:.6}}><Popup><b>{p.name}</b><br/>PM2.5 {p.pm25} µg/m³ · {b}<br/><small>{p.provider||'OpenAQ'} · {p.time?new Date(p.time).toLocaleString():''}</small></Popup></CircleMarker>})}
{!layer.endsWith('heat')&&layer!=='reports'&&layer!=='stations'&&pts.map((p,i)=>layer==='air'?<CircleMarker key={i} center={[p.lat,p.lon]} radius={22} pathOptions={{color:aqiColor(p.aqi),fillOpacity:.45}}><Popup>US AQI <b>{p.aqi}</b><br/>PM2.5 {p.pm25} µg/m³<br/><small>Modelled data, not a ground sensor</small></Popup></CircleMarker>
:<CircleMarker key={p.id||i} center={[p.lat,p.lon]} radius={6} pathOptions={{color:COL[layer],fillOpacity:.8}}><Popup><b>{p.tags?.name||p.tags?.amenity||p.tags?.leisure||p.tags?.natural||p.tags?.highway}</b><br/><small>OSM {p.id}</small></Popup></CircleMarker>)}
</MapContainer></div></div>)}