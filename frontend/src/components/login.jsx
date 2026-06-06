import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../redux/features/userSlice";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch(); // ✅ moved inside the component

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json(); // parse once
      console.log(data); // inspect to make sure userID is present

      if (response.ok) {
        // Save to localStorage
        localStorage.setItem("token", data.token);
        localStorage.setItem("email", data.email);
        localStorage.setItem("name", data.name || "");  // ✅ Save name
        localStorage.setItem("userID", data.userID);  // ✅ Save userID

        // Dispatch Redux state
        dispatch(
          loginSuccess({
            email: data.email,
            name: data.name, // ✅ Pass name to state
            token: data.token,
            userID: data.userID, // ✅ Add userID to state
          })
        );

        navigate("/home");
      } else {
        setError(data.error || "Login failed");
      }
    } catch (err) {
      setError("Server error, please try again later.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100 p-6">
      <h1 className="md:text-4xl text-3xl font-extrabold bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent mb-6 text-center italic tracking-tight">
        Welcome to NexusAI
      </h1>

      <div className="max-w-md w-full p-8 bg-slate-900/40 border border-slate-800/80 backdrop-blur-md rounded-2xl shadow-2xl font-sans">
        <h2 className="text-3xl font-extrabold text-slate-100 mb-8 text-center bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">Login</h2>
        {error && <p className="text-red-400 mb-4 bg-red-500/10 border border-red-500/20 p-3 rounded-lg text-sm">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="email"
            placeholder="Email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500 text-slate-200 placeholder-slate-500 text-sm"
          />
          <input
            type="password"
            placeholder="Password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500 text-slate-200 placeholder-slate-500 text-sm"
          />
          <button
            type="submit"
            className="w-full bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold py-3 rounded-xl transition-all duration-300 shadow-md shadow-teal-500/10"
          >
            Login
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-400">
          Don't have an account?{" "}
          <Link to="/register" className="text-teal-400 hover:underline font-semibold transition-colors duration-200">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
