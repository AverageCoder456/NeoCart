'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, UserPlus, LogIn, Mail, Lock, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';

export default function LoginPage() {
  const router = useRouter();
  const { user, login, register, loading } = useAuth();
  const { addToast } = useUI();

  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/');
      }
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isRegister && !username)) {
      addToast('Please fill in all fields', 'error');
      return;
    }

    setFormLoading(true);
    if (isRegister) {
      const res = await register(username, email, password);
      if (res.success) {
        addToast('Registration successful! Logging you in...', 'success');
        // Auto-login after registration
        const loginRes = await login(email, password);
        if (loginRes.success) {
          router.push('/');
        } else {
          setIsRegister(false);
        }
      } else {
        addToast(res.error || 'Registration failed', 'error');
      }
    } else {
      const res = await login(email, password);
      if (res.success) {
        addToast('Successfully authenticated!', 'success');
        // Check role and redirect
        // We will reload page or redirect using standard hook
        // The useEffect above will handle the redirect, but let's force it here too
        const checkRes = await fetch('/api/auth/me');
        if (checkRes.ok) {
          const data = await checkRes.json();
          if (data.user?.role === 'admin') {
            router.push('/admin');
          } else {
            router.push('/');
          }
        }
      } else {
        addToast(res.error || 'Authentication failed', 'error');
      }
    }
    setFormLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-slate-500 text-sm">
        Verifying security clearance...
      </div>
    );
  }

  return (
    <div className="max-w-md w-full mx-auto my-10 sm:my-16">
      <div className="glass-panel border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col gap-6 bg-gradient-to-b from-slate-950 to-purple-950/20 shadow-2xl relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-1 w-24 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full" />

        {/* Tab Headers */}
        <div className="flex border-b border-slate-800">
          <button
            onClick={() => setIsRegister(false)}
            className={`flex-1 py-3 text-sm font-bold border-b-2 uppercase tracking-wider transition-all duration-300 ${
              !isRegister
                ? 'border-cyan-500 text-cyan-400 font-extrabold neon-text-cyan'
                : 'border-transparent text-slate-500 hover:text-slate-350'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setIsRegister(true)}
            className={`flex-1 py-3 text-sm font-bold border-b-2 uppercase tracking-wider transition-all duration-300 ${
              isRegister
                ? 'border-purple-500 text-purple-400 font-extrabold neon-text-purple'
                : 'border-transparent text-slate-500 hover:text-slate-350'
            }`}
          >
            Register
          </button>
        </div>

        {/* Info Box */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 leading-relaxed font-mono">
          <ShieldCheck className="h-5 w-5 text-cyan-400 shrink-0" />
          <span>
            {isRegister
              ? 'Initializing user configuration. Password keys are secure-hashed via Bcrypt.'
              : 'Secure login console. Input credentials to authorize current session.'}
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isRegister && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Username</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter futuristic alias"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:outline-none focus:border-purple-500 text-sm text-white"
                />
                <UserIcon className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="alias@neocart.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:outline-none focus:border-cyan-500 text-sm text-white"
              />
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Security Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="******"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:outline-none focus:border-cyan-500 text-sm text-white"
              />
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={formLoading}
            className={`w-full py-2.5 mt-2 rounded-xl font-bold uppercase tracking-wider flex items-center justify-center gap-2 ${
              isRegister ? 'cyber-button-purple' : 'cyber-button-cyan'
            }`}
          >
            {formLoading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                {isRegister ? <UserPlus className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
                <span>{isRegister ? 'Create Node Account' : 'Authenticate Session'}</span>
              </>
            )}
          </button>
        </form>

        {/* Demo Credentials Box */}
        <div className="border-t border-slate-850 pt-4 text-xs font-mono text-slate-500">
          <p className="font-bold uppercase text-slate-400 text-[10px] mb-1.5">Pre-seeded Test Credentials:</p>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div className="p-2 rounded bg-slate-950 border border-slate-900">
              <span className="font-bold text-purple-400">Admin Account</span>
              <p>Email: admin@neocart.com</p>
              <p>Pass: adminpassword</p>
            </div>
            <div className="p-2 rounded bg-slate-950 border border-slate-900">
              <span className="font-bold text-cyan-400">Customer Account</span>
              <p>Email: user@neocart.com</p>
              <p>Pass: userpassword</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
