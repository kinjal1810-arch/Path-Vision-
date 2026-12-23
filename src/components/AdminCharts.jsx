import {PieChart,Pie,Cell,BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,LineChart,Line,CartesianGrid} from 'recharts'
import {STATUSES} from '../services/store'
const COL={'Submitted':'#64748b','Under Review':'#fbbf24','In Progress':'#38bdf8','Resolved':'#34d399'}
const tip={contentStyle:{background:'#ffffff',border:'1px solid #e2e8f0',borderRadius:8,color:'#0f172a'}}
const count=(arr,f)=>Object.entries(arr.reduce((a,r)=>{const k=f(r);a[k]=(a[k]||0)+1;return a},{})).map(([name,value])=>({name,value}))
const Card=({n,t,c})=><div className="glass p-4"><div className={`text-4xl font-display font-bold ${c}`}>{n}</div><small className="text-slate-400">{t}</small></div>
export default function AdminCharts({reports,groups}){
const by=s=>reports.filter(r=>r.status===s).length
const pie=STATUSES.map(s=>({name:s,value:by(s)}))
const cats=count(reports,r=>r.category)
const depts=count(reports,r=>r.department||'Unassigned')
const days=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);const k=d.toISOString().slice(0,10);return{day:k.slice(5),count:reports.filter(r=>String(r.created||'').slice(0,10)===k).length}})
return<div className="space-y-4 my-4">
<div className="grid grid-cols-2 md:grid-cols-5 gap-3"><Card n={reports.length} t="Total complaints" c="text-cyan-300"/><Card n={groups.length} t="Problem groups" c="text-violet-300"/><Card n={by('In Progress')} t="In progress" c="text-sky-300"/><Card n={by('Resolved')} t="Completed" c="text-emerald-300"/><Card n={reports.filter(r=>r.confirmation==='pending').length} t="Awaiting citizen" c="text-amber-300"/></div>
<div className="grid md:grid-cols-2 gap-4">
<div className="glass p-4"><h3 className="font-display mb-2">Complaints by status</h3><div style={{height:220}}><ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} label>{pie.map(p=><Cell key={p.name} fill={COL[p.name]}/>)}</Pie><Tooltip {...tip}/></PieChart></ResponsiveContainer></div><div className="flex flex-wrap gap-3 text-xs">{STATUSES.map(s=><span key={s}><span style={{background:COL[s]}} className="inline-block w-2 h-2 rounded-full mr-1"/>{s}</span>)}</div></div>
<div className="glass p-4"><h3 className="font-display mb-2">Last 14 days</h3><div style={{height:240}}><ResponsiveContainer><LineChart data={days}><CartesianGrid stroke="rgba(15,23,42,.08)"/><XAxis dataKey="day" stroke="#64748b" fontSize={11}/><YAxis allowDecimals={false} stroke="#64748b" fontSize={11}/><Tooltip {...tip}/><Line type="monotone" dataKey="count" stroke="#34d399" strokeWidth={2} dot={false}/></LineChart></ResponsiveContainer></div></div>
<div className="glass p-4"><h3 className="font-display mb-2">Complaint types</h3><div style={{height:260}}><ResponsiveContainer><BarChart data={cats} layout="vertical" margin={{left:20}}><XAxis type="number" allowDecimals={false} stroke="#64748b" fontSize={11}/><YAxis type="category" dataKey="name" width={130} stroke="#64748b" fontSize={11}/><Tooltip {...tip}/><Bar dataKey="value" fill="#38bdf8" radius={4}/></BarChart></ResponsiveContainer></div></div>
<div className="glass p-4"><h3 className="font-display mb-2">By department</h3><div style={{height:260}}><ResponsiveContainer><BarChart data={depts} layout="vertical" margin={{left:20}}><XAxis type="number" allowDecimals={false} stroke="#64748b" fontSize={11}/><YAxis type="category" dataKey="name" width={150} stroke="#64748b" fontSize={11}/><Tooltip {...tip}/><Bar dataKey="value" fill="#a78bfa" radius={4}/></BarChart></ResponsiveContainer></div></div>
</div></div>}