import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Flame, ArrowRight, UserPlus, LogIn, Sparkles, AlertCircle } from 'lucide-react';
import { DEMO_PROFILE } from '../data';
import { UserProfile } from '../types';

interface AuthProps {
  onAuthSuccess: (userProfile: UserProfile | null) => void;
  onBackToLanding: () => void;
}

export default function Auth({ onAuthSuccess, onBackToLanding }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Please fill in all credentials.');
      return;
    }

    if (!isLogin && !name) {
      setError('Please enter your name.');
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        // --- REAL LOGIN ---
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || 'Login failed. Please check your credentials.');
          setLoading(false);
          return;
        }

        // Save auth token for future authenticated requests
        localStorage.setItem('token', data.token);
        localStorage.setItem('userEmail', data.user.email);

        setSuccess('Logged in successfully!');
        setTimeout(() => {
          // No saved UserProfile exists yet for real accounts, so send them
          // through onboarding. Swap this for a fetched profile once you
          // build profile storage tied to the User model.
          onAuthSuccess(null);
        }, 800);
      } else {
        // --- REAL SIGNUP ---
        const res = await fetch('/api/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || 'Signup failed. Please try again.');
          setLoading(false);
          return;
        }

        setSuccess("Account created successfully! Let's proceed to onboarding.");
        setTimeout(() => {
          onAuthSuccess(null);
        }, 800);
      }
    } catch (err) {
      setError('Could not reach the server. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setSuccess('Logging in with Demo Student Profile...');
    setTimeout(() => {
      onAuthSuccess(DEMO_PROFILE);
    }, 1000);
  };

  const handleNewOnboarding = () => {
    setSuccess('Starting custom beginner onboarding...');
    setTimeout(() => {
      onAuthSuccess(null); // Passing null triggers Onboarding page immediately!
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-natural-bg flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans" id="auth-page">
      <div className="absolute top-4 left-4" id="auth-back">
        <button
          onClick={onBackToLanding}
          className="text-xs font-semibold text-forest-gray hover:text-forest-dark flex items-center gap-1 cursor-pointer px-3 py-1.5 rounded-lg bg-white border border-natural-border shadow-xs"
        >
          &larr; Back
        </button>
      </div>

      <div className="sm:mx-auto w-full max-w-md" id="auth-logo-center">
        <div className="flex justify-center items-center gap-2.5 mb-4">
          <span className="p-2 rounded-xl bg-sage-dark text-white shadow-sm">
            <Flame className="w-6 h-6" />
          </span>
          <span className="font-extrabold text-2xl tracking-tight text-forest-dark font-serif">
            NutriCoach <span className="text-sage-medium font-sans">AI</span>
          </span>
        </div>
        <h2 className="text-center text-3xl font-extrabold text-forest-dark tracking-tight font-serif">
          {isLogin ? 'Sign in to NutriCoach' : 'Create your free account'}
        </h2>
        <p className="mt-2 text-center text-sm text-forest-gray">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setSuccess('');
            }}
            className="font-bold text-sage-dark hover:text-sage-medium underline cursor-pointer"
          >
            {isLogin ? 'Sign up here' : 'Sign in here'}
          </button>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto w-full max-w-md" id="auth-box">
        <div className="bg-white py-8 px-4 shadow-md sm:rounded-3xl border border-natural-border sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="rounded-xl bg-rose-50 p-3 flex items-start gap-2.5 border border-rose-100 text-xs text-rose-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="rounded-xl bg-sage-light p-3 flex items-start gap-2.5 border border-natural-border text-xs text-sage-dark animate-pulse">
                <Sparkles className="w-4 h-4 shrink-0 animate-bounce" />
                <span>{success}</span>
              </div>
            )}

            {!isLogin && (
              <div>
                <label className="block text-sm font-semibold text-forest-dark">Full Name</label>
                <div className="mt-1">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="appearance-none block w-full px-3 py-2.5 border border-natural-border rounded-xl placeholder-forest-gray/50 focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm bg-natural-bg/30"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-forest-dark">Email Address</label>
              <div className="mt-1">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="appearance-none block w-full px-3 py-2.5 border border-natural-border rounded-xl placeholder-forest-gray/50 focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm bg-natural-bg/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-forest-dark">Password</label>
              <div className="mt-1">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="appearance-none block w-full px-3 py-2.5 border border-natural-border rounded-xl placeholder-forest-gray/50 focus:outline-hidden focus:ring-2 focus:ring-sage-dark/20 focus:border-sage-dark text-sm bg-natural-bg/30"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-sage-dark hover:bg-sage-medium focus:outline-hidden transition-all cursor-pointer items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>Please wait...</>
                ) : isLogin ? (
                  <>
                    <LogIn className="w-4 h-4" /> Sign In
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" /> Start Onboarding
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Demo Access buttons */}
          <div className="mt-6 border-t border-natural-border pt-6" id="demo-options">
            <p className="text-center text-[10px] font-extrabold text-sage-medium mb-3 tracking-wider uppercase">
              Immediate Demo Modes
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleDemoLogin}
                className="flex flex-col items-center justify-center p-3 bg-sage-light/30 hover:bg-sage-light/60 border border-natural-border rounded-2xl text-center transition-all cursor-pointer group"
                id="demo-preset-btn"
              >
                <Sparkles className="w-4 h-4 text-sage-dark mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-forest-dark">Aarav (Student Demo)</span>
                <span className="text-[10px] text-sage-medium">Pre-loaded meals &amp; progress</span>
              </button>

              <button
                onClick={handleNewOnboarding}
                className="flex flex-col items-center justify-center p-3 bg-sage-light/10 hover:bg-sage-light/30 border border-natural-border rounded-2xl text-center transition-all cursor-pointer group"
                id="demo-new-onboard-btn"
              >
                <ArrowRight className="w-4 h-4 text-sage-medium mb-1 group-hover:translate-x-1 transition-transform" />
                <span className="text-xs font-bold text-forest-dark">New Onboarding</span>
                <span className="text-[10px] text-forest-gray">Calculate custom targets</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
