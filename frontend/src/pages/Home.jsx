import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import AddExpense from '../components/AddExpanse';
import axios from 'axios';
import Navbar from "../components/Navbar.jsx";
import { BASE_URL } from '../Service/helper';
import About from '../components/About.jsx';
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28BD4', '#FF6666', '#FF00A0', '#00B8D9'];

function HomePage() {
  const [expenses, setExpenses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [savingsGoal, setSavingsGoal] = useState(50000); // Example savings goal

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/expenses`);
      setExpenses(res.data);
    } catch (error) {
      console.error('Error fetching expenses:', error);
    }
  };

  const aggregateByType = () => {
    const totals = {};
    if (!Array.isArray(expenses)) return [];
    expenses.forEach(exp => {
      if (!exp || !exp.amount) return;
      const type = (exp.type || 'other').toLowerCase();
      const amt = parseFloat(exp.amount);
      if (!isNaN(amt)) {
        totals[type] = (totals[type] || 0) + amt;
      }
    });
    return Object.entries(totals).map(([type, amount]) => ({ name: type, value: amount }));
  };

  const totalExpense = Array.isArray(expenses)
    ? expenses.reduce((acc, exp) => {
        if (!exp || !exp.amount) return acc;
        const amt = parseFloat(exp.amount);
        return acc + (isNaN(amt) ? 0 : amt);
      }, 0)
    : 0;
  const expenseData = aggregateByType();

  return (
    <div className="min-h-screen bg-slate-950 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100 p-6 animate-fade-in pt-20">
      <Navbar active="home" setActive={() => {}} />
       <div className="mt-[150px] mb-[100px]">
  <About />
</div>
      <div className="flex flex-col md:flex-row gap-12 items-center justify-center my-16">
        <div className="w-full md:w-1/2 h-96 animate-slide-left bg-slate-900/40 border border-slate-800/80 backdrop-blur-md rounded-3xl shadow-2xl p-6 flex flex-col items-center justify-center">
          {expenses.length === 0 ? (
            <div className="text-center text-slate-400 space-y-3 p-4">
              <svg className="w-16 h-16 mx-auto text-slate-600 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
              </svg>
              <p className="text-lg font-semibold bg-gradient-to-r from-slate-300 to-slate-100 bg-clip-text text-transparent">No Expenses Recorded</p>
              <p className="text-sm text-slate-500 max-w-xs">Your breakdown chart will appear here once you add some expense entries.</p>
            </div>
          ) : (
            <div className="w-full h-full relative min-h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
                      const RADIAN = Math.PI / 180;
                      const radius = outerRadius + 20;
                      const x = cx + radius * Math.cos(-midAngle * RADIAN);
                      const y = cy + radius * Math.sin(-midAngle * RADIAN);
                      return (
                        <text
                          x={x}
                          y={y}
                          fill="#e2e8f0"
                          textAnchor={x > cx ? 'start' : 'end'}
                          dominantBaseline="central"
                          className="text-xs font-semibold"
                        >
                          {`${name} (${(percent * 100).toFixed(0)}%)`}
                        </text>
                      );
                    }}
                  >
                    {expenseData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#1e293b", color: "#f8fafc" }} />
                  <Legend 
                    verticalAlign="bottom" 
                    formatter={(value) => <span className="text-slate-300 font-medium capitalize text-xs">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 backdrop-blur-md p-8 rounded-3xl shadow-2xl w-full md:w-1/3 animate-slide-right">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent mb-6 text-center">Savings Overview</h2>
          <p className="text-lg text-slate-300 mb-3">Total Expense: <span className="font-bold text-red-400">₹{totalExpense}</span></p>
          <p className="text-lg text-slate-300 mb-3">Savings Goal: <span className="font-bold text-teal-400">₹{savingsGoal}</span></p>
          <p className={`text-lg font-semibold ${totalExpense > savingsGoal ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
            Remaining: ₹{Math.max(savingsGoal - totalExpense, 0)}
          </p>
        </div>
      </div>
      



      <div className="text-center mt-20">
      <div className="text-center pt-24">
        <button
          onClick={() => setShowForm(true)}
          className="px-10 py-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-2xl rounded-full shadow-2xl hover:scale-110 transform transition duration-300 animate-bounce"
        >
          + Add Expense
        </button>
      </div>

      {/* Conditionally Render Expense Form as Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="relative w-full max-w-xl mx-auto">
            <button
              className="absolute -top-4 -right-4 bg-white rounded-full p-1 shadow-lg z-50"
              onClick={() => setShowForm(false)}
            >
              ❌
            </button>
            <AddExpense onExpenseAdded={fetchExpenses} />
          </div>
        </div>
      )}
    </div>


       


     
    </div>
  );
}

export default HomePage;
