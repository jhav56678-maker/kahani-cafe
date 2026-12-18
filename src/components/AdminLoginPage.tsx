import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { AdminUserProfile } from '../types/cafe.ts';
import { KahaniLogoMark } from './Navbar.tsx';

interface AdminLoginPageProps {
  needsSetup: boolean;
  envConfigured: boolean;
  onAuthenticated: (payload: { token: string; profile: AdminUserProfile }) => void;
  onBackToSite: () => void;
}

type AuthScreenMode = 'login' | 'setup' | 'forgot' | 'setup-success';

export function AdminLoginPage({
  needsSetup,
  envConfigured,
  onAuthenticated,
  onBackToSite,
}: AdminLoginPageProps) {
  const [mode, setMode] = useState<AuthScreenMode>(needsSetup ? 'setup' : 'login');
  const [name, setName] = useState('Cafe Administrator');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [recoveryKeyInput, setRecoveryKeyInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [issuedRecoveryKey, setIssuedRecoveryKey] = useState('');
  const [pendingSession, setPendingSession] = useState<{
    token: string;
    profile: AdminUserProfile;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        profile?: AdminUserProfile;
        error?: string;
      };
      if (!res.ok || !data.token || !data.profile) {
        setError(data.error || 'Unable to verify credentials.');
        return;
      }
      onAuthenticated({ token: data.token, profile: data.profile });
    } catch {
      setError('Connection error while verifying credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        profile?: AdminUserProfile;
        recoveryKey?: string;
        error?: string;
      };
      if (!res.ok || !data.token || !data.profile || !data.recoveryKey) {
        setError(data.error || 'Could not create administrator account.');
        return;
      }
      setIssuedRecoveryKey(data.recoveryKey);
      setPendingSession({ token: data.token, profile: data.profile });
      setMode('setup-success');
    } catch {
      setError('Network error during administrator setup.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotReset = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          recoveryKey: recoveryKeyInput.trim(),
          newPassword,
        }),
      });
      const data = (await res.json()) as {
        message?: string;
        recoveryKey?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || 'Could not reset password.');
        return;
      }
      setSuccessMsg(
        data.recoveryKey
          ? `${data.message} New Recovery Key: ${data.recoveryKey}`
          : data.message || 'Password updated. You may now sign in.'
      );
      setPassword('');
      setNewPassword('');
      setRecoveryKeyInput('');
    } catch {
      setError('Connection error while resetting password.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyRecovery = async () => {
    if (!issuedRecoveryKey) return;
    try {
      await navigator.clipboard.writeText(issuedRecoveryKey);
      setCopiedKey(true);
      window.setTimeout(() => setCopiedKey(false), 2500);
    } catch {
      // Clipboard blocked in restricted iframe fallback
    }
  };

  return (
    <div className="min-h-screen bg-[#1F1611] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-[#FFF8EF]">
        {/* Left Brand Panel */}
        <div className="lg:col-span-5 bg-[#30251F] text-[#FFF8EF] p-8 sm:p-10 flex flex-col justify-between">
          <div>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#D9A441] hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Kahani Cafe Website</span>
            </button>

            <div className="mt-10 flex items-center gap-3">
              <KahaniLogoMark className="w-11 h-11 shrink-0" />
              <div>
                <p className="font-heading text-xl font-bold tracking-tight text-white">
                  KAHANI CAFE
                </p>
                <p className="text-xs text-[#D9A441]">Content &amp; Operations Studio</p>
              </div>
            </div>

            <h1 className="mt-8 font-heading text-2xl sm:text-3xl font-bold text-white leading-snug">
              Welcome to Kahani Cafe Admin Panel.
            </h1>
            <p className="mt-4 text-sm text-[#FFF8EF]/80 leading-relaxed">
              Manage every page, header link, hero slide, menu item, gallery photo, customer review, reservation inquiry, and SEO setting from one unified dashboard—without touching code.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 space-y-3 text-xs text-[#FFF8EF]/75">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#D9A441] shrink-0" />
              <span>Server-verified authentication &amp; protected admin routes</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#D9A441] shrink-0" />
              <span>Instant live publishing to your Kahani Cafe website</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-white">
          {mode === 'setup' && (
            <form onSubmit={handleSetup} className="space-y-5 max-w-md w-full mx-auto">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8C4A27]">
                  First-Run Security Setup
                </p>
                <h2 className="font-heading text-2xl font-bold text-[#30251F] mt-1">
                  Claim Your Administrator Account
                </h2>
                <p className="text-sm text-[#30251F]/75 mt-1.5">
                  Create your private admin login credentials. Your password is encrypted on the server and locks this setup form automatically.
                </p>
              </div>

              {error && (
                <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="setup-name" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                  Administrator Name
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-[#5C3A21]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="setup-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Maya Verma"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="setup-email" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                  Admin Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#5C3A21]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="setup-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@kahanicafe.in"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="setup-password" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                  Create Password (minimum 8 characters)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#5C3A21]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="setup-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Choose a strong password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C3A21]/70 hover:text-[#5C3A21] p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl bg-[#5C3A21] text-white font-semibold text-sm shadow-md hover:bg-[#D9A441] hover:text-[#30251F] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Creating Admin Account...' : 'Create Admin Account & Continue'}
              </button>
            </form>
          )}

          {mode === 'setup-success' && pendingSession && (
            <div className="space-y-5 max-w-md w-full mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-[#2E3B30] text-[#E5B85B] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-heading text-2xl font-bold text-[#30251F]">
                  Admin Account Ready
                </h2>
                <p className="text-sm text-[#30251F]/80 mt-1.5">
                  Save this one-time Recovery Key in a safe place. You will need it if you ever reset a forgotten password.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#FFF8EF] border border-[#D9A441] flex items-center justify-between gap-3">
                <code className="font-mono text-base font-bold text-[#5C3A21] tracking-wider">
                  {issuedRecoveryKey}
                </code>
                <button
                  type="button"
                  onClick={handleCopyRecovery}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5C3A21] text-white text-xs font-medium hover:bg-[#30251F] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedKey ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAuthenticated(pendingSession)}
                className="w-full py-3.5 px-6 rounded-xl bg-[#D9A441] text-[#30251F] font-semibold text-sm shadow-md hover:bg-[#5C3A21] hover:text-white transition-colors cursor-pointer"
              >
                Enter Kahani Cafe Admin Dashboard
              </button>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-5 max-w-md w-full mx-auto">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8C4A27]">
                  Authorized Access Only
                </p>
                <h2 className="font-heading text-2xl font-bold text-[#30251F] mt-1">
                  Sign In to Dashboard
                </h2>
                <p className="text-sm text-[#30251F]/75 mt-1">
                  Enter your administrator email address and password to manage Kahani Cafe.
                </p>
              </div>

              {error && (
                <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                  {error}
                </div>
              )}

              {successMsg && (
                <div role="status" className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
                  {successMsg}
                </div>
              )}

              <div>
                <label htmlFor="login-email" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#5C3A21]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@kahanicafe.in"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#5C3A21]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C3A21]/70 hover:text-[#5C3A21] p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 text-xs sm:text-sm">
                <label className="inline-flex items-center gap-2 text-[#30251F]/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 accent-[#5C3A21] rounded"
                  />
                  <span>Remember Me</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setSuccessMsg('');
                    setMode('forgot');
                  }}
                  className="font-medium text-[#8C4A27] hover:text-[#5C3A21] hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl bg-[#5C3A21] text-white font-semibold text-sm shadow-md hover:bg-[#D9A441] hover:text-[#30251F] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Signing In...' : 'Sign In to Admin Panel'}
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotReset} className="space-y-5 max-w-md w-full mx-auto">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8C4A27]">
                  Account Recovery
                </p>
                <h2 className="font-heading text-2xl font-bold text-[#30251F] mt-1">
                  Reset Admin Password
                </h2>
                <p className="text-sm text-[#30251F]/75 mt-1">
                  {envConfigured
                    ? 'Your deployment uses server secret ADMIN_PASSWORD. Update the secret in Settings > Secrets.'
                    : 'Verify your administrator email and saved Recovery Key to set a new password.'}
                </p>
              </div>

              {error && (
                <div role="alert" className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                  {error}
                </div>
              )}

              {successMsg && (
                <div role="status" className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
                  {successMsg}
                </div>
              )}

              {!envConfigured && (
                <>
                  <div>
                    <label htmlFor="forgot-email" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                      Admin Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#5C3A21]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="forgot-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@kahanicafe.in"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="forgot-key" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                      Recovery Key (e.g. KC-XXXXXX-XXXXXX)
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-[#5C3A21]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="forgot-key"
                        type="text"
                        required
                        value={recoveryKeyInput}
                        onChange={(e) => setRecoveryKeyInput(e.target.value)}
                        placeholder="KC-XXXXXX-XXXXXX"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm text-[#30251F] font-mono focus:outline-none focus:border-[#5C3A21]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="forgot-newpass" className="block text-xs font-medium text-[#5C3A21] mb-1.5">
                      New Password (minimum 8 characters)
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#5C3A21]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="forgot-newpass"
                        type={showNewPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#FFF8EF]/70 border border-[#D8BFA3] text-sm text-[#30251F] focus:outline-none focus:border-[#5C3A21]"
                      />
                      <button
                        type="button"
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C3A21]/70 hover:text-[#5C3A21] p-1 cursor-pointer"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-6 rounded-xl bg-[#5C3A21] text-white font-semibold text-sm shadow-md hover:bg-[#D9A441] hover:text-[#30251F] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? 'Updating Password...' : 'Reset Password'}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('login');
                }}
                className="w-full py-2.5 text-xs font-medium text-[#5C3A21] hover:underline cursor-pointer"
              >
                Return to Sign In
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
