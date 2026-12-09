import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ToastProvider } from "./components/ui";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ProfileSetup from "./pages/ProfileSetup";
import Jobs from "./pages/Jobs";
import MyApplications from "./pages/MyApplications";
import Profile from "./pages/Profile";
import ContractorDashboard from "./pages/ContractorDashboard";
import CreateJob from "./pages/CreateJob";
import Applicants from "./pages/Applicants";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/NotFound";

const worker = (el) => <ProtectedRoute role="worker">{el}</ProtectedRoute>;
const contractor = (el) => <ProtectedRoute role="contractor">{el}</ProtectedRoute>;

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot" element={<ForgotPassword />} />
          <Route path="/profile-setup" element={<ProtectedRoute allowIncomplete><ProfileSetup /></ProtectedRoute>} />

          <Route path="/jobs" element={worker(<Jobs />)} />
          <Route path="/my-applications" element={worker(<MyApplications />)} />
          <Route path="/profile" element={worker(<Profile role="worker" />)} />

          <Route path="/contractor-dashboard" element={contractor(<ContractorDashboard />)} />
          <Route path="/create-job" element={contractor(<CreateJob />)} />
          <Route path="/applicants/:jobId" element={contractor(<Applicants />)} />
          <Route path="/contractor-profile" element={contractor(<Profile role="contractor" />)} />

          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
