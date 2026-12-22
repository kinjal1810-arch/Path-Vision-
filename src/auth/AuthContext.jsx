import {createContext,useContext,useEffect,useState} from 'react'
import {sb} from '../services/supabase'
import {getUser,setUser as setLocal} from '../services/store'
const Ctx=createContext(null);export const useAuth=()=>useContext(Ctx)
export function AuthProvider({children}){
const[user,setU]=useState(null);const[loading,setL]=useState(true)
async function load(session){if(!session){setU(null);setL(false);return}const{data}=await sb.from('profiles').select('name,role').eq('id',session.user.id).maybeSingle();setU({id:session.user.id,email:session.user.email,name:data?.name||session.user.email,role:data?.role||'citizen'});setL(false)}
useEffect(()=>{if(!sb){setU(getUser());setL(false);return}
sb.auth.getSession().then(({data})=>load(data.session))
const{data:sub}=sb.auth.onAuthStateChange((_e,s)=>{setTimeout(()=>load(s),0)});return()=>sub.subscription.unsubscribe()},[])
const signUp=async(email,password,name,reqAuth=false)=>{const{data,error}=await sb.auth.signUp({email,password,options:{data:{name,request_authority:reqAuth}}});if(error)throw error;return data}
const signIn=async(email,password)=>{const{error}=await sb.auth.signInWithPassword({email,password});if(error)throw error}
const signOut=async()=>{if(sb)await sb.auth.signOut();else{localStorage.removeItem('pv_user');setU(null)}}
const updateDemo=u=>{setLocal(u);setU(u)}
return<Ctx.Provider value={{user,loading,configured:!!sb,isAdmin:['admin','authority'].includes(user?.role),signUp,signIn,signOut,updateDemo}}>{children}</Ctx.Provider>}
