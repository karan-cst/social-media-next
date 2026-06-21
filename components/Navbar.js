'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, PlusCircle, MessageSquare } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 py-3 sm:px-6">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2 text-white group">
          <div className="bg-gradient-to-tr from-violet-600 to-indigo-500 p-2 rounded-lg group-hover:scale-105 transition-transform duration-200">
            <MessageSquare className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            SocialSphere
          </span>
        </Link>

        {/* Action Buttons */}
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              {/* Create Post */}
              <Link
                href="/posts/create"
                className="flex items-center space-x-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium py-2 px-4 rounded-lg shadow-lg hover:shadow-violet-600/20 transition-all duration-200 text-sm"
              >
                <PlusCircle className="h-4 w-4" />
                <span className="hidden sm:inline">Create Post</span>
              </Link>

              {/* Profile Link */}
              <Link
                href="/profile"
                className="flex items-center space-x-2 text-slate-300 hover:text-white transition-colors duration-200 p-1.5 rounded-lg hover:bg-slate-800"
              >
                {user.profileImage ? (
                  <img
                    src={user.profileImage.startsWith('http') ? user.profileImage : `http://localhost:5000${user.profileImage}`}
                    alt={user.fullName}
                    className="h-7 w-7 rounded-full object-cover border border-slate-700"
                  />
                ) : (
                  <div className="h-7 w-7 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                    {user.fullName.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="hidden md:inline font-medium text-sm">{user.username}</span>
              </Link>

              {/* Logout Button */}
              <button
                onClick={logout}
                className="flex items-center space-x-1 text-slate-400 hover:text-rose-400 transition-colors duration-200 p-2 rounded-lg hover:bg-slate-800/50"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-slate-300 hover:text-white font-medium transition-colors duration-200 text-sm px-3 py-2 rounded-lg"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="bg-slate-800 hover:bg-slate-750 text-white font-medium py-2 px-4 rounded-lg border border-slate-700 transition-all duration-200 text-sm"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
