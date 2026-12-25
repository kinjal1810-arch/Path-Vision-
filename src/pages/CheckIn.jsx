import {useState} from 'react';import {useSearchParams,Link} from 'react-router-dom';import {sb} from '../services/supabase';import {useAuth} from '../auth/AuthContext'
export default function CheckIn(){const[sp]=useSearchParams();const{user,loading}=useAuth();const[st,setSt]=useState('idle');const[msg,setMsg]=useState('')
const e=+sp.get('e'),c=sp.get('c')||''
function go(){setSt('busy');setMsg('');if(!navigator.geolocation){setSt('err');return setMsg('Location is needed to check in')}
navigator.geolocation.getCurrentPosition(async p=>{const{error}=await sb.rpc('check_in',{p_event:e,p_code:c,p_lat:p.coords.latitude,p_lng:p.coords.longitude});if(error){setSt('err');setMsg(error.message)}else setSt('ok')},()=>{setSt('err');setMsg('Allow location access so we can confirm you are at the venue')},{enableHighAccuracy:true,timeout:15000})}
if(loading)return null
return<main className="pt-28 max-w-md mx-auto px-4 text-center"><h1 className="font-display text-2xl">Activity check-in</h1>
{!user?<p className="mt-4">Please <Link to="/login" className="text-cyan-300 underline">sign in</Link>, then scan the QR code again.</p>:
st==='ok'?<p className="mt-4 text-emerald-300 text-lg">You are checked in ✔ Your points are added.</p>:
<><p className="text-sm text-slate-400 mt-2">Tap the button at the venue. We check your location and that you were approved.</p><button onClick={go} disabled={st==='busy'} className="btn-primary mt-4 w-full">{st==='busy'?'Checking…':'Check me in'}</button>{msg&&<p className="text-red-400 text-sm mt-3">{msg}</p>}</>}</main>}