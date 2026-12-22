import {useEffect,useState} from 'react';import {motion} from 'framer-motion'
import {fetchLive,CITY} from '../services/liveData'
const Tag=({live})=><span className={`text-[10px] px-2 py-0.5 rounded-sm ${live?'bg-emerald-400/15 text-emerald-300':'bg-amber-400/15 text-amber-300'}`}>{live?'LIVE · Open-Meteo':'SIMULATED DEMO'}</span>
function Stat({label,value,unit,live,note}){return(<motion.div whileHover={{y:-4}} className="glass p-5 rounded-lg"><div className="flex justify-between items-start"><span className="text-sm text-slate-400">{label}</span><Tag live={live}/></div>
<div className="mt-3 font-display text-4xl glow-text">{value}<span className="text-base text-slate-400 ml-1">{unit}</span></div><p className="mt-2 text-xs text-slate-500">{note}</p></motion.div>)}
export default function LiveIntel(){
const[city,setCity]=useState(()=>JSON.parse(localStorage.getItem('pv_city')||'null')||CITY)
const[q,setQ]=useState('');const[d,setD]=useState(null);const[err,setErr]=useState(null);const[busy,setBusy]=useState(false)
useEffect(()=>{setD(null);setErr(null);fetchLive(city).then(setD).catch(e=>setErr(e.message))},[city])
async function find(e){e.preventDefault();if(!q.trim())return;setBusy(true);setErr(null)
try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(q));const j=await r.json();if(!j.length)throw new Error('City not found. Try adding the state or country.')
const c={name:j[0].display_name.split(',')[0],lat:+j[0].lat,lon:+j[0].lon};localStorage.setItem('pv_city',JSON.stringify(c));setCity(c);setQ('')}catch(x){setErr(x.message)}setBusy(false)}
const v=k=>d?d[k]:'…'
return(<section className="max-w-7xl mx-auto px-6 py-20"><h2 className="font-display text-3xl md:text-4xl">Live City Intelligence <span className="text-slate-500 text-xl">· {city.name}</span></h2>
<form onSubmit={find} className="flex gap-2 mt-4 max-w-md"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Enter any city…" className="flex-1 glass rounded-md px-4 py-2 bg-transparent outline-none"/><button disabled={busy} className="btn-primary !py-2">{busy?'Searching…':'Check'}</button></form>
{err&&<p className="mt-4 text-red-400">Could not load live data ({err}).</p>}
<div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
<Stat live label="Air Quality (US AQI)" value={v('aqi')} note={d?`PM2.5 ${d.pm25} µg/m³ · PM10 ${d.pm10} µg/m³`:'Loading'}/>
<Stat live label="Temperature" value={v('temp')} unit="°C" note={d?`Humidity ${d.humidity}% · Rain ${d.rain} mm`:'Loading'}/>
<Stat label="Green Cover" value="—" note="Open City Explorer → Green Cover for mapped parks"/>
<Stat label="Water Availability" value="—" note="No free live feed; see Explorer → Water Resources"/>
<Stat label="Waste Management" value="—" note="Derived from citizen reports and OSM waste points"/>
<Stat label="Urban Development" value="—" note="World Bank urban population data (planned)"/></div></section>)}