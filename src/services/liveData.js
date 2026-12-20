const CITY={name:'Ahmedabad',lat:23.0225,lon:72.5714}
export async function fetchLive(city=CITY){
const [w,a]=await Promise.all([
fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,precipitation`).then(r=>{if(!r.ok)throw new Error('weather');return r.json()}),
fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&current=pm2_5,pm10,us_aqi`).then(r=>{if(!r.ok)throw new Error('air');return r.json()})])
return{city:city.name,temp:w.current.temperature_2m,humidity:w.current.relative_humidity_2m,rain:w.current.precipitation,aqi:a.current.us_aqi,pm25:a.current.pm2_5,pm10:a.current.pm10,time:w.current.time}}
export async function fetchOsm(city=CITY){
const a=`(around:3000,${city.lat},${city.lon})`
const q=`[out:json][timeout:25];(nwr["leisure"~"park|garden"]${a};);out count;(nwr["natural"="water"]${a};nwr["amenity"="drinking_water"]${a};);out count;(nwr["amenity"~"waste_basket|waste_disposal|recycling"]${a};);out count;`
const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(q)});if(!r.ok)throw new Error('osm');const j=await r.json()
const c=j.elements.filter(e=>e.type==='count').map(e=>+e.tags.total);return{parks:c[0],water:c[1],waste:c[2]}}
export async function fetchUrban(){const r=await fetch('https://api.worldbank.org/v2/country/IND/indicator/SP.URB.TOTL.IN.ZS?format=json&mrv=1');if(!r.ok)throw new Error('wb');const j=await r.json();const x=j[1][0];return{value:+x.value.toFixed(1),year:x.date}}
export {CITY}
