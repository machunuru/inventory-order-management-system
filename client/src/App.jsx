import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { App as AntApp, ConfigProvider, Result, Spin, Button } from 'antd';
import { AuthProvider, useAuth } from './lib/AuthContext';
import AppLayout from './components/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Contacts from './pages/Contacts';
import Orders from './pages/Orders';
import Movements from './pages/Movements';
import Team from './pages/Team';
function Router() {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <div className="center fullscreen"><Spin size="large"/></div>;
  return <Routes>
    <Route path="/login" element={user ? <Navigate to="/" replace/> : <Login/>}/>
    <Route element={user ? <AppLayout/> : <Navigate to="/login" replace/>}>
      <Route index element={<Dashboard/>}/>
      <Route path="/products" element={<Products/>}/>
      <Route path="/suppliers" element={<Contacts key="suppliers" kind="suppliers"/>}/>
      <Route path="/customers" element={<Contacts key="customers" kind="customers"/>}/>
      <Route path="/movements" element={<Movements/>}/>
      <Route path="/orders" element={<Orders/>}/>
      <Route path="/team" element={isAdmin ? <Team/> : <Result status="403" title="Administrator access required"/>}/>
      <Route path="*" element={<Result status="404" title="Page not found" extra={<Button type="primary" href="/">Return to overview</Button>}/>}/>
    </Route>
  </Routes>;
}
export default function App() {
  return <ConfigProvider theme={{token:{colorPrimary:'#18776e',colorText:'#213b42',colorBgLayout:'#f4f7f6',borderRadius:8,fontFamily:'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',controlHeight:38},components:{Table:{headerBg:'#f5f8f7',headerColor:'#52686c'},Card:{paddingLG:22},Button:{fontWeight:600}}}}><AntApp><BrowserRouter><AuthProvider><Router/></AuthProvider></BrowserRouter></AntApp></ConfigProvider>;
}
