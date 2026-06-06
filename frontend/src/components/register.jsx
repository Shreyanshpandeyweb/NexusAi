import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const response = await fetch("http://localhost:5000/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (response.ok) {
        setSuccess("✅ Account created successfully! Redirecting to login...");
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } else {
        setError(data.error || "Registration failed");
      }
    } catch (err) {
      setError("Server error, please try again later.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100 p-6">
      <h1 className="md:text-4xl text-3xl font-extrabold bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent mb-6 text-center italic tracking-tight">
        Join NexusAI
      </h1>

      <div className="max-w-md w-full p-8 bg-slate-900/40 border border-slate-800/80 backdrop-blur-md rounded-2xl shadow-2xl font-sans">
        <h2 className="text-3xl font-extrabold text-slate-100 mb-8 text-center bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">Register</h2>
        {error && <p className="text-red-400 mb-4 bg-red-500/10 border border-red-500/20 p-3 rounded-lg text-sm">{error}</p>}
        {success && <p className="text-emerald-400 mb-4 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg text-sm">{success}</p>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="text"
            placeholder="Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-teal-500 focus:border-teal-500 text-slate-200 placeholder-slate-500 text-sm"
          />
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
            Register
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link to="/login" className="text-teal-400 hover:underline font-semibold transition-colors duration-200">
            Login here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
