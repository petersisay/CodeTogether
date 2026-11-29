import React, { useState, useEffect, useRef } from 'react';
import { X, Lock, Mail, User, Loader2, AlertCircle, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.jsx';
import LanguageSwitcher from './LanguageSwitcher.jsx';

export default function AuthModal({
  isOpen,
  initialMode = 'login', // 'login' | 'register'
  onClose,
  onAuthSuccess,
}) {
  const { t } = useLanguage();
  const [isLogin, setIsLogin] = useState(initialMode !== 'register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [gisLoaded, setGisLoaded] = useState(false);

  // Two-step Google onboarding state
  const [pendingGoogleAuth, setPendingGoogleAuth] = useState(null);
  const [signupUsername, setSignupUsername] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  // Direct registration state
  const [registerUsername, setRegisterUsername] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');

  const googleBtnRef = useRef(null);

  const defaultBackend = import.meta.env.DEV ? 'http://localhost:5000' : 'https://codetogether-v1fo.onrender.com';
  const backendUrl = import.meta.env.VITE_BACKEND_URL || defaultBackend;
  const googleClientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID ||
    '764795198689-41h522pnno7r3ifmb6im3iu12418m31f.apps.googleusercontent.com';

  // Synchronize initial mode when modal opens
  useEffect(() => {
    if (isOpen) {
      setIsLogin(initialMode !== 'register');
      setError('');
      setPendingGoogleAuth(null);
    }
  }, [isOpen, initialMode]);

  // Handle Google Credential Token from GIS
  const handleGoogleCredentialResponse = async (response) => {
    if (!response || !response.credential) {
      setError(t('auth.errors.googleFailed'));
      return;
    }

    setError('');
    setGoogleLoading(true);

    try {
      const verifyRes = await fetch(`${backendUrl}/api/auth/google/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) {
        throw new Error(verifyData.error || 'Google verification rejected by server');
      }

      if (verifyData.exists && verifyData.token) {
        localStorage.setItem('codetogether_token', verifyData.token);
        localStorage.setItem('codetogether_user', JSON.stringify(verifyData.user));
        onAuthSuccess?.(verifyData.user, verifyData.token);
        onClose?.();
        return;
      }

      setPendingGoogleAuth({
        credential: response.credential,
        email: verifyData.email,
        displayName: verifyData.displayName,
        avatar: verifyData.avatar,
        suggestedUsername: verifyData.suggestedUsername,
      });
      setSignupUsername(verifyData.suggestedUsername || '');
      setSignupPassword('');
    } catch (err) {
      console.error('[Google Auth Error]:', err);
      if (err.name === 'TypeError' && err.message?.toLowerCase().includes('fetch')) {
        setError('Unable to reach the backend server. The cloud server may be waking up—please wait a few seconds and try again.');
      } else {
        setError(err.message || 'Google authentication failed');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  // Complete registration for new verified Google user
  const handleCompleteGoogleRegistration = async (e) => {
    e?.preventDefault();
    setError('');

    const cleanUsername = signupUsername.trim();
    if (cleanUsername.length < 3) {
      setError(t('auth.errors.usernameMin3'));
      return;
    }

    if (cleanUsername.length > 30) {
      setError(t('auth.errors.usernameMax30'));
      return;
    }

    if (signupPassword && signupPassword.length < 6) {
      setError(t('auth.errors.passwordMin6'));
      return;
    }

    setLoading(true);

    try {
      const regRes = await fetch(`${backendUrl}/api/auth/google/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credential: pendingGoogleAuth.credential,
          username: cleanUsername,
          password: signupPassword || undefined,
        }),
      });

      const regData = await regRes.json();
      if (!regRes.ok) {
        throw new Error(regData.error || 'Registration failed');
      }

      localStorage.setItem('codetogether_token', regData.token);
      localStorage.setItem('codetogether_user', JSON.stringify(regData.user));

      onAuthSuccess?.(regData.user, regData.token);
      onClose?.();
    } catch (err) {
      console.error('[Registration Error]:', err);
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  // Initialize Google Identity Services button
  useEffect(() => {
    if (!isOpen || pendingGoogleAuth) return;

    let timerId;
    let attempts = 0;

    const setupGoogle = () => {
      attempts++;
      if (window.google?.accounts?.id && googleBtnRef.current) {
        try {
          window.google.accounts.id.initialize({
            client_id: googleClientId,
            callback: handleGoogleCredentialResponse,
            auto_select: false,
          });

          googleBtnRef.current.innerHTML = '';
          window.google.accounts.id.renderButton(googleBtnRef.current, {
            type: 'standard',
            theme: 'filled_blue',
            size: 'large',
            text: isLogin ? 'signin_with' : 'signup_with',
            shape: 'pill',
            logo_alignment: 'left',
            width: 320,
          });
          setGisLoaded(true);
        } catch (e) {
          console.warn('[GIS Setup Notice]:', e);
        }
      } else if (attempts < 15) {
        timerId = setTimeout(setupGoogle, 250);
      }
    };

    setupGoogle();

    return () => {
      if (timerId) clearTimeout(timerId);
    };
  }, [isOpen, googleClientId, isLogin, pendingGoogleAuth]);

  // Handle Direct User Registration (Username, Email, Password)
  const handleDirectRegister = async (e) => {
    e?.preventDefault();
    setError('');

    const cleanUsername = registerUsername.trim();
    const cleanEmail = registerEmail.trim();

    if (!cleanUsername || cleanUsername.length < 3) {
      setError(t('auth.errors.usernameMin3'));
      return;
    }

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please provide a valid email address');
      return;
    }

    if (!registerPassword || registerPassword.length < 6) {
      setError(t('auth.errors.passwordMin6'));
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${backendUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: cleanUsername,
          email: cleanEmail,
          password: registerPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      localStorage.setItem('codetogether_token', data.token);
      localStorage.setItem('codetogether_user', JSON.stringify(data.user));

      onAuthSuccess?.(data.user, data.token);
      onClose?.();
    } catch (err) {
      console.error('[Registration Error]:', err);
      if (err.name === 'TypeError' && err.message?.toLowerCase().includes('fetch')) {
        setError('Unable to reach the backend server. The cloud service may be waking up—please wait a few seconds and try again.');
      } else {
        setError(err.message || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  // Robust Google Sign-In & Sign-Up Click Handler
  const handleGoogleClick = () => {
    setError('');
    setGoogleLoading(true);

    // 1. Try Google Identity Services OAuth2 token client popup flow if available
    if (window.google?.accounts?.oauth2) {
      try {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: googleClientId,
          scope: 'email profile openid',
          callback: async (tokenResponse) => {
            if (tokenResponse.error) {
              setGoogleLoading(false);
              setError(`Google Sign-In: ${tokenResponse.error_description || tokenResponse.error}. You can also sign in or register with password below.`);
              return;
            }
            if (tokenResponse.access_token) {
              try {
                // Fetch user info with access token from Google
                const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                const profile = await userInfoRes.json();

                // Exchange verified profile with backend
                const authRes = await fetch(`${backendUrl}/api/auth/google/oauth`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    accessToken: tokenResponse.access_token,
                    profile,
                  }),
                });

                const authData = await authRes.json();
                if (!authRes.ok) {
                  throw new Error(authData.error || 'Google authentication rejected by server');
                }

                localStorage.setItem('codetogether_token', authData.token);
                localStorage.setItem('codetogether_user', JSON.stringify(authData.user));

                onAuthSuccess?.(authData.user, authData.token);
                onClose?.();
                return;
              } catch (err) {
                console.error('[Google OAuth API Error]:', err);
                setError(err.message || 'Google authentication failed. Please sign in with username and password.');
              } finally {
                setGoogleLoading(false);
              }
            }
          },
        });
        client.requestAccessToken({ prompt: 'select_account' });
        return;
      } catch (e) {
        console.warn('[GIS OAuth2 Popup Init Notice]:', e);
      }
    }

    // 2. Fallback to GIS prompt with notification diagnostics
    if (window.google?.accounts?.id) {
      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: handleGoogleCredentialResponse,
          auto_select: false,
        });

        window.google.accounts.id.prompt((notification) => {
          setGoogleLoading(false);
          if (notification.isNotDisplayed()) {
            const reason = notification.getNotDisplayedReason() || 'suppressed or domain unauthorized';
            console.warn('[GIS Prompt Not Displayed]:', reason);
            setError(
              `Google One Tap could not be displayed (${reason}). If on a deployed preview domain, add it to Authorized JavaScript Origins in Google Cloud Console, or use password sign-in below.`
            );
          } else if (notification.isSkippedMoment()) {
            const reason = notification.getSkippedReason() || 'dismissed';
            console.warn('[GIS Prompt Skipped]:', reason);
            setError(`Google prompt was skipped (${reason}). Please try again or use password sign-in below.`);
          }
        });
        return;
      } catch (err) {
        setGoogleLoading(false);
        setError('Google Sign-In initialization notice: ' + (err.message || 'Unknown error'));
        return;
      }
    }

    // 3. Fallback when Google script could not be loaded (e.g. adblocker)
    setGoogleLoading(false);
    setError(
      'Google Identity Services is currently unavailable (it may be blocked by your browser’s ad-blocker or privacy settings). Please use username and password below.'
    );
  };

  // Handle Returning User Password Sign-In
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError(t('auth.errors.enterUsernameOrEmail'));
      return;
    }

    if (password.length < 6) {
      setError(t('auth.errors.passwordMin6'));
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${backendUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      localStorage.setItem('codetogether_token', data.token);
      localStorage.setItem('codetogether_user', JSON.stringify(data.user));

      onAuthSuccess?.(data.user, data.token);
      onClose?.();
    } catch (err) {
      console.error('[Login Error]:', err);
      if (err.name === 'TypeError' && err.message?.toLowerCase().includes('fetch')) {
        setError('Unable to reach the backend server. The cloud service may be waking up—please wait a few seconds and try again.');
      } else {
        setError(err.message || 'Authentication failed');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{ zIndex: 9999 }}
      className="fixed inset-0 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className="w-full max-w-md rounded-2xl bg-[#0E1F4D] border border-blue-500/40 shadow-[0_0_50px_rgba(37,99,235,0.4)] overflow-hidden text-left animate-in fade-in zoom-in-95 duration-150 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-blue-800/40 bg-[#12255C]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#0E1F4D] border border-blue-500/50 p-0.5 shadow-sm flex items-center justify-center">
              <img src="/assets/logo.png" alt="CodeTogether Logo" className="w-full h-full object-contain rounded-md" />
            </div>
            <h3 className="text-base font-bold text-white">
              {pendingGoogleAuth
                ? t('auth.onboarding.title')
                : isLogin
                ? t('auth.signInTitle')
                : t('auth.signUpTitle')}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <button
              onClick={onClose}
              aria-label={t('common.close')}
              className="w-7 h-7 rounded-lg text-slate-400 hover:text-white hover:bg-blue-900/40 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        {!pendingGoogleAuth && (
          <div className="flex border-b border-blue-800/40 bg-[#0B1739] p-1.5 gap-1.5">
            <button
              type="button"
              id="tab-signin"
              onClick={() => {
                setIsLogin(true);
                setError('');
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isLogin
                  ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]'
                  : 'text-slate-400 hover:text-white hover:bg-blue-950/40'
              }`}
            >
              {t('auth.signInTab')}
            </button>
            <button
              type="button"
              id="tab-signup"
              onClick={() => {
                setIsLogin(false);
                setError('');
              }}
              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                !isLogin
                  ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]'
                  : 'text-slate-400 hover:text-white hover:bg-blue-950/40'
              }`}
            >
              {t('auth.signUpTab')}
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* VIEW A: STEP 2 - POST-GOOGLE VERIFICATION USERNAME SETUP */}
          {pendingGoogleAuth ? (
            <form onSubmit={handleCompleteGoogleRegistration} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center gap-3">
                {pendingGoogleAuth.avatar ? (
                  <img
                    src={pendingGoogleAuth.avatar}
                    alt={pendingGoogleAuth.displayName}
                    className="w-10 h-10 rounded-full border border-emerald-400/50 object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-emerald-800 text-white flex items-center justify-center font-bold text-sm">
                    {pendingGoogleAuth.displayName?.[0] || 'G'}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{t('auth.onboarding.verifiedEmail')}</span>
                  </div>
                  <p className="text-xs text-slate-300 truncate">{pendingGoogleAuth.email}</p>
                </div>
              </div>

              <div className="text-xs text-slate-400 leading-relaxed">
                {t('auth.onboarding.desc')}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t('auth.onboarding.usernameLabel')} <span className="text-sky-400">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    id="input-signup-username"
                    required
                    value={signupUsername}
                    onChange={(e) => setSignupUsername(e.target.value)}
                    placeholder={t('auth.onboarding.usernamePlaceholder')}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0B1739] border border-blue-700/50 focus:border-blue-400 text-xs text-white placeholder-slate-500 outline-none transition-colors"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  {t('auth.errors.usernameMin3')}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t('auth.onboarding.passwordLabel')}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    id="input-signup-password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder={t('auth.onboarding.passwordPlaceholder')}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0B1739] border border-blue-700/50 focus:border-blue-400 text-xs text-white placeholder-slate-500 outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingGoogleAuth(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-700 hover:border-slate-600 text-slate-400 hover:text-white text-xs font-medium cursor-pointer transition-colors"
                >
                  {t('auth.onboarding.cancelBtn')}
                </button>
                <button
                  type="submit"
                  id="btn-complete-signup"
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-medium text-xs shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
                >
                  {loading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <span>{t('auth.onboarding.completeBtn')}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : !isLogin ? (
            /* VIEW B: SIGN UP (GOOGLE OR DIRECT EMAIL/PASSWORD) */
            <div className="space-y-4 py-1">
              <div className="flex flex-col items-center justify-center pt-1 pb-1">
                {googleLoading ? (
                  <div className="w-full py-3 rounded-full bg-blue-900/40 border border-blue-600/50 flex items-center justify-center gap-2 text-sky-300 text-xs font-medium">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t('auth.verifyingGoogle')}</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center w-full">
                    <div ref={googleBtnRef} className="flex justify-center min-h-[44px]"></div>

                    {!gisLoaded && (
                      <button
                        type="button"
                        id="btn-google-signup"
                        onClick={handleGoogleClick}
                        className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-slate-100 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 shadow transition-all cursor-pointer hover:shadow-md active:scale-[0.99]"
                      >
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          />
                        </svg>
                        <span>{t('auth.googleSignUp')}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center my-2">
                <div className="flex-1 border-t border-blue-900/40"></div>
                <span className="px-3 text-[10px] text-slate-500 uppercase tracking-wider font-medium text-center">
                  {t('auth.orSignUpWith')}
                </span>
                <div className="flex-1 border-t border-blue-900/40"></div>
              </div>

              <form onSubmit={handleDirectRegister} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {t('auth.username')} <span className="text-sky-400">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      id="input-register-username"
                      required
                      value={registerUsername}
                      onChange={(e) => setRegisterUsername(e.target.value)}
                      placeholder={t('auth.usernamePlaceholder')}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0B1739] border border-blue-700/50 focus:border-blue-400 text-xs text-white placeholder-slate-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {t('auth.email')} <span className="text-sky-400">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="email"
                      id="input-register-email"
                      required
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      placeholder={t('auth.emailPlaceholder')}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0B1739] border border-blue-700/50 focus:border-blue-400 text-xs text-white placeholder-slate-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {t('auth.password')} <span className="text-sky-400">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      id="input-register-password"
                      required
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      placeholder={t('auth.passwordPlaceholder')}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0B1739] border border-blue-700/50 focus:border-blue-400 text-xs text-white placeholder-slate-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  id="btn-register-submit"
                  disabled={loading || googleLoading}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-medium text-xs shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
                >
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{loading ? t('common.loading') : t('auth.signUpBtn')}</span>
                </button>
              </form>

              <div className="pt-1 text-center">
                <button
                  type="button"
                  id="btn-toggle-to-signin"
                  onClick={() => {
                    setIsLogin(true);
                    setError('');
                  }}
                  className="text-xs text-sky-400 hover:underline cursor-pointer"
                >
                  {t('auth.alreadyHaveAccount')}
                </button>
              </div>
            </div>
          ) : (
            /* VIEW C: RETURNING USER SIGN IN */
            <div className="space-y-4">
              <div className="flex flex-col items-center justify-center pt-1 pb-1">
                {googleLoading ? (
                  <div className="w-full py-3 rounded-full bg-blue-900/40 border border-blue-600/50 flex items-center justify-center gap-2 text-sky-300 text-xs font-medium">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t('auth.signingInGoogle')}</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center w-full">
                    <div ref={googleBtnRef} className="flex justify-center min-h-[44px]"></div>

                    {!gisLoaded && (
                      <button
                        type="button"
                        id="btn-google-signin"
                        onClick={handleGoogleClick}
                        className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-slate-100 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 shadow transition-all cursor-pointer hover:shadow-md active:scale-[0.99]"
                      >
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          />
                        </svg>
                        <span>{t('auth.googleSignIn')}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center my-2">
                <div className="flex-1 border-t border-blue-900/40"></div>
                <span className="px-3 text-[10px] text-slate-500 uppercase tracking-wider font-medium text-center">
                  {t('auth.orPassword')}
                </span>
                <div className="flex-1 border-t border-blue-900/40"></div>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {t('auth.usernameOrEmail')}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      id="input-auth-email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('auth.usernameOrEmailPlaceholder')}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0B1739] border border-blue-700/50 focus:border-blue-400 text-xs text-white placeholder-slate-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {t('auth.password')}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      id="input-auth-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('auth.passwordPlaceholder')}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0B1739] border border-blue-700/50 focus:border-blue-400 text-xs text-white placeholder-slate-500 outline-none transition-colors"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  id="btn-auth-submit"
                  disabled={loading || googleLoading}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white font-medium text-xs shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
                >
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{loading ? t('common.loading') : t('auth.signInBtn')}</span>
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    id="btn-toggle-auth-mode"
                    onClick={() => {
                      setIsLogin(false);
                      setError('');
                    }}
                    className="text-xs text-sky-400 hover:underline cursor-pointer"
                  >
                    {t('auth.dontHaveAccount')}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
