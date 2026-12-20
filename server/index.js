import express from 'express';import cors from 'cors';import 'dotenv/config'
const app=express();app.use(cors());app.use(express.json({limit:'8mb'}))
const KEY=process.env.GEMINI_API_KEY,MODEL=process.env.GEMINI_MODEL||'gemini-2.0-flash'
const UA={'User-Agent':'PathVision-hackathon/1.0'}
async function gemini(parts){
 const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':KEY},
 body:JSON.stringify({contents:[{parts}],generationConfig:{responseMimeType:'application/json'}})})
 if(!r.ok)throw new Error('Gemini error '+r.status+' '+(await r.text()).slice(0,200))
 const j=await r.json();return JSON.parse(j.candidates[0].content.parts[0].text)}
async function overpassCount(lat,lon){
 const q=`[out:json][timeout:25];(nwr["leisure"~"park|garden"](around:3000,${lat},${lon}););out count;(nwr["amenity"~"waste_basket|waste_disposal|recycling"](around:3000,${lat},${lon}););out count;(nwr["natural"="water"](around:3000,${lat},${lon}););out count;`
 try{const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded',...UA}});const j=await r.json()
 const c=j.elements.filter(e=>e.type==='count').map(e=>+e.tags.total);return{parks:c[0],wasteBinsOrPoints:c[1],waterBodies:c[2]}}catch{return null}}
app.get('/api/status',(q,s)=>s.json({aiConfigured:!!KEY,model:KEY?MODEL:null}))
app.post('/api/analyze',async(req,res)=>{try{
 const place=String(req.body.place||'').trim();if(place.length<2)return res.status(400).json({error:'Enter a location'})
 const g=await(await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q='+encodeURIComponent(place),{headers:UA})).json()
 if(!g.length)return res.status(404).json({error:'Location not found'})
 const {lat,lon,display_name}=g[0]
 const [aq,w,osm]=await Promise.all([
  fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone`).then(r=>r.json()),
  fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation`).then(r=>r.json()),
  overpassCount(lat,lon)])
 const data={place:display_name,lat:+lat,lon:+lon,aqi:aq.current?.us_aqi,pm25:aq.current?.pm2_5,pm10:aq.current?.pm10,no2:aq.current?.nitrogen_dioxide,temp:w.current?.temperature_2m,humidity:w.current?.relative_humidity_2m,osm_within_3km:osm}
 if(KEY){const prompt=`You are an urban sustainability analyst. Using ONLY this measured data plus general urban-planning knowledge for the region, return JSON with keys: environmentalConditions(string), majorChallenges(string[]), possibleCauses(string[]), risks(string[]), recommendations(string[]), greenCoverSuggestions(string[]), wasteManagement(string[]), sustainableDevelopment(string[]), caveats(string[]). Do not invent statistics. Data: ${JSON.stringify(data)}`
  return res.json({mode:'ai',model:MODEL,data,analysis:await gemini([{text:prompt}])})}
 const a=data.aqi,cat=a==null?'unavailable':a<=50?'good':a<=100?'moderate':a<=150?'unhealthy for sensitive groups':'unhealthy'
 res.json({mode:'demo',data,analysis:{environmentalConditions:`Air quality is ${cat} (US AQI ${a??'n/a'}), PM2.5 ${data.pm25??'n/a'} µg/m³, temperature ${data.temp??'n/a'}°C.`,
 majorChallenges:[(osm&&osm.parks<10)?`Only ${osm.parks} mapped parks/gardens within 3 km in OpenStreetMap (may reflect incomplete mapping).`:'Green space coverage looks reasonable in OSM data.',(osm&&osm.wasteBinsOrPoints<10)?`Few mapped waste points (${osm.wasteBinsOrPoints}) within 3 km.`:'Waste points are mapped in the area.'],
 possibleCauses:['(Demo mode) Add GEMINI_API_KEY for AI-generated causal analysis.'],risks:a>100?['Respiratory risk for children, elderly and asthma patients.']:['No acute air-quality risk at this reading.'],
 recommendations:['Add more street trees and pocket parks.','Improve source segregation of waste.','Report local issues on PathVision.'],greenCoverSuggestions:['Native-species plantation along roads.'],wasteManagement:['Door-to-door segregation, composting wet waste.'],sustainableDevelopment:['Promote public transport and walking infrastructure.'],caveats:['DEMO MODE: rule-based text from real measured values; not an AI prediction.']}})
}catch(e){res.status(500).json({error:e.message})}})
app.post('/api/vision',async(req,res)=>{try{
 const {image}=req.body;if(!image)return res.status(400).json({error:'No image'})
 if(!KEY)return res.json({mode:'demo',result:{category:'Garbage accumulation',confidence:null,description:'SAMPLE ONLY – no AI model connected. This is not an analysis of your photo.',nextSteps:['Add GEMINI_API_KEY to enable real image analysis.']}})
 const m=image.match(/^data:(image\/\w+);base64,(.+)$/);if(!m)return res.status(400).json({error:'Bad image'})
 const r=await gemini([{text:'Classify this urban-civic-problem photo. Return JSON: category (one of: Garbage accumulation, Road damage, Waterlogging, Environmental pollution, Infrastructure damage, None/unclear), confidence (0-1, honest estimate), description (1-2 sentences of what is visible), nextSteps (string[] practical actions for a citizen).'},{inline_data:{mime_type:m[1],data:m[2]}}])
res.json({mode:'ai',model:MODEL,result:r})}catch(e){res.status(500).json({error:e.message})}})

import path from 'path'
import { fileURLToPath } from 'url'
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dist = path.join(__dirname, '..', 'dist')
app.use(express.static(dist))
app.use((req, res) => res.sendFile(path.join(dist, 'index.html')))

const PORT=process.env.PORT||8787
app.listen(PORT,'0.0.0.0',()=>console.log('PathVision API on :'+PORT+' | AI '+(KEY?'ON':'OFF (demo mode)')))
