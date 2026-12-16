'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '../lib/supabase/client';
import AuthLayout from './AuthLayout';

export default function AuthForm({ mode = 'login' }) {
  const router = useRouter();
  const [theme, setTheme] = useState('sage');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('kalvi-theme');
      if (saved) setTheme(saved);
    } catch {}
  }, []);

  const supabase = createClient();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    if (mode === 'register') {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!agreed) {
        setError('Please accept the Terms and Privacy Policy to continue.');
        return;
      }
    }

    if (!supabase) {
      setError('Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login' || mode === 'owner') {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        router.push(mode === 'owner' ? '/admin' : '/dashboard');
        router.refresh();
      } else if (mode === 'register') {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
          },
        });
        if (signUpError) throw signUpError;
        setMessage('Registration successful! Please check your email to verify your student account.');
      } else if (mode === 'forgot') {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) throw resetError;
        setMessage('Password recovery link sent! Check your inbox.');
      } else if (mode === 'reset') {
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;
        setMessage('Password updated! Redirecting to login...');
        setTimeout(() => router.push('/login'), 1500);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleMagicLink() {
    if (!supabase || !email) {
      setError('Please enter your email address first.');
      return;
    }
    setLoading(true);
    setError('');
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard` },
    });
    setLoading(false);
    if (otpError) setError(otpError.message);
    else setMessage('Magic login link sent to your email!');
  }

  async function handleGoogleOAuth() {
    if (!supabase) return;
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/dashboard` },
    });
  }

  const titles = {
    login: { eyebrow: 'STUDENT PORTAL', title: 'Welcome back, Learner.', sub: 'Sign in to track your daily quizzes, bookmarks and learning progress.' },
    register: { eyebrow: 'STUDENT REGISTRATION', title: 'Create your account', sub: 'Join KALVI to save your quiz scores and Thirukkural bookmarks.' },
    forgot: { eyebrow: 'ACCOUNT RECOVERY', title: 'Forgot password', sub: 'Enter your email and we will send you a recovery link.' },
    reset: { eyebrow: 'SECURITY', title: 'Set new password', sub: 'Choose a strong password for your KALVI account.' },
    owner: { eyebrow: 'AUTHORIZED ACCESS', title: 'Welcome, Owner.', sub: 'Sign in to your KALVI Admin Studio.' },
  };
  const info = titles[mode] || titles.login;

  const inputStyle = {
    width: '100%',
    height: '48px',
    padding: '0 14px',
    borderRadius: '10px',
    border: '1px solid rgba(0,0,0,0.16)',
    background: '#ffffff',
    color: '#1c2b22',
    fontSize: '0.95rem',
  };

  return (
    <AuthLayout theme={theme}>
      <div style={{ marginBottom: '24px' }}>
        <span className="eyebrow" style={{ display: 'block', marginBottom: '8px' }}>{info.eyebrow}</span>
        <h1 style={{ fontSize: '1.85rem', fontWeight: 700, marginBottom: '6px' }}>{info.title}</h1>
        <p style={{ opacity: 0.8, fontSize: '0.95rem' }}>{info.sub}</p>
      </div>

      {error && (
        <div className="feedback" role="alert" style={{ borderColor: '#c94a4a', marginBottom: '16px' }}>
          <strong>Error:</strong> {error}
        </div>
      )}
      {message && (
        <div className="feedback" role="status" style={{ marginBottom: '16px' }}>
          <strong>Success:</strong> {message}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
        {mode === 'register' && (
          <label style={{ display: 'grid', gap: '6px' }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Full name</span>
            <input style={inputStyle} type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Sangeetha V" />
          </label>
        )}

        {mode !== 'reset' && (
          <label style={{ display: 'grid', gap: '6px' }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Email address</span>
            <input style={inputStyle} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </label>
        )}

        {(mode === 'login' || mode === 'register' || mode === 'reset' || mode === 'owner') && (
          <label style={{ display: 'grid', gap: '6px' }}>
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{mode === 'reset' ? 'New password' : 'Password'}</span>
            <div style={{ position: 'relative' }}>
              <input
                style={{ ...inputStyle, paddingRight: '64px' }}
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#1f3d2b',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>
        )}

        {mode === 'register' && (
          <>
            <label style={{ display: 'grid', gap: '6px' }}>
              <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Confirm password</span>
              <input
                style={inputStyle}
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
              />
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span>I agree to the Terms of Service and Privacy Policy.</span>
            </label>
          </>
        )}

        {(mode === 'login' || mode === 'owner') && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Link href="/forgot-password" className="text-link" style={{ fontSize: '0.86rem' }}>
              Forgot password?
            </Link>
          </div>
        )}

        <button className="primary" type="submit" disabled={loading} style={{ width: '100%', height: '48px', justifyContent: 'center' }}>
          {loading
            ? 'Please wait…'
            : mode === 'register'
              ? 'Create account'
              : mode === 'forgot'
                ? 'Send recovery link'
                : mode === 'reset'
                  ? 'Update password'
                  : mode === 'owner'
                    ? 'Sign in securely →'
                    : 'Sign in →'}
        </button>
      </form>

      {mode === 'login' && (
        <div style={{ display: 'grid', gap: '10px', marginTop: '14px' }}>
          <button type="button" className="chip" onClick={handleMagicLink} disabled={loading} style={{ width: '100%', height: '44px', textAlign: 'center' }}>
            Email me a magic login link
          </button>
          <button type="button" className="chip" onClick={handleGoogleOAuth} disabled={loading} style={{ width: '100%', height: '44px', textAlign: 'center' }}>
            Continue with Google
          </button>
        </div>
      )}

      <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid rgba(0,0,0,0.08)', display: 'flex', justifyContent: 'center', gap: '16px', fontSize: '0.88rem' }}>
        {mode === 'login' && <Link href="/register" className="text-link">Create account</Link>}
        {mode === 'register' && <Link href="/login" className="text-link">Already have an account? Sign in</Link>}
        {mode === 'owner' && (
          <>
            <Link href="/login" className="text-link">Student login</Link>
            <span>·</span>
            <Link href="/" className="text-link">Return to homepage</Link>
          </>
        )}
        {(mode === 'forgot' || mode === 'reset') && <Link href="/login" className="text-link">Back to student login</Link>}
      </div>
    </AuthLayout>
  );
}
