import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, MailCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';

function formatAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in window was closed before completing sign-in.';
    case 'auth/operation-not-allowed':
      return 'Email & password sign-in is not enabled yet in Firebase Console. Please use Google Sign-In or enable Email/Password under Authentication > Sign-in method.';
    default:
      return err instanceof Error ? err.message : 'Unable to sign in. Please try again.';
  }
}

export function SignInPage() {
  const {
    user,
    isAdmin,
    adminChecking,
    signInWithGoogle,
    signInWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = (location.state as { from?: string } | null)?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [resetMode, setResetMode] = useState(false);

  useEffect(() => {
    if (user && !adminChecking) {
      if (isAdmin && redirectTarget === '/admin') {
        navigate('/admin', { replace: true });
      }
    }
  }, [user, isAdmin, adminChecking, redirectTarget, navigate]);

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate(redirectTarget === '/admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    if (resetMode) {
      setLoading(true);
      try {
        await sendPasswordReset(email);
        setInfoMsg('Password reset link sent. Please check your inbox.');
        setResetMode(false);
      } catch (err) {
        setErrorMsg(formatAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      await signInWithEmail(email, password);
      navigate(redirectTarget === '/admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    try {
      await resendVerificationEmail();
      setInfoMsg('Verification email sent. Please check your inbox and sign in again.');
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    }
  };

  if (user && !adminChecking) {
    return (
      <div className="min-h-[75vh] bg-neutral-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white border border-neutral-200 rounded-2xl p-8 text-center space-y-5">
          <div className="flex justify-center">
            <BrandLogo variant="light" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#0B0B0D]">
              Signed in as {user.displayName || user.email}
            </h1>
            <p className="text-sm text-neutral-600">
              {user.email}
            </p>
          </div>

          {!user.emailVerified && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-left space-y-2">
              <p className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                <MailCheck className="w-4 h-4" />
                <span>Email verification pending</span>
              </p>
              <p className="text-xs text-amber-800">
                Please verify your email address via the link sent to your inbox.
              </p>
              <button
                type="button"
                onClick={handleResendVerification}
                className="text-xs font-semibold text-[#FF6B00] hover:underline cursor-pointer"
              >
                Resend verification email
              </button>
            </div>
          )}

          {infoMsg && (
            <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              {infoMsg}
            </p>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {isAdmin && (
              <Link
                to="/admin"
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors"
              >
                Open Admin Dashboard
              </Link>
            )}
            <Link
              to="/menu"
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#0B0B0D] hover:bg-neutral-800 text-white text-sm font-semibold transition-colors"
            >
              Browse Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-neutral-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-neutral-200 rounded-2xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-3">
            <BrandLogo variant="light" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B0B0D]">
            {resetMode ? 'Reset your password' : 'Sign in to your account'}
          </h1>
          <p className="text-sm text-neutral-600">
            {resetMode
              ? 'Enter your email address to receive a password reset link.'
              : 'Access your ZA SNACKS account with Google or email.'}
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed"
          >
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 leading-relaxed"
          >
            {infoMsg}
          </div>
        )}

        {!resetMode && (
          <>
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-sm font-semibold text-[#0B0B0D] transition-colors disabled:opacity-60 cursor-pointer min-h-[46px]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-neutral-200 w-full" />
              <span className="bg-white px-3 text-xs text-neutral-400 shrink-0">
                or sign in with email
              </span>
              <div className="border-t border-neutral-200 w-full" />
            </div>
          </>
        )}

        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="signin-email"
              className="block text-xs font-semibold text-neutral-700 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="signin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
            />
          </div>

          {!resetMode && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="signin-password"
                  className="block text-xs font-semibold text-neutral-700"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(true);
                    setErrorMsg('');
                    setInfoMsg('');
                  }}
                  className="text-xs font-medium text-[#FF6B00] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="signin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-300 text-sm focus:border-[#FF6B00] focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer min-h-[46px]"
          >
            <LogIn className="w-4 h-4" />
            <span>
              {loading
                ? 'Please wait...'
                : resetMode
                  ? 'Send Reset Link'
                  : 'Sign In'}
            </span>
          </button>

          {resetMode && (
            <button
              type="button"
              onClick={() => {
                setResetMode(false);
                setErrorMsg('');
              }}
              className="w-full text-xs font-medium text-neutral-600 hover:text-[#0B0B0D] py-1 cursor-pointer"
            >
              Back to Sign In
            </button>
          )}
        </form>

        <p className="text-center text-xs text-neutral-600 pt-2 border-t border-neutral-100">
          New to ZA SNACKS?{' '}
          <Link to="/register" className="font-semibold text-[#FF6B00] hover:underline">
            Create a customer account
          </Link>
        </p>
      </div>
    </div>
  );
}
