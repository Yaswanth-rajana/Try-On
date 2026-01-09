import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, ArrowLeft, Check, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthService } from '../../services/auth';
import { useGoogleLogin, TokenResponse } from '@react-oauth/google';

// --- Sub-components for cleaner code ---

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
  delay = 0
}: FloatingInputProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = value.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="relative mb-6 group"
    >
      <input
        type={type}
        id={id}
        name={name}
        value={value}
        onChange={onChange}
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

const PasswordStrength = ({ password }: { password: string }) => {
  if (!password) return null;

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*]/.test(password);
  const lengthScore = Math.min(password.length / 8, 1);

  const score = (hasLower ? 1 : 0) + (hasUpper ? 1 : 0) + (hasNumber ? 1 : 0) + (hasSpecial ? 1 : 0) + (lengthScore > 0.8 ? 1 : 0);
  const strength = Math.min((score / 5) * 100, 100);

  const getColor = () => {
    if (score <= 2) return 'bg-red-400';
    if (score <= 3) return 'bg-yellow-400';
    return 'bg-green-500';
  };

  const getText = () => {
    if (score <= 2) return 'Weak';
    if (score <= 3) return 'Medium';
    return 'Strong';
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="mb-6 -mt-2"
    >
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-gray-400">Strength check</span>
        <span className={`font-semibold ${getColor().replace('bg-', 'text-')}`}>{getText()}</span>
      </div>
      <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          className={`h-full ${getColor()}`}
          initial={{ width: 0 }}
          animate={{ width: `${strength}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <div className="flex gap-2 mt-2 text-[10px] text-gray-400">
        <span className={hasUpper ? 'text-green-600 font-bold' : ''}>• Uppercase</span>
        <span className={hasNumber ? 'text-green-600 font-bold' : ''}>• Number</span>
        <span className={hasSpecial ? 'text-green-600 font-bold' : ''}>• Symbol</span>
        <span className={password.length >= 8 ? 'text-green-600 font-bold' : ''}>• 8+ Chars</span>
      </div>
    </motion.div>
  );
};

const SignUpPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Auto-logout when visiting signup page
  React.useEffect(() => {
    AuthService.logout();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Please enter your full name';
    if (!formData.email) newErrors.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter a valid email';

    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 8) newErrors.password = 'Must be at least 8 characters';

    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords text do not match';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const data = await AuthService.signup(formData.email, formData.password, formData.fullName);

      // Store token and user data
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user', JSON.stringify(data));

      setIsSuccess(true);
      setTimeout(() => navigate('/virtual-try-on'), 1500);
    } catch (error) {
      console.error("Signup Error:", error);
      const errorMessage = error instanceof Error ? error.message : 'Signup failed. Please try again.';
      setErrors({ email: errorMessage });
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse: TokenResponse) => {
      try {
        setIsLoading(true);
        const loginResponse = await AuthService.googleLogin(tokenResponse.access_token);

        // Store token and user data
        localStorage.setItem('auth_token', loginResponse.token);
        localStorage.setItem('user', JSON.stringify(loginResponse));

        setIsSuccess(true);
        setTimeout(() => navigate('/virtual-try-on'), 1500);
      } catch (error: any) {
        console.error("Google Signup Error:", error);
        setErrors({ email: 'Google signup failed. Please try again.' });
        setIsSuccess(false);
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      setErrors({ email: 'Google signup failed.' });
      setIsLoading(false);
    }
  });

  return (
    <div className="min-h-screen flex bg-white font-sans">
      {/* LEFT SIDE - EDITORIAL VISUAL */}
      <div className="hidden lg:flex w-5/12 relative overflow-hidden bg-gray-900">
        <motion.div
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 10, repeat: Infinity, repeatType: "reverse" }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        <div className="relative z-10 p-12 flex flex-col justify-end h-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h1 className="text-5xl font-serif text-white leading-tight mb-4">
              Redefine <br /> <span className="italic text-indigo-400">Your Style.</span>
            </h1>
            <p className="text-gray-300 text-lg mb-8 max-w-sm font-light">
              Join the future of fashion. Experience virtual try-ons and curated collections tailored just for you.
            </p>

            {/* Social Proof */}
            <div className="flex items-center gap-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className={`w-10 h-10 rounded-full border-2 border-white bg-gray-300 bg-cover`}
                    style={{ backgroundImage: `url('https://i.pravatar.cc/100?img=${i + 10}')` }} />
                ))}
              </div>
              <div className="text-white text-sm">
                <span className="font-bold">10k+</span> Fashionistas <br /> joined this week
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* RIGHT SIDE - FORM */}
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
            className="mb-10"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h2>
            <p className="text-gray-500">
              Already a member?{' '}
              <Link to="/login" className="text-indigo-600 font-semibold hover:text-indigo-700 hover:underline">
                Log in
              </Link>
            </p>
          </motion.div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <FloatingInput
                id="fullName"
                name="fullName"
                label="Full Name"
                value={formData.fullName}
                onChange={handleInputChange}
                error={errors.fullName}
                delay={0.3}
              />

              <FloatingInput
                id="email"
                name="email"
                type="email"
                label="Email Address"
                value={formData.email}
                onChange={handleInputChange}
                error={errors.email}
                delay={0.4}
              />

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
                delay={0.5}
              />

              <PasswordStrength password={formData.password} />

              <FloatingInput
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                label="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                error={errors.confirmPassword}
                delay={0.6}
              />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="mt-8"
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
                    <Check className="w-6 h-6" /> Account Created
                  </motion.div>
                ) : (
                  <>
                    <span>Join Now</span>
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
              transition={{ delay: 0.8 }}
              className="mt-8 relative"
            >
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
              <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-400">Or continue with</span></div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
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
    </div>
  );
};

export default SignUpPage;