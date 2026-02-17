import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProposalDetails from "./pages/ProposalDetails";
import AdminDashboard from "./pages/AdminDashboard";
import Profile from "./pages/Profile";
import PaymentHandler from "./pages/PaymentHandler";

function App() {
  return (
    <div className="min-h-screen bg-linear-to-r from-blue-800 to-indigo-900 font-sans">
      <Navbar />
      <div className="pt-16">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/proposal/:id" element={<ProposalDetails />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/payment-webhook" element={<PaymentHandler />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;