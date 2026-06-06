import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900/40 border border-slate-800/80 backdrop-blur-md text-slate-300 py-6 mt-2px rounded-2xl">
      <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
        {/* Left Section: Logo / Name */}
        <div className="mb-4 md:mb-0">
          <h2 className="text-xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">NexusAI</h2>
          <p className="text-sm text-slate-500">Empowering your AI journey &copy; {new Date().getFullYear()}</p>
        </div>

        {/* Center Section: Quick Links */}
        <div className="mb-4 md:mb-0">
          <ul className="flex space-x-6">
            <li>
              <Link to="/local" className="hover:text-teal-400 transition-colors">Dashboard</Link>
            </li>
            <li>
              <Link to="/home" className="hover:text-teal-400 transition-colors">Home</Link>
            </li>
          </ul>
        </div>

        {/* Right Section: Social Icons */}
        <div className="flex space-x-4">
          <a href="https://www.linkedin.com/in/vivek-kumar-b078911b9/" target="_blank" rel="noopener noreferrer" className="hover:text-teal-400 transition-colors">
            LinkedIn
          </a>
          <a href="https://github.com/Vivek7282" target="_blank" rel="noopener noreferrer" className="hover:text-teal-400 transition-colors">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
