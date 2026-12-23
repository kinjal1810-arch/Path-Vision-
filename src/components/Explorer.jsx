import {useEffect,useState,Fragment} from 'react'
import {MapContainer,TileLayer,CircleMarker,Circle,Popup,useMap} from 'react-leaflet'
import {Search,Loader2} from 'lucide-react'
import L from '../services/leafletGlobal';import 'leaflet.heat'
import {geocode,overpass,airGrid,aqiColor} from '../services/geo'
import {listReports} from '../services/db'
const LAYERS=[['reports','Problems to avoid','Citizen reports (open issues)'],['air','Air Quality','Open-Meteo (modelled)'],['green','Green Cover','OpenStreetMap parks'],['waste','Waste Hotspots','OSM waste points (not hotspots – mapped bins)'],['water','Water Resources','OpenStreetMap'],['traffic','Traffic Signals','OSM signals (proxy, not live traffic)'],['infra','Public Infrastructure','OpenStreetMap'],['airheat','Pollution Heatmap','Open-Meteo (modelled, 7x7 grid)'],['heat','Report Heatmap','Citizen reports density']]
const COL={green:'#10b981',waste:'#fb923c',water:'#0ea5e9',traffic:'#f472b6',infra:'#8b5cf6'}
const CATCOL={'Damaged roads':'#dc2626','Water leakage':'#2563eb','Drainage issues':'#0891b2','Garbage dumping':'#ca8a04','Illegal waste disposal':'#ea580c','Streetlight problems':'#7c3aed','Pollution':'#475569','Other civic problems':'#64748b'}
const AVOID=['Damaged roads','Drainage issues','Water leakage']
const SEV={1:'Minor',2:'Medium',3:'Major'}
function Heat({points}){const m=useMap();useEffect(()=>{const h=L.heatLayer(points,{radius:38,blur:28,maxZoom:15,gradient:{.3:'#22d3ee',.6:'#10e0a0',1:'#ef4444'}}).addTo(m);return()=>{m.removeLayer(h)}},[points]);return null}
function Fly({c}){const m=useMap();useEffect(()=>{m.flyTo([c.lat,c.lon],13)},[c]);return null}
export default function Explorer(){
const[q,setQ]=useState('Ahmedabad, Gujarat');const[c,setC]=useState({lat:23.0225,lon:72.5714,name:'Ahmedabad'})
const[layer,setLayer]=useState('reports');const[pts,setPts]=useState([]);const[busy,setBusy]=useState(false);const[err,setErr]=useState('');const[cat,setCat]=useState('All');const[showRes,setShowRes]=useState(false)
async function search(e){e?.preventDefault();setErr('');setBusy(true);try{const g=await geocode(q);setC(g);localStorage.setItem('pv_city',JSON.stringify(g))}catch(x){setErr(x.message)}setBusy(false)}
useEffect(()=>{let ok=true;(async()=>{setBusy(true);setErr('');try{
 let r=[];if(layer==='air')r=await airGrid(c.lat,c.lon);else if(layer==='airheat')r=await airGrid(c.lat,c.lon,3,.03);else if(layer==='heat'||layer==='reports')r=(await listReports()).map(x=>({...x,lon:x.lng}));else r=await overpass(layer,c.lat,c.lon)
 if(ok)setPts(r)}catch(x){if(ok){setErr(x.message);setPts([])}}if(ok)setBusy(false)})();return()=>{ok=false}},[layer,c])
const info=LAYERS.find(l=>l[0]===layer)
const view=layer==='reports'?pts.filter(p=>(showRes||p.status!=='Resolved')&&(cat==='All'||p.category===cat)):pts
return(<div className="pt-20 max-w-7xl mx-auto px-4 pb-10"><h1 className="font-display text-3xl mb-4">City Explorer</h1>
<form onSubmit={search} className="flex gap-2 mb-3"><input value={q} onChange={e=>setQ(e.target.value)} className="flex-1 glass px-4 py-3 bg-transparent outline-none" placeholder="Search city, landmark, address or pincode"/><button className="btn-primary flex items-center gap-2"><Search size={18}/>Search</button></form>
<div className="flex flex-wrap gap-2 mb-3">{LAYERS.map(([k,n])=><button key={k} onClick={()=>setLayer(k)} className={`px-3 py-1.5 rounded-md text-sm ${layer===k?'bg-cyan-400 text-navy-950':'glass'}`}>{n}</button>)}</div>
{layer==='reports'&&<div className="flex flex-wrap gap-2 items-center mb-3 text-xs"><button onClick={()=>setCat('All')} className={`px-2 py-1 rounded-full border ${cat==='All'?'border-teal-600 bg-teal-50 text-teal-800':'border-slate-300'}`}>All types</button>{Object.entries(CATCOL).map(([k,v])=><button key={k} onClick={()=>setCat(k)} className={`px-2 py-1 rounded-full border flex items-center gap-1 ${cat===k?'border-teal-600 bg-teal-50 text-teal-800':'border-slate-300'}`}><span style={{background:v}} className="inline-block w-2 h-2 rounded-full"/>{k}</button>)}<label className="ml-2 flex items-center gap-1"><input type="checkbox" checked={showRes} onChange={e=>setShowRes(e.target.checked)}/>Show resolved</label></div>}
<p className="text-sm text-slate-400 mb-2">{busy&&<Loader2 className="inline animate-spin mr-1" size={14}/>}Source: {info[2]} · {view.length} points{layer!=='reports'&&<> · within ~3 km of {c.name.split(',')[0]}</>}{layer==='reports'&&<> · dashed circles mark roads, drains and leaks to avoid</>}</p>
{err&&<p className="text-red-400 text-sm mb-2">{err}</p>}
<div className="rounded-lg overflow-hidden border border-slate-200" style={{height:'65vh'}}>
<MapContainer center={[c.lat,c.lon]} zoom={13} style={{height:'100%'}}><TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/><Fly c={c}/>
{layer.endsWith('heat')&&pts.length>0&&<Heat points={pts.map(p=>[p.lat,p.lon,layer==='airheat'?Math.min(1,(p.aqi||0)/200):0.7])}/>}
{layer==='reports'&&view.map(p=><Fragment key={p.id}>{AVOID.includes(p.category)&&<Circle center={[p.lat,p.lng]} radius={80} pathOptions={{color:CATCOL[p.category],weight:1,dashArray:'4',fillOpacity:.12}}/>}
<CircleMarker center={[p.lat,p.lng]} radius={p.severity===3?10:7} pathOptions={{color:CATCOL[p.category]||'#64748b',fillOpacity:.85}}><Popup>{p.img&&<img src={p.img} style={{width:170,borderRadius:6,marginBottom:4}}/>}<br/><b>{p.category}</b><br/>{p.desc}<br/>Status: {p.status}{p.severity?<><br/>Severity: {SEV[p.severity]}</>:null}{p.department?<><br/>Handled by: {p.department}</>:null}<br/><small>{p.date?new Date(p.date).toLocaleDateString():''}</small></Popup></CircleMarker></Fragment>)}
{!layer.endsWith('heat')&&layer!=='reports'&&pts.map((p,i)=>layer==='air'?<CircleMarker key={i} center={[p.lat,p.lon]} radius={22} pathOptions={{color:aqiColor(p.aqi),fillOpacity:.45}}><Popup>US AQI <b>{p.aqi}</b><br/>PM2.5 {p.pm25} µg/m³<br/><small>Modelled data, not a ground sensor</small></Popup></CircleMarker>
:<CircleMarker key={p.id||i} center={[p.lat,p.lon]} radius={6} pathOptions={{color:COL[layer],fillOpacity:.8}}><Popup><b>{p.tags?.name||p.tags?.amenity||p.tags?.leisure||p.tags?.natural||p.tags?.highway}</b><br/><small>OSM {p.id}</small></Popup></CircleMarker>)}
</MapContainer></div></div>)}