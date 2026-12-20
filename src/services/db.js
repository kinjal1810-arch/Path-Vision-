import {sb} from './supabase'
import {getReports,saveReports} from './store'
const map=r=>({id:r.id,category:r.category,desc:r.description,lat:r.lat,lng:r.lng,img:r.image_url,status:r.status,user:r.user_name,userId:r.user_id,date:r.created_at})
export async function listReports(){if(!sb)return getReports();const{data,error}=await sb.from('reports').select('*').order('created_at',{ascending:false}).limit(300);if(error)throw error;return data.map(map)}
export async function addReport(r,user){
 if(!sb){saveReports([{id:Date.now(),category:r.category,desc:r.desc,lat:r.lat,lng:r.lng,img:r.img,status:'Submitted',user:user?.name||'Guest',date:new Date().toISOString()},...getReports()]);return}
 let image_url=null
 if(r.img){const blob=await(await fetch(r.img)).blob();const path=`${user.id}/${Date.now()}.jpg`;const{error:e}=await sb.storage.from('report-photos').upload(path,blob,{contentType:'image/jpeg'});if(e)throw e;image_url=sb.storage.from('report-photos').getPublicUrl(path).data.publicUrl}
 const{error}=await sb.from('reports').insert({user_id:user.id,user_name:user.name,category:r.category,description:r.desc,lat:r.lat,lng:r.lng,image_url});if(error)throw error}
export async function setStatus(id,status){if(!sb){saveReports(getReports().map(r=>r.id===id?{...r,status}:r));return}const{error}=await sb.from('reports').update({status}).eq('id',id).select();if(error)throw error}
export async function leaderboard(){if(!sb)return[];const{data}=await sb.from('leaderboard').select('*').order('points',{ascending:false}).limit(10);return data||[]}
export async function myJoins(user){if(!sb)return user?.joined||[];const{data}=await sb.from('initiative_joins').select('initiative');return(data||[]).map(x=>x.initiative)}
export async function toggleJoin(user,t,joined){if(joined){const{error}=await sb.from('initiative_joins').delete().eq('user_id',user.id).eq('initiative',t);if(error)throw error}else{const{error}=await sb.from('initiative_joins').insert({user_id:user.id,initiative:t});if(error)throw error}}

const lp=()=>JSON.parse(localStorage.getItem('pv_posts')||'[]')
export async function listPosts(){if(!sb)return lp();const{data,error}=await sb.from('discussions').select('*').order('created_at',{ascending:false}).limit(50);if(error)throw error;return data.map(p=>({id:p.id,title:p.title,body:p.body,user:p.user_name,userId:p.user_id,date:p.created_at}))}
export async function addPost(user,title,body){if(!sb){localStorage.setItem('pv_posts',JSON.stringify([{id:Date.now(),title,body,user:user.name,date:new Date().toISOString()},...lp()]));return}const{error}=await sb.from('discussions').insert({user_id:user.id,user_name:user.name,title,body});if(error)throw error}
export async function deletePost(id){if(!sb){localStorage.setItem('pv_posts',JSON.stringify(lp().filter(p=>p.id!==id)));return}const{error}=await sb.from('discussions').delete().eq('id',id);if(error)throw error}
