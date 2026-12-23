export const DEPTS=[{name:'Solid Waste Management',cats:['Garbage dumping','Illegal waste disposal']},{name:'Water Supply & Drainage',cats:['Water leakage','Drainage issues']},{name:'Roads & Infrastructure',cats:['Damaged roads']},{name:'Electrical & Street Lighting',cats:['Streetlight problems']},{name:'Environment & Pollution Control',cats:['Pollution']},{name:'General Administration',cats:['Other civic problems']}]
export const deptFor=c=>DEPTS.find(d=>d.cats.includes(c))?.name||'General Administration'
const SEVERITY={'Water leakage':8,'Drainage issues':8,'Damaged roads':7,'Pollution':7,'Streetlight problems':6,'Illegal waste disposal':6,'Garbage dumping':5,'Other civic problems':3}
export function priorityScore(g){
if(g.items.every(i=>i.status==='Resolved'))return 0
const ages=g.items.map(i=>{const t=new Date(i.created).getTime();return Number.isFinite(t)?(Date.now()-t)/864e5:0})
const reopened=g.items.some(i=>i.confirmation==='rejected')
return Math.round((SEVERITY[g.category]||3)*4+Math.min(g.items.length,10)*5+Math.min(Math.max(...ages),30)*1.5+(reopened?15:0))}
export const priorityLabel=s=>s>=60?['High','bg-red-400/20 text-red-300']:s>=35?['Medium','bg-amber-400/20 text-amber-300']:['Low','bg-emerald-400/20 text-emerald-300']