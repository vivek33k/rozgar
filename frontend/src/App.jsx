import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Jobs from "./pages/Jobs";
import CreateJob from "./pages/CreateJob";
import ProfileSetup from "./pages/ProfileSetup";
import ContractorDashboard from "./pages/ContractorDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Applicants from "./pages/Applicants";
import MyApplications from "./pages/MyApplications";
import WorkerProfile from "./pages/WorkerProfile";
import ContractorProfile from "./pages/ContractorProfile";
import HelpAssistant from "./components/HelpAssistant";



function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
         <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/jobs" element={
          <ProtectedRoute>
            <Jobs />
          </ProtectedRoute>
        } />

        <Route path="/create-job" element={
          <ProtectedRoute>
            <CreateJob />
          </ProtectedRoute>
        } />

        <Route path="/profile-setup" element={
          <ProtectedRoute>
            <ProfileSetup />
          </ProtectedRoute>
        } />

        <Route path="/contractor-dashboard" element={
          <ProtectedRoute>
            <ContractorDashboard />
          </ProtectedRoute>
        } />
        <Route path="/applicants/:jobId" element={
  <ProtectedRoute>
    <Applicants />
  </ProtectedRoute>
} />
<Route path="/my-applications" element={
  <ProtectedRoute>
    <MyApplications />
  </ProtectedRoute>
} />
<Route path="/profile" element={
  <ProtectedRoute>
    <WorkerProfile />
  </ProtectedRoute>
} />
<Route path="/contractor-profile" element={
  <ProtectedRoute>
    <ContractorProfile />
  </ProtectedRoute>
} />
      </Routes>
      <HelpAssistant />
    </BrowserRouter>
  );
}

export default App;