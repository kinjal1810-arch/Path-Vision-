import {useEffect,useRef,useState} from 'react';import {fetchLive} from '../services/liveData';import {Link} from 'react-router-dom';import {motion} from 'framer-motion'
function CityCanvas(){const r=useRef(null);useEffect(()=>{const c=r.current,x=c.getContext('2d');let raf,t=0
const resize=()=>{c.width=c.offsetWidth;c.height=c.offsetHeight};resize();addEventListener('resize',resize)
const b=Array.from({length:34},(_,i)=>({x:i/34,h:.15+Math.random()*.5,p:Math.random()*6}))
const nodes=Array.from({length:40},()=>({x:Math.random(),y:Math.random()*.7,v:.0002+Math.random()*.0004}))
const draw=()=>{t+=.01;x.clearRect(0,0,c.width,c.height)
b.forEach(o=>{const w=c.width/34,h=o.h*c.height,px=o.x*c.width,py=c.height-h
const g=x.createLinearGradient(0,py,0,c.height);g.addColorStop(0,'rgba(34,211,238,.28)');g.addColorStop(1,'rgba(16,224,160,.02)')
x.fillStyle=g;x.fillRect(px,py,w-4,h);x.fillStyle=`rgba(16,224,160,${.4+.4*Math.sin(t+o.p)})`;x.fillRect(px,py,w-4,2)})
nodes.forEach(n=>{n.x=(n.x+n.v)%1;x.beginPath();x.arc(n.x*c.width,n.y*c.height,2,0,7);x.fillStyle='rgba(34,211,238,.8)';x.fill()})
raf=requestAnimationFrame(draw)};draw();return()=>{cancelAnimationFrame(raf);removeEventListener('resize',resize)}},[])
return <canvas ref={r} className="absolute inset-0 w-full h-full opacity-70"/>}
export default function Hero(){const[d,setD]=useState(null);useEffect(()=>{fetchLive(JSON.parse(localStorage.getItem('pv_city')||'null')||undefined).then(setD).catch(()=>{})},[]);return(<section className="relative min-h-screen flex items-center overflow-hidden"><CityCanvas/>
<div className="absolute inset-0 bg-gradient-to-b from-transparent via-navy-950/40 to-navy-950"/>
<div className="relative max-w-7xl mx-auto px-6 pt-24">
<motion.h1 initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:.8}} className="font-display font-bold text-5xl md:text-7xl leading-tight max-w-4xl">See Beyond the Streets. <span className="glow-text">Shape Tomorrow.</span></motion.h1>
<motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.4}} className="mt-6 max-w-2xl text-lg text-slate-300">An intelligent platform that transforms real-world urban data into meaningful insights and community-driven action.</motion.p>
<div className="mt-10 flex flex-wrap gap-4"><Link to="/explorer" className="btn-primary">Explore Your City</Link><Link to="/dashboard" className="btn-ghost">Discover Urban Insights</Link></div></div>
<div className="hidden lg:block absolute right-10 top-1/3 space-y-4">{d&&[['AQI',d.aqi],['Temp',d.temp+'°C'],['PM2.5',d.pm25]].map(([t,v],i)=><motion.div key={t} animate={{y:[0,-10,0]}} transition={{repeat:Infinity,duration:4+i,ease:'easeInOut'}} className="glass px-4 py-3 rounded-lg shadow-[0_0_30px_rgba(34,211,238,.2)]"><small className="text-slate-400">{t} · {d.city} · live</small><div className="font-display text-2xl glow-text">{v}</div></motion.div>)}</div></section>)}