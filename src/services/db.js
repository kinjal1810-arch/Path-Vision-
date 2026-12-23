import {sb} from './supabase'
import {getReports,saveReports} from './store'
const map=r=>({id:r.id,category:r.category,desc:r.description,lat:r.lat,lng:r.lng,img:r.image_url,status:r.status,user:r.user_name,userId:r.user_id,date:r.created_at,confirmation:r.confirmation,rating:r.rating,feedback:r.feedback,created:r.created_at,department:r.department})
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

/* ---------- Authority progress updates ---------- */
export async function listUpdates(){if(!sb)return[];const{data,error}=await sb.from('report_updates').select('*').order('created_at');if(error)throw error;return data}
export async function addUpdate(user,reportId,note,status,img){
 if(!sb)throw new Error('Supabase is not configured')
 let image_url=null
 if(img){const blob=await(await fetch(img)).blob();const path=`${user.id}/upd-${Date.now()}.jpg`;const{error:e}=await sb.storage.from('report-photos').upload(path,blob,{contentType:'image/jpeg'});if(e)throw e;image_url=sb.storage.from('report-photos').getPublicUrl(path).data.publicUrl}
 const{error}=await sb.from('report_updates').insert({report_id:reportId,author_id:user.id,author_name:user.name,note,status,image_url});if(error)throw error
 await setStatus(reportId,status)}

/* ---------- Replies and AI suggestions (Solutions Q&A) ---------- */
export async function listReplies(discussionId){if(!sb)return[];const{data,error}=await sb.from('replies').select('*').eq('discussion_id',discussionId).order('created_at');if(error)throw error;return data}
export async function addReply(user,discussionId,body,isAi=false){if(!sb)throw new Error('Supabase is not configured');const{error}=await sb.from('replies').insert({discussion_id:discussionId,user_id:user.id,user_name:isAi?'AI suggestion':user.name,body,is_ai:isAi});if(error)throw error}
export async function askAi(title,body){const r=await fetch('/api/suggest',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title,body})});const j=await r.json();if(!r.ok)throw new Error(j.error||'AI request failed');return j.answer}

/* ---------- Groups ---------- */
export async function listGroups(){if(!sb)return[];const{data,error}=await sb.from('groups').select('*').order('created_at',{ascending:false});if(error)throw error;return data}
export async function createGroup(user,name,city,description){if(!sb)throw new Error('Supabase is not configured');const{data,error}=await sb.from('groups').insert({name,city,description,created_by:user.id}).select().single();if(error)throw error;await sb.from('group_members').insert({group_id:data.id,user_id:user.id});return data}
export async function myGroupIds(user){if(!sb||!user)return[];const{data}=await sb.from('group_members').select('group_id').eq('user_id',user.id);return(data||[]).map(x=>x.group_id)}
export async function toggleGroup(user,groupId,joined){if(joined){const{error}=await sb.from('group_members').delete().eq('group_id',groupId).eq('user_id',user.id);if(error)throw error}else{const{error}=await sb.from('group_members').insert({group_id:groupId,user_id:user.id});if(error)throw error}}
/* ---------- Notifications and citizen confirmation ---------- */
export async function listNotifications(){if(!sb)return[];const{data,error}=await sb.from('notifications').select('*').order('created_at',{ascending:false}).limit(20);if(error)throw error;return data}
export async function markRead(id){if(!sb)return;await sb.from('notifications').update({read:true}).eq('id',id)}
export async function confirmResolution(id,ok,rating=null,feedback=null){const{error}=await sb.rpc('confirm_resolution',{p_report:id,p_ok:ok,p_rating:rating,p_feedback:feedback});if(error)throw error}
/* ---------- Initiatives ---------- */
export async function listInitiatives(){if(!sb)return[];const{data,error}=await sb.from('initiatives').select('*').order('starts_at');if(error)throw error;return data}
export async function createInitiative(user,t){const{error}=await sb.from('initiatives').insert({title:t.title.trim(),place:t.place.trim(),starts_at:t.starts_at,description:t.description?.trim()||null,created_by:user.id});if(error)throw error}
export async function deleteInitiative(id){const{error}=await sb.from('initiatives').delete().eq('id',id);if(error)throw error}
export async function listMembers(){if(!sb)return[];const{data,error}=await sb.from('initiative_members').select('*');if(error)throw error;return data}
export async function requestJoin(user,id){const{error}=await sb.from('initiative_members').insert({initiative_id:id,user_id:user.id,user_name:user.name});if(error)throw error}
export async function leaveInitiative(user,id){const{error}=await sb.from('initiative_members').delete().eq('initiative_id',id).eq('user_id',user.id);if(error)throw error}
export async function setMember(id,userId,status){const{error}=await sb.from('initiative_members').update({status}).eq('initiative_id',id).eq('user_id',userId);if(error)throw error}
export async function setDepartment(id,department){const{error}=await sb.from('reports').update({department:department||null}).eq('id',id);if(error)throw error}