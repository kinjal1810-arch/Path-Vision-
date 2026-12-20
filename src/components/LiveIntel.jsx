import {useEffect,useState} from 'react';import {motion} from 'framer-motion'
import {fetchLive,fetchOsm,fetchUrban,CITY} from '../services/liveData'
function Stat({label,value,unit,src,note}){return(<motion.div whileHover={{y:-4}} className="glass p-5 rounded-lg"><div className="flex justify-between items-start gap-2"><span className="text-sm text-slate-400">{label}</span><span className="text-[10px] px-2 py-0.5 rounded-sm bg-emerald-400/15 text-emerald-300 whitespace-nowrap">LIVE · {src}</span></div>
<div className="mt-3 font-display text-4xl glow-text">{value}<span className="text-base text-slate-400 ml-1">{unit}</span></div><p className="mt-2 text-xs text-slate-500">{note}</p></motion.div>)}
export default function LiveIntel(){const[d,setD]=useState(null);const[o,setO]=useState(null);const[u,setU]=useState(null);const[err,setErr]=useState([])
useEffect(()=>{const bad=k=>setErr(e=>[...e,k]);fetchLive().then(setD).catch(()=>bad('weather/air'));fetchOsm().then(setO).catch(()=>bad('OpenStreetMap'));fetchUrban().then(setU).catch(()=>bad('World Bank'))},[])
const v=(x,k)=>x?x[k]:'…'
return(<section className="max-w-7xl mx-auto px-6 py-20"><h2 className="font-display text-3xl md:text-4xl">Live City Intelligence <span className="text-slate-500 text-xl">· {CITY.name}</span></h2>
{err.length>0&&<p className="mt-4 text-amber-300 text-sm">Could not load: {err.join(', ')}. The free services may be busy; refresh in a moment.</p>}
<div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
<Stat src="Open-Meteo" label="Air Quality (US AQI)" value={v(d,'aqi')} note={d?`PM2.5 ${d.pm25} µg/m³ · PM10 ${d.pm10} µg/m³ (modelled)`:'Loading'}/>
<Stat src="Open-Meteo" label="Temperature" value={v(d,'temp')} unit="°C" note={d?`Humidity ${d.humidity}% · Rain ${d.rain} mm`:'Loading'}/>
<Stat src="OpenStreetMap" label="Green spaces mapped" value={v(o,'parks')} unit="parks/gardens" note="Within 3 km of city centre. Reflects OSM mapping, not total green cover."/>
<Stat src="OpenStreetMap" label="Water resources mapped" value={v(o,'water')} unit="features" note="Water bodies and drinking-water points within 3 km. Not a supply measure."/>
<Stat src="OpenStreetMap" label="Waste points mapped" value={v(o,'waste')} unit="bins/sites" note="Bins, recycling and disposal points within 3 km. Not collection performance."/>
<Stat src="World Bank" label="India urban population" value={v(u,'value')} unit="%" note={u?`Share of population in cities, ${u.year} (country level)`:'Loading'}/></div></section>)}
