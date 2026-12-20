const K='pv_reports',U='pv_user'
export const getReports=()=>JSON.parse(localStorage.getItem(K)||'[]')
export const saveReports=r=>localStorage.setItem(K,JSON.stringify(r))
export const getUser=()=>JSON.parse(localStorage.getItem(U)||'null')
export const setUser=u=>localStorage.setItem(U,JSON.stringify(u))
export const STATUSES=['Submitted','Under Review','In Progress','Resolved']
export const CATS=['Garbage dumping','Water leakage','Damaged roads','Streetlight problems','Drainage issues','Pollution','Illegal waste disposal','Other civic problems']
export const pointsFor=r=>({Submitted:5,'Under Review':5,'In Progress':15,Resolved:30}[r.status]||0)
