
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Rooms from "./pages/Rooms";
import PrivateRoute from "./components/PrivateRoute";
import MyComplaints from "./pages/MyComplaints";
import MyLeaves from "./pages/MyLeaves";
import MyFees from "./pages/MyFees";
import AdminDashboard from "./pages/AdminDashboard";



function Home() {
    const { user } = useAuth();
    if(user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
    return <Navigate to="/login" replace />
}

export default function App(){
    return(
        <div className="min-h-screen bg-canvas">
            <Navbar />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />

                  <Route path="/dashboard" element={
                    <PrivateRoute>
                        <Dashboard />
                    </PrivateRoute> }
                  /> 


                  
                  <Route path="/rooms" element={
                    <PrivateRoute>
                        <Rooms />
                    </PrivateRoute> }
                  /> 


                  
                  <Route path="/complaints" element={
                    <PrivateRoute>
                        <MyComplaints />
                    </PrivateRoute> }
                  /> 
                  <Route path="/leaves" element={
                    <PrivateRoute>
                        <MyLeaves />
                    </PrivateRoute> }
                  /> 
                  <Route path="/fees" element={
                    <PrivateRoute>
                        <MyFees />
                    </PrivateRoute> }
                  /> 
                   <Route path="/admin" element={
                    <PrivateRoute>
                        <AdminDashboard />
                    </PrivateRoute> }
                  /> 


                  <Route path="*" element={<Navigate to="/" replace />} />


            </Routes>
        </div>
    );
}
