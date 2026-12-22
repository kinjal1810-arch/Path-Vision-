import {useEffect,useState} from 'react'
import {MapContainer,TileLayer,CircleMarker,Popup,useMap,useMapEvents,ScaleControl} from 'react-leaflet'
import {Search,Loader2,LocateFixed,RefreshCw} from 'lucide-react'
import L from '../services/leafletGlobal';import 'leaflet.heat'
import {overpass,airGrid,aqiColor} from '../services/geo'
import {listReports} from '../services/db'
const LAYERS=[['air','Air Quality','Open-Meteo (modelled)'],['green','Green Cover','OpenStreetMap parks'],['waste','Waste Points','OSM mapped bins/disposal sites'],['water','Water Resources','OpenStreetMap'],['traffic','Traffic Signals','OSM signals (proxy, not live traffic)'],['infra','Public Infrastructure','OpenStreetMap'],['reports','Citizen Reports','Citizen reports'],['airheat','Pollution Heatmap','Open-Meteo (modelled, 7x7 grid)'],['heat','Report Heatmap','Citizen reports density']]
const COL={green:'#10e0a0',waste:'#fb923c',water:'#22d3ee',traffic:'#f472b6',infra:'#a78bfa',reports:'#facc15'}
const TILES={street:['https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png','&copy; OpenStreetMap contributors'],sat:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}','Imagery &copy; Esri, Maxar, Earthstar Geographics']}
function Heat({points}){const m=useMap();useEffect(()=>{const h=L.heatLayer(points,{radius:38,blur:28,maxZoom:15,gradient:{.3:'#22d3ee',.6:'#10e0a0',1:'#ef4444'}}).addTo(m);return()=>{m.removeLayer(h)}},[points]);return null}
function Fly({c}){const m=useMap();useEffect(()=>{if(c.noFly)return;if(c.bbox)m.fitBounds(c.bbox,{maxZoom:15});else m.flyTo([c.lat,c.lon],14)},[c]);return null}
function Track({onMove}){useMapEvents({moveend:e=>{const p=e.target.getCenter();onMove({lat:p.lat,lon:p.lng})}});return null}
function Click({onPick}){useMapEvents({click:e=>onPick({lat:e.latlng.lat,lon:e.latlng.lng})});return null}
function useInspect(pin,tick){const[d,setD]=useState(null);const[e,setE]=useState('')
useEffect(()=>{let ok=true;setE('');(async()=>{try{const[a,w,g]=await Promise.all([
fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${pin.lat}&longitude=${pin.lon}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&timezone=auto`).then(r=>r.json()),
fetch(`https://api.open-meteo.com/v1/forecast?latitude=${pin.lat}&longitude=${pin.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`).then(r=>r.json()),
fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pin.lat}&lon=${pin.lon}`).then(r=>r.json()).catch(()=>({}))])
if(ok)setD({address:g.display_name||'Address not available for this point',time:a.current.time.replace('T',' '),aqi:a.current.us_aqi,pm25:a.current.pm2_5,pm10:a.current.pm10,no2:a.current.nitrogen_dioxide,o3:a.current.ozone,temp:w.current.temperature_2m,hum:w.current.relative_humidity_2m,wind:w.current.wind_speed_10m})}catch{if(ok)setE('Could not load live data. Try again.')}})();return()=>{ok=false}},[pin,tick]);return[d,e]}
export default function Explorer(){
const saved=JSON.parse(localStorage.getItem('pv_city')||'null')
const[q,setQ]=useState(saved?.name||'Ahmedabad, Gujarat');const[typing,setTyping]=useState(false);const[sug,setSug]=useState([])
const[c,setC]=useState(saved||{lat:23.0225,lon:72.5714,name:'Ahmedabad'});const[view,setView]=useState(null)
const[layer,setLayer]=useState('air');const[radius,setRadius]=useState(3000);const[pin,setPin]=useState(saved?{lat:saved.lat,lon:saved.lon}:{lat:23.0225,lon:72.5714});const[tick,setTick]=useState(0);const[live,liveErr]=useInspect(pin,tick);useEffect(()=>{const t=setInterval(()=>setTick(x=>x+1),300000);return()=>clearInterval(t)},[]);const[base,setBase]=useState('street');const[pts,setPts]=useState([]);const[busy,setBusy]=useState(false);const[err,setErr]=useState('')
useEffect(()=>{if(!typing||q.trim().length<3){setSug([]);return}const t=setTimeout(async()=>{try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&q='+encodeURIComponent(q));setSug(await r.json())}catch{}},500);return()=>clearTimeout(t)},[q,typing])
function pick(s){const b=s.boundingbox;localStorage.setItem('pv_city',JSON.stringify({name:s.display_name.split(',')[0],lat:+s.lat,lon:+s.lon}));setC({lat:+s.lat,lon:+s.lon,name:s.display_name,bbox:[[+b[0],+b[2]],[+b[1],+b[3]]]});setQ(s.display_name);setSug([]);setTyping(false);setErr('');setPin({lat:+s.lat,lon:+s.lon})}
async function search(e){e.preventDefault();setErr('');setTyping(false);if(sug[0])return pick(sug[0]);setBusy(true);try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(q));const j=await r.json();if(!j.length)throw new Error('Place not found. Try adding the city or state.');pick(j[0])}catch(x){setErr(x.message)}setBusy(false)}
function locate(){if(!navigator.geolocation)return setErr('Location not supported by this browser');navigator.geolocation.getCurrentPosition(p=>{setC({lat:p.coords.latitude,lon:p.coords.longitude,name:'My location'});setPin({lat:p.coords.latitude,lon:p.coords.longitude})},()=>setErr('Location permission was denied'))}
function here(){if(view){setC({lat:view.lat,lon:view.lon,name:'Current map view',noFly:true})}}
useEffect(()=>{let ok=true;(async()=>{setBusy(true);setErr('');try{
 let r=[];if(layer==='air')r=await airGrid(c.lat,c.lon);else if(layer==='airheat')r=await airGrid(c.lat,c.lon,3,.03);else if(layer==='heat'||layer==='reports')r=(await listReports()).map(x=>({...x,lon:x.lng}));else r=await overpass(layer,c.lat,c.lon,radius)
 if(ok)setPts(r)}catch(x){if(ok){setErr(x.message);setPts([])}}if(ok)setBusy(false)})();return()=>{ok=false}},[layer,c,radius])
const info=LAYERS.find(l=>l[0]===layer);const isHeat=layer.endsWith('heat')
return(<div className="pt-20 max-w-7xl mx-auto px-4 pb-10"><h1 className="font-display text-3xl mb-4">City Explorer</h1>
<form onSubmit={search} className="relative flex gap-2 mb-3"><div className="flex-1 relative"><input value={q} onChange={e=>{setQ(e.target.value);setTyping(true)}} className="w-full glass rounded-md px-4 py-3 bg-transparent outline-none" placeholder="Search a city, locality or landmark"/>
{sug.length>0&&<ul className="absolute z-[1000] left-0 right-0 mt-1 rounded-md bg-navy-900 border border-white/10 overflow-hidden">{sug.map(s=><li key={s.place_id}><button type="button" onClick={()=>pick(s)} className="w-full text-left px-4 py-2 text-sm hover:bg-white/10">{s.display_name}</button></li>)}</ul>}</div>
<button className="btn-primary flex items-center gap-2"><Search size={18}/>Search</button><button type="button" onClick={locate} title="Use my location" className="btn-ghost !px-3"><LocateFixed size={18}/></button></form>
<div className="flex flex-wrap gap-2 mb-3">{LAYERS.map(([k,n])=><button key={k} onClick={()=>setLayer(k)} className={`px-3 py-1.5 rounded-md text-sm ${layer===k?'bg-cyan-400 text-navy-950':'glass'}`}>{n}</button>)}</div>
<div className="flex flex-wrap items-center gap-3 mb-2 text-sm text-slate-400"><span>{busy&&<Loader2 className="inline animate-spin mr-1" size={14}/>}Source: {info[2]} · {pts.length} points · around {c.name.split(',')[0]} ({radius>=1000?radius/1000+' km':radius+' m'} radius)</span>
{[[500,'500 m'],[1000,'1 km'],[3000,'3 km']].map(([v,n])=><button key={v} onClick={()=>setRadius(v)} className={`px-3 py-1 rounded-md ${radius===v?'bg-emerald-400 text-navy-950':'glass'}`}>{n}</button>)}<button onClick={()=>setBase(base==='street'?'sat':'street')} className="glass px-3 py-1 rounded-md">{base==='street'?'Satellite view':'Street view'}</button>
<button onClick={here} className="glass px-3 py-1 rounded-md flex items-center gap-1"><RefreshCw size={14}/>Load data for this map view</button></div>
{err&&<p className="text-red-400 text-sm mb-2">{err}</p>}
<div className="rounded-lg overflow-hidden border border-white/10" style={{height:'75vh'}}>
<MapContainer center={[c.lat,c.lon]} zoom={13} minZoom={3} maxZoom={19} scrollWheelZoom doubleClickZoom zoomControl style={{height:'100%'}}>
<TileLayer key={base} attribution={TILES[base][1]} url={TILES[base][0]}/><ScaleControl position="bottomleft"/><Fly c={c}/><Track onMove={setView}/><Click onPick={setPin}/><CircleMarker center={[pin.lat,pin.lon]} radius={12} interactive={false} pathOptions={{color:'#22d3ee',weight:3,fillOpacity:.1}}/>
{isHeat&&pts.length>0&&<Heat points={pts.map(p=>[p.lat,p.lon,layer==='airheat'?Math.min(1,(p.aqi||0)/200):0.7])}/>}
{!isHeat&&pts.map((p,i)=>layer==='air'?<CircleMarker key={i} center={[p.lat,p.lon]} radius={24} bubblingMouseEvents={false} pathOptions={{color:aqiColor(p.aqi),weight:2,fillOpacity:.5}}><Popup>US AQI <b>{p.aqi}</b><br/>PM2.5 {p.pm25} µg/m³<br/><small>Modelled data, not a ground sensor</small></Popup></CircleMarker>
:<CircleMarker key={p.id||i} center={[p.lat,p.lon]} radius={8} bubblingMouseEvents={false} pathOptions={{color:'#ffffff',weight:2,fillColor:COL[layer],fillOpacity:.85}}><Popup>{layer==='reports'?<><b>{p.category}</b><br/>{p.desc}<br/>Status: {p.status}</>:<><b>{p.tags?.name||p.tags?.amenity||p.tags?.leisure||p.tags?.natural||p.tags?.highway}</b><br/><small>OSM {p.id}</small></>}</Popup></CircleMarker>)}
</MapContainer></div>
<div className="glass p-5 rounded-lg mt-4"><h2 className="font-display text-xl">Selected location · live</h2>
{liveErr&&<p className="text-red-400 text-sm">{liveErr}</p>}{!live&&!liveErr&&<p className="text-slate-400 text-sm">Loading…</p>}
{live&&<><p className="text-sm text-slate-300 mt-1">{live.address}</p><p className="text-xs text-slate-500">{pin.lat.toFixed(5)}, {pin.lon.toFixed(5)} · model time {live.time} (local) · refreshes every 5 min</p>
<div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">{[['US AQI',live.aqi],['PM2.5 µg/m³',live.pm25],['PM10 µg/m³',live.pm10],['NO₂ µg/m³',live.no2],['Ozone µg/m³',live.o3],['Temperature °C',live.temp],['Humidity %',live.hum],['Wind km/h',live.wind]].map(([k,v])=><div key={k} className="bg-white/5 p-3 rounded-md"><div className="text-xs text-slate-400">{k}</div><div className="font-display text-2xl glow-text">{v??'—'}</div></div>)}</div>
<p className="text-xs text-amber-300 mt-3">Air values are model estimates on a grid several km wide, so nearby addresses show similar numbers. They are not readings from a sensor at this exact address.</p></>}</div>
<p className="text-xs text-slate-500 mt-2">Tip: click anywhere on the map to see live data for that exact point. Scroll or pinch to zoom, drag to move, double-click to zoom in. Move the map, then press "Load data for this map view" to fetch layers for the new spot.</p></div>)}