import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, ArrowLeft, Check, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthService } from '../../services/auth';
import { useAuth } from '../../contexts/AuthContext';
import { useGoogleLogin, TokenResponse } from '@react-oauth/google';

// --- Sub-components (Reused pattern for consistency) ---
interface FloatingInputProps {
  id: string;
  name: string;
  type?: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  showPasswordToggle?: boolean;
  onTogglePassword?: () => void;
  isPasswordVisible?: boolean;
  delay?: number;
  autocomplete?: string;
}

const FloatingInput = ({
  id,
  name,
  type = 'text',
  label,
  value,
  onChange,
  error,
  showPasswordToggle = false,
  onTogglePassword,
  isPasswordVisible,
  delay = 0,
  autocomplete
}: FloatingInputProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = value.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="relative mb-8 group"
    >
      <input
        type={type}
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        autoComplete={autocomplete}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={`w-full bg-transparent border-b-2 py-3 px-1 text-gray-900 outline-none transition-all duration-300 font-medium
          ${error
            ? 'border-red-400'
            : isFocused || hasValue
              ? 'border-indigo-600'
              : 'border-gray-200 group-hover:border-gray-300'
          }`}
        placeholder=" "
      />
      <label
        htmlFor={id}
        className={`absolute left-1 transition-all duration-300 pointer-events-none
          ${isFocused || hasValue
            ? '-top-3 text-xs text-indigo-600 font-semibold'
            : 'top-3 text-gray-400 text-base'
          }`}
      >
        {label}
      </label>

      {showPasswordToggle && (
        <button
          type="button"
          onClick={onTogglePassword}
          className="absolute right-2 top-3 text-gray-400 hover:text-indigo-600 transition-colors"
        >
          {isPasswordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      )}

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="text-red-500 text-xs mt-1 font-medium"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Auto-logout when visiting login page
  React.useEffect(() => {
    AuthService.logout();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev: any) => ({ ...prev, [name]: undefined }));
  };

  const validateForm = () => {
    const newErrors: any = {};
    if (!formData.email) newErrors.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter a valid email';

    if (!formData.password) newErrors.password = 'Password is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Added state for 2FA
  const [show2FAInput, setShow2FAInput] = useState(false);
  const [userIdFor2FA, setUserIdFor2FA] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');

  const handle2FASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await AuthService.validate2FA(userIdFor2FA, twoFactorCode);
      setIsSuccess(true);
      setTimeout(() => navigate('/virtual-try-on'), 1500);
    } catch (error: any) {
      setErrors({ email: error.message || 'Invalid 2FA Code' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (show2FAInput) return handle2FASubmit(e);
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({}); // Clear previous errors

    try {
      const data = await AuthService.login(formData.email, formData.password);

      if (data.twoFactorRequired) {
        setUserIdFor2FA(data._id);
        setShow2FAInput(true);
        setIsLoading(false);
        return;
      }

      // Store token and user data
      // Backend returns flat structure for login: { _id, name, email, ... }
      const user = {
        _id: data._id,
        name: data.name,
        email: data.email,
        avatar: data.avatar,
        role: data.role
      };

      console.log('Login successful, updating context...', user);
      login(user);
      setIsSuccess(true);
      console.log('Scheduling navigation...');
      setTimeout(() => {
        console.log('Executing navigation to /virtual-try-on');
        navigate('/virtual-try-on');
      }, 1500);
    } catch (error: any) {
      console.error("Login Error:", error);
      setErrors({ email: error.message || 'Login failed. Please check your credentials.' });
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse: TokenResponse) => {
      try {
        setIsLoading(true);
        // Note: tokenResponse.access_token or id_token depending on flow.
        // Assuming implicit flow/auth-code flow which gives access_token/code.
        // Usually for backend verification we want id_token.
        // Default useGoogleLogin uses implicit flow (access_token).
        // Let's use the 'id_token' flow if possible or just pass the access_token and verify it via userInfo endpoint in backend...
        // ACTUALLY: google-auth-library verifyIdToken needs an ID Token.
        // Changing to flow: 'auth-code' is cleaner but requires backend exchange code for token.
        // OR easier: just use the default flow and fetch user info on frontend OR use onScriptLoadSuccess from old lib?
        // Wait, @react-oauth/google useGoogleLogin by default returns access_token.
        // To get id_token we can use flow: 'implicit' but that's deprecated?
        // Let's stick to standard flow and use the credential response if using <GoogleLogin/> or verify access token.
        // BUT, easiest way is just pass the access token to backend and backend uses it to fetch user info from Google's UserInfo endpoint instead of verifying ID token.
        // OR better: use `onSuccess` from `GoogleLogin` component (which returns credential - JWT).
        // BUT we want custom UI.
        // useGoogleLogin with `onSuccess` gives access_token.
        // Let's just pass the access_token to backend, and backend will use it to fetch profile.
        // Wait, my backend implementation expects `idToken`.
        // Let's change backend to verify access_token OR change frontend to get id_token.
        // Actually, easier: useGoogleLogin({ onSuccess: ... }) gives access_token.
        // We can request `id_token` by not requesting `access_type: offline` maybe?
        // Whatever, let's just make the backend fetch the user profile using the access token. It's robust.
        // REVISIT: My backend code uses `client.verifyIdToken`. This requires an ID Token (JWT).
        // useGoogleLogin returns `access_token` by default.
        // To get `id_token` with useGoogleLogin, we usually need the code flow or just use the <GoogleLogin> component.
        // BUT existing UI is custom.
        // Let's assume for now we use the `tokenResponse.access_token` and update backend to use that to fetch user info.
        // OR, simply use `flow: 'auth-code'` and handle code exchange.
        // Let's TRY to just use the access_token validation in backend. It's safer.
        // I WILL MODIFY BACKEND TO FETCH USER INFO VIA ACCESS TOKEN.
        // Store token and user data
        await AuthService.googleLogin(tokenResponse.access_token);

        // Store token and user data
        setIsSuccess(true);
        setTimeout(() => navigate('/virtual-try-on'), 1500);

      } catch (error: any) {
        console.error("Google Login Error:", error);
        setErrors({ email: 'Google login failed. Please try again.' });
        setIsSuccess(false);
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      setErrors({ email: 'Google login failed.' });
      setIsLoading(false);
    }
  });

  return (
    <div className="min-h-screen flex bg-white font-sans">


      {/* LEFT SIDE - FORM (Mirrored Layout) */}
      <div className="w-full lg:w-7/12 p-8 lg:p-16 xl:p-24 flex flex-col justify-center relative">
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/')}
          className="absolute top-8 left-8 flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </motion.button>

        <div className="max-w-md w-full mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-12"
          >
            <span className="text-indigo-600 font-semibold tracking-wider text-sm uppercase mb-2 block">Welcome Back</span>
            <h2 className="text-4xl font-serif text-gray-900 mb-3">Sign In</h2>
            <p className="text-gray-500">
              New here?{' '}
              <Link to="/signup" className="text-indigo-600 font-semibold hover:text-indigo-700 hover:underline">
                Create an account
              </Link>
            </p>
          </motion.div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-2">
              <FloatingInput
                id="email"
                name="email"
                type="email"
                label="Email Address"
                value={formData.email}
                onChange={handleInputChange}
                error={errors.email}
                delay={0.3}
              />

              <div className="relative">
                {show2FAInput ? (
                  <FloatingInput
                    id="2fa"
                    name="2fa"
                    type="text"
                    label="Authentication Code (2FA)"
                    value={twoFactorCode}
                    onChange={(e: any) => setTwoFactorCode(e.target.value)}
                    error={errors.email} // Use email error slot for general form error
                    delay={0.3}
                  />
                ) : (
                  <>
                    <FloatingInput
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      label="Password"
                      value={formData.password}
                      onChange={handleInputChange}
                      error={errors.password}
                      showPasswordToggle
                      onTogglePassword={() => setShowPassword(!showPassword)}
                      isPasswordVisible={showPassword}
                      delay={0.4}
                      autocomplete="current-password"
                    />
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.5 }}
                      className="absolute right-0 -bottom-6"
                    >
                      <Link to="/forgot-password" className="text-xs text-gray-500 hover:text-indigo-600 transition-colors">
                        Forgot Password?
                      </Link>
                    </motion.div>
                  </>
                )}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-12"
            >
              <button
                type="submit"
                disabled={isLoading || isSuccess}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`w-full h-14 rounded-full font-bold text-lg flex items-center justify-center gap-2 transition-all duration-300 relative overflow-hidden
                  ${isSuccess ? 'bg-green-500 text-white' : 'bg-gray-900 text-white hover:bg-black hover:shadow-xl'}`}
              >
                {isLoading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full"
                  />
                ) : isSuccess ? (
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex items-center gap-2"
                  >
                    <Check className="w-6 h-6" /> Welcome Back
                  </motion.div>
                ) : (
                  <>
                    <span>Sign In</span>
                    <motion.div
                      animate={{ x: isHovered ? 5 : 0 }}
                    >
                      <ArrowRight className="w-5 h-5" />
                    </motion.div>
                  </>
                )}
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-8 relative"
            >
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
              <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-400">Or continue with</span></div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="mt-8 grid grid-cols-2 gap-4"
            >
              <button
                type="button"
                onClick={() => googleLogin()}
                className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /></svg>
                <span className="text-gray-700 font-medium">Google</span>
              </button>
              <button type="button" className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors">
                <svg className="w-5 h-5 text-gray-900" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.82 2.3-1.28 3.28-.67 1.83 1.12 2.3 4.34 2.32 4.46-.03.02-2.48.92-2.52 3.61-.06 2.93 2.58 3.88 2.64 3.9-.22.68-.69 1.8-1.2 2.51-.83 1.14-1.74 1.7-2.6 1.75zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                </svg>
                <span className="text-gray-700 font-medium">Apple</span>
              </button>
            </motion.div>
          </form>
        </div>
      </div>

      {/* RIGHT SIDE - EDITORIAL VISUAL (Mirrored) */}
      <div className="hidden lg:flex w-5/12 relative overflow-hidden bg-gray-900">
        <motion.div
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 10, repeat: Infinity, repeatType: "reverse" }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=2074&auto=format&fit=crop')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        <div className="relative z-10 p-12 flex flex-col justify-end h-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h1 className="text-5xl font-serif text-white leading-tight mb-4">
              Access <br /> <span className="italic text-indigo-400">Your Wardrobe.</span>
            </h1>
            <p className="text-gray-300 text-lg mb-8 max-w-sm font-light">
              Your personal style archives, saved looks, and exclusive collections are waiting.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;