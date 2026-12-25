import Control from './pages/Control'
import CheckIn from './pages/CheckIn'
import Initiatives from './pages/Initiatives'
import {Routes,Route} from 'react-router-dom'
import Navbar from './components/Navbar';import Footer from './components/Footer';import Home from './pages/Home'
import Explorer from './pages/Explorer';import Insights from './pages/Insights';import Report from './pages/Report';import Dashboard from './pages/Dashboard'
import Datasets from './pages/Datasets';import Community from './pages/Community';import Solutions from './pages/Solutions';import Login from './pages/Login';import Admin from './pages/Admin'
export default function App(){return(<><Navbar/><Routes><Route path="/checkin" element={<CheckIn/>}/><Route path="/control" element={<Control/>}/><Route path="/initiatives" element={<Initiatives/>}/><Route path="/" element={<Home/>}/><Route path="/explorer" element={<Explorer/>}/><Route path="/insights" element={<Insights/>}/><Route path="/report" element={<Report/>}/><Route path="/dashboard" element={<Dashboard/>}/><Route path="/datasets" element={<Datasets/>}/><Route path="/community" element={<Community/>}/><Route path="/solutions" element={<Solutions/>}/><Route path="/login" element={<Login/>}/><Route path="/admin" element={<Admin/>}/></Routes><Footer/></>)}