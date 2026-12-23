import {useState} from 'react';import {Link} from 'react-router-dom';import {Menu,X,Compass,LogOut} from 'lucide-react';import {useAuth} from '../auth/AuthContext'
const links=[['Explorer','/explorer'],['AI Insights','/insights'],['Dashboard','/dashboard'],['Datasets','/datasets'],['Community','/community'],['Initiatives','/initiatives'],['Solutions','/solutions']]
export default function Navbar(){const[o,setO]=useState(false);const{user,isAdmin,signOut,configured}=useAuth()
const staff=isAdmin||!configured?[...links,['Authority','/admin']]:links
const all=user?.role==='admin'?[...staff,['Control','/control']]:staff
return(<header className="fixed top-0 inset-x-0 z-50 glass"><div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-16">
<Link to="/" className="flex items-center gap-2 font-display text-xl font-bold"><Compass className="text-cyan-400"/>Path<span className="glow-text">Vision</span></Link>
<nav className="hidden md:flex gap-5 text-sm">{all.map(([n,p])=><Link key={p} to={p} className="hover:text-cyan-300 transition">{n}</Link>)}</nav>
<div className="hidden md:flex gap-3 items-center"><Link to="/report" className="btn-ghost !py-2 text-sm">Report</Link>{user?<><span className="text-sm text-slate-300">{user.name}</span>{isAdmin&&<span className="text-[10px] bg-cyan-400/20 text-cyan-300 px-2 py-0.5 rounded">{user.role}</span>}<button onClick={signOut} title="Log out"><LogOut size={18}/></button></>:<Link to="/login" className="btn-primary !py-2 text-sm">Sign in</Link>}</div>
<button className="md:hidden" onClick={()=>setO(!o)} aria-label="menu">{o?<X/>:<Menu/>}</button></div>
{o&&<div className="md:hidden px-6 pb-4 flex flex-col gap-3">{[...all,['Report','/report'],[user?'Log out':'Sign in',user?'#':'/login']].map(([n,p])=><Link key={n} to={p} onClick={()=>{setO(false);if(n==='Log out')signOut()}}>{n}</Link>)}</div>}</header>)}