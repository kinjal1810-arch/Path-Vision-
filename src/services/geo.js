const NOM='https://nominatim.openstreetmap.org/search'
async function nom(params){const r=await fetch(NOM+'?'+new URLSearchParams({format:'jsonv2',addressdetails:'1',...params}));if(!r.ok)throw new Error('Search failed, try again in a moment');return(await r.json()).map(x=>({lat:+x.lat,lon:+x.lon,name:x.display_name}))}
export async function searchPlaces(q,limit=6){q=q.trim();if(!q)return[];if(/^\d{6}$/.test(q))return nom({postalcode:q,country:'India',limit});const inIndia=await nom({q,countrycodes:'in',limit});return inIndia.length?inIndia:nom({q,limit})}
export async function geocode(q){const r=await searchPlaces(q,1);if(!r.length)throw new Error('Place not found. Try a landmark, area name or 6-digit pincode');return r[0]}
const FILTERS={green:a=>`nwr["leisure"~"park|garden"]${a}`,waste:a=>`nwr["amenity"~"waste_basket|waste_disposal|recycling"]${a}`,water:a=>`nwr["natural"="water"]${a};nwr["amenity"="drinking_water"]${a}`,traffic:a=>`node["highway"="traffic_signals"]${a}`,infra:a=>`nwr["amenity"~"hospital|school|police|fire_station"]${a}`}
export async function overpass(layer,lat,lon,radius=3000){const a=`(around:${radius},${lat},${lon})`
const q=`[out:json][timeout:25];(${FILTERS[layer](a)};);out center 150;`
const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(q)});if(!r.ok)throw new Error('Overpass busy, retry');const j=await r.json()
return j.elements.map(e=>({id:e.id,lat:e.lat??e.center?.lat,lon:e.lon??e.center?.lon,tags:e.tags||{}})).filter(e=>e.lat)}
export async function airGrid(lat,lon,n=1,d=.06){const pts=[];for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)pts.push([lat+i*d,lon+j*d])
const r=await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${pts.map(p=>p[0].toFixed(3))}&longitude=${pts.map(p=>p[1].toFixed(3))}&current=us_aqi,pm2_5`);if(!r.ok)throw new Error('Air API failed');let j=await r.json();if(!Array.isArray(j))j=[j]
return j.map((x,i)=>({lat:pts[i][0],lon:pts[i][1],aqi:x.current.us_aqi,pm25:x.current.pm2_5}))}
export const aqiColor=a=>a<=50?'#10e0a0':a<=100?'#facc15':a<=150?'#fb923c':a<=200?'#ef4444':'#a855f7'
export const STATES=['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry']
export async function findAddress(f){const t=k=>(f[k]||'').trim(),full=t('full'),state=t('state'),city=t('city'),sector=t('sector'),area=t('area'),building=t('building'),landmark=t('landmark'),pin=t('pin')
 const tries=[[[full],'the typed address',18],[[building,area,sector,city,state],'the exact address',18],[[building,area,sector,pin],'the exact address',18],[[area,sector,city,state],'the area',17],[[landmark,city,state],'the landmark',17],[[sector,city,state],'the sector',16],[/^\d{6}$/.test(pin)?[pin]:[],'the pincode area',15],[[city,state],'the city',13],[[state],'the state',7]]
 const seen=new Set();let first=true
 for(const[parts,level,zoom]of tries){const p=parts.filter(Boolean);if(!p.length)continue
  const q=p.join(', ');if(seen.has(q))continue;seen.add(q)
  if(!first)await new Promise(r=>setTimeout(r,1100));first=false
  const r=await searchPlaces(q,1);if(r.length)return{...r[0],level,zoom}}
 throw new Error('Place not found. Check the spelling or try the city and state only')}
 export async function stations(lat,lon){const r=await fetch(`/api/stations?lat=${lat}&lon=${lon}`);const j=await r.json();if(!r.ok)throw new Error(j.error||'Stations unavailable');return j}
export const pmBand=v=>v<=30?['Good','#10b981']:v<=60?['Satisfactory','#84cc16']:v<=90?['Moderate','#facc15']:v<=120?['Poor','#fb923c']:v<=250?['Very poor','#ef4444']:['Severe','#7f1d1d']