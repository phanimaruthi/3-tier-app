import React from 'react';
import { Link, NavLink } from 'react-router-dom';

const linkClass = ({ isActive }) =>
  `px-3 py-1 rounded-md transition-colors ${
    isActive ? 'bg-white/20 text-white' : 'text-indigo-100 hover:text-white hover:bg-white/10'
  }`;

function Navbar() {
  return (
    <nav className="bg-indigo-900 shadow-lg">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="text-white text-xl font-bold tracking-tight">
          🚀 DevOps Learning
        </Link>
        <div className="flex gap-2 text-sm font-medium">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/manage-questions" className={linkClass}>Manage Questions</NavLink>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
