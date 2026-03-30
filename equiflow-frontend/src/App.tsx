import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Register from "./pages/Register";
import Login from "./pages/Login";
import IssuerDashboard from "./pages/issuer/IssuerDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import InvestorDashboard from "./pages/investor/InvestorDashboard";
import RequireAuth from "./components/RequireAuth";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/issuer/*"
          element={
            <RequireAuth role="ISSUER">
              <IssuerDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/*"
          element={
            <RequireAuth role="ADMIN">
              <AdminDashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/investor/*"
          element={
            <RequireAuth role="INVESTOR">
              <InvestorDashboard />
            </RequireAuth>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
