import { useEffect, useState } from "react";
import API from "../utils/api";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
  const token = localStorage.getItem("token");
  const rawUser = localStorage.getItem("user");

  if (!token || !rawUser) return;

  try {
    const user = JSON.parse(rawUser);

    navigate(
      user.role === "contractor"
        ? "/contractor-dashboard"
        : "/jobs",
      { replace: true }
    );
  } catch {}
}, [navigate]);

  const handleRegister = async () => {
    if (!role) return alert("Please select Worker or Contractor");
    setLoading(true);
    try {
      const res = await API.post("/auth/register", { mobile, password, role });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/profile-setup", { replace: true });
    } catch (err) {
      alert(err.response?.data?.message || "Register failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">

        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-500 rounded-2xl mb-4">
            <span className="text-white text-2xl font-bold">R</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Rozgar</h1>
          <p className="text-gray-500 mt-1">काम ढूंढना अब आसान</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-2xl font-black text-gray-900 mb-6">Create an account</h2>

          {/* Role Selector */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">I am a...</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setRole("worker")}
                className={`py-3 rounded-xl border-2 font-semibold text-sm transition-all ${
  role === "worker"
    ? "border-orange-500 bg-orange-500 text-white shadow-sm"
    : "border-gray-200 text-gray-600 hover:border-gray-300"
}`}
              >
              Worker
              </button>
              <button
                onClick={() => setRole("contractor")}
                className={`py-3 rounded-xl border-2 font-semibold text-sm transition-all ${
  role === "contractor"
    ? "border-orange-500 bg-orange-500 text-white shadow-sm"
    : "border-gray-200 text-gray-600 hover:border-gray-300"
}`}
              >
              Contractor
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
  <label className="block text-sm font-medium text-gray-700 mb-1">
    Full Name
  </label>
  <input
    type="text"
    placeholder="Enter your full name"
    value={name}
    onChange={(e) => setName(e.target.value)}
    className="w-full px-4 py-3.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 text-gray-800 text-sm"
  />
</div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
              <input
                type="tel"
                placeholder="Enter your mobile number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 text-gray-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 text-gray-800 text-sm"
              />
            </div>
          </div>

          <button
            onClick={handleRegister}
            disabled={loading}
            className="w-full mt-6 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold py-3.5 rounded-xl shadow-md shadow-orange-200 transition-all hover:-translate-y-0.5 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Register"}
          </button>

          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{" "}
            <a href="/" className="text-orange-500 font-medium hover:underline">Login</a>
          </p>
        </div>
      </div>
    </div>
  );
}