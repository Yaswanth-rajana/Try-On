import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring, useInView, AnimatePresence } from 'framer-motion';
import { ImageComparisonSlider } from '../../components/ui/ImageComparisonSlider';
import { CountUp } from '../../components/ui/CountUp';
import {
  Camera,
  ShoppingBag,
  Sparkles,
  Play,
  Star,
  Mail,
  Instagram,
  Youtube,
  MessageCircle,
  ChevronDown,
  ArrowRight,
  UserPlus,
  Zap,
  Shield,
  Smartphone,
  Users,
  BarChart,
  CheckCircle,
  ChevronRight,
  Twitter,
  Linkedin,
  Facebook,
  Heart
} from 'lucide-react';
import { Button } from '../../components/ui';
import {
  FEATURED_PRODUCTS,
  TESTIMONIALS,
  BENEFITS,
  FEATURES,
  HOW_IT_WORKS_STEPS,
  STATS,
  FOOTER_LINKS
} from '../../constants';




const LandingPage = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [user, setUser] = React.useState<any>(null);

  React.useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  const handleTryNow = () => {
    if (user) {
      navigate('/virtual-try-on');
    } else {
      navigate('/login');
    }
  };

  const handleSignIn = () => {
    if (user) {
      navigate('/virtual-try-on');
    } else {
      navigate('/login');
    }
  };

  const handleGetStarted = () => {
    if (user) {
      navigate('/virtual-try-on');
    } else {
      navigate('/signup');
    }
  };

  const handleStartFreeTrial = () => {
    navigate('/signup?plan=free-trial');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-sm z-50 border-b border-neutral-100">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Camera className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-neutral-900">TryOn</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <button onClick={() => scrollToSection('home')} className="text-neutral-700 hover:text-blue-600 transition-colors">
                Home
              </button>
              <button onClick={() => scrollToSection('features')} className="text-neutral-700 hover:text-blue-600 transition-colors">
                Features
              </button>
              <button onClick={() => scrollToSection('how-it-works')} className="text-neutral-700 hover:text-blue-600 transition-colors">
                How It Works
              </button>
              <button onClick={() => scrollToSection('collection')} className="text-neutral-700 hover:text-blue-600 transition-colors">
                Collection
              </button>
              <button onClick={() => scrollToSection('testimonials')} className="text-neutral-700 hover:text-blue-600 transition-colors">
                Testimonials
              </button>
              <button onClick={handleSignIn} className="text-neutral-700 hover:text-blue-600 transition-colors font-medium">
                {user ? 'Go to App' : 'Sign In'}
              </button>
              <Button
                onClick={handleGetStarted}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 transition-all duration-300 hover:rounded-full"
              >
                {user ? 'Try On Now' : 'Get Started'}
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:hidden mt-4 pb-4"
            >
              <div className="flex flex-col space-y-4">
                <button onClick={() => scrollToSection('home')} className="text-neutral-700 hover:text-blue-600 transition-colors py-2">
                  Home
                </button>
                <button onClick={() => scrollToSection('features')} className="text-neutral-700 hover:text-blue-600 transition-colors py-2">
                  Features
                </button>
                <button onClick={() => scrollToSection('how-it-works')} className="text-neutral-700 hover:text-blue-600 transition-colors py-2">
                  How It Works
                </button>
                <button onClick={() => scrollToSection('collection')} className="text-neutral-700 hover:text-blue-600 transition-colors py-2">
                  Collection
                </button>
                <button onClick={() => scrollToSection('testimonials')} className="text-neutral-700 hover:text-blue-600 transition-colors py-2">
                  Testimonials
                </button>
                <button onClick={handleSignIn} className="text-neutral-700 hover:text-blue-600 transition-colors py-2 font-medium">
                  {user ? 'Go to App' : 'Sign In'}
                </button>
                <Button
                  onClick={handleGetStarted}
                  className="bg-blue-600 hover:bg-blue-700 text-white w-full transition-all duration-300 hover:rounded-full"
                >
                  {user ? 'Try On Now' : 'Get Started'}
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/50" />
          <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-purple-200/30 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-[10%] left-[-5%] w-72 h-72 bg-blue-200/30 rounded-full blur-3xl animate-pulse delay-700" />
        </div>

        <div className="container relative z-10 mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="inline-block px-4 py-2 mb-6 bg-blue-50/80 backdrop-blur-sm border border-blue-100 rounded-full text-blue-700 font-medium text-sm">
                ✨ The Future of Online Shopping
              </div>
              <h1 className="text-5xl md:text-7xl font-bold text-neutral-900 mb-6 tracking-tight leading-tight">
                Try Before You Buy with{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                  Virtual Magic
                </span>
              </h1>
              <p className="text-xl text-neutral-600 mb-8 leading-relaxed max-w-lg">
                Experience fashion like never before. Our AI-powered virtual try-on lets you see exactly how clothes fit you—instantly and photorealistically.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  onClick={handleGetStarted}
                  className="bg-neutral-900 hover:bg-neutral-800 text-white px-8 py-4 text-lg rounded-full shadow-lg shadow-blue-500/20 transition-transform hover:scale-105"
                >
                  {user ? 'Try On Now' : 'Start Free Trial'}
                </Button>
                <Button
                  onClick={() => scrollToSection('demo')}
                  variant="outline"
                  className="px-8 py-4 text-lg border-2 border-neutral-200 text-neutral-700 hover:bg-neutral-50 rounded-full"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Watch Demo
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative perspective-1000"
            >
              <motion.div
                whileHover={{ rotateY: -5, rotateX: 5 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="relative bg-white/50 backdrop-blur-xl rounded-3xl p-4 shadow-2xl border border-white/50"
              >
                <img
                  src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&h=1000&fit=crop&auto=format&q=80"
                  alt="Virtual Try-On Demo"
                  className="w-full h-auto rounded-2xl shadow-sm"
                />

                {/* Floating UI Elements */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                  className="absolute top-8 right-[-20px] bg-white p-4 rounded-xl shadow-xl border border-neutral-100"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-neutral-900">AI Analysis</div>
                      <div className="text-xs text-neutral-500">Perfect Fit Match</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 }}
                  className="absolute bottom-8 left-[-20px] bg-white p-4 rounded-xl shadow-xl border border-neutral-100"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <ShoppingBag className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-neutral-900">Shop Confidence</div>
                      <div className="text-xs text-neutral-500">Reduce Returns</div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-neutral-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-900/40 via-neutral-900 to-neutral-900" />
        <div className="container relative z-10 mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat, index) => {
              // Extract numeric value and suffix using regex
              const match = stat.value.match(/^(\d+)(.*)$/);
              const numericValue = match ? parseInt(match[1]) : 0;
              const suffix = match ? match[2] : '';

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="text-center group"
                >
                  <div className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60 mb-2">
                    <CountUp to={numericValue} suffix={suffix} duration={2.5} />
                  </div>
                  <div className="text-neutral-400 font-medium tracking-wide">{stat.label}</div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-5xl font-bold text-neutral-900 mb-6">
              Why Choose TryOn?
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
              Experience the future of online shopping with our advanced features designed to help you find your perfect fit.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
                className="group relative bg-neutral-50 p-8 rounded-2xl border border-neutral-100 hover:border-blue-100 transition-all duration-300"
              >
                {/* Hover Spotlight Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50/0 via-blue-50/0 to-purple-50/0 opacity-0 group-hover:opacity-100 group-hover:from-blue-50/50 group-hover:to-purple-50/50 transition-opacity duration-500 rounded-2xl" />

                <div className="relative z-10">
                  <div className="w-14 h-14 bg-white rounded-xl shadow-sm flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <div className="text-blue-600">
                      {feature.icon === 'Zap' && <Zap className="w-7 h-7" />}
                      {feature.icon === 'Smartphone' && <Smartphone className="w-7 h-7" />}
                      {feature.icon === 'Users' && <Users className="w-7 h-7" />}
                      {feature.icon === 'BarChart' && <BarChart className="w-7 h-7" />}
                      {feature.icon === 'Shield' && <Shield className="w-7 h-7" />}
                      {feature.icon === 'Sparkles' && <Sparkles className="w-7 h-7" />}
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-neutral-900 mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-neutral-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
              Get started in four simple steps
            </p>
          </motion.div>

          <div className="relative grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Connecting Line (Desktop) */}
            <div className="hidden lg:block absolute top-[2.5rem] left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-blue-100 via-purple-100 to-blue-100 -z-10" />

            {HOW_IT_WORKS_STEPS.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="relative pt-8"
              >
                {/* Step Indicator */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white border-4 border-blue-50 z-10 flex items-center justify-center">
                  <div className="w-3 h-3 bg-blue-600 rounded-full" />
                </div>

                <div className="bg-white p-8 rounded-2xl shadow-sm border border-neutral-100 h-full hover:shadow-lg transition-shadow duration-300">
                  <div className="text-4xl font-bold text-blue-100/50 mb-4">{step.number}</div>
                  <h3 className="text-xl font-semibold text-neutral-900 mb-3">
                    {step.title}
                  </h3>
                  <p className="text-neutral-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Button
              onClick={handleGetStarted}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 text-lg"
            >
              Start Your Journey
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Demo Section (Video) */}
      <section id="demo" className="py-24 bg-gradient-to-b from-blue-50 to-white overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-neutral-900 mb-6">
              See the Magic in Action
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto mb-12">
              Watch how our AI technology instantly transforms your shopping experience with realistic virtual try-ons.
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            <div className="relative bg-black rounded-3xl shadow-2xl overflow-hidden aspect-video group">
              <video
                className="w-full h-full object-cover"
                controls
                poster="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1200&h=800&fit=crop"
              >
                <source src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>

              {/* Overlay Play Button (Hidden when playing - requiring JS logic usually, but here just a visual cue if not using default controls exclusively, relying on default controls for simplicity) */}
            </div>

            <div className="flex justify-center mt-12 gap-8 flex-wrap">
              {[
                "Real-time rendering",
                "Physics-based draping",
                "Lighting adaptation",
                "Size recommendation"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-neutral-700 font-medium bg-white px-4 py-2 rounded-full shadow-sm border border-neutral-100">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection */}
      <section id="collection" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">
              Featured Collection
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
              Discover trending styles perfect for virtual try-on
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURED_PRODUCTS.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300"
              >
                <div className="relative overflow-hidden aspect-square">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <button className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-blue-50">
                    <Heart className="w-5 h-5 text-neutral-600" />
                  </button>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                    {product.name}
                  </h3>
                  <Button
                    onClick={handleTryNow}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Try On Virtually
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Button
              onClick={() => navigate('/shop')}
              variant="outline"
              className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-4"
            >
              View All Products
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 bg-neutral-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-neutral-900 mb-4">
              What Our Users Say
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
              Join thousands of satisfied customers who love virtual try-on
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white p-8 rounded-xl shadow-sm"
              >
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-neutral-600 mb-6 italic">
                  "{testimonial.text}"
                </p>
                <div className="flex items-center">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full mr-4 object-cover"
                    onError={(e) => {
                      // Fallback for broken images
                      e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(testimonial.name)}&background=random`;
                    }}
                  />
                  <div>
                    <h4 className="font-semibold text-neutral-900">
                      {testimonial.name}
                    </h4>
                    <p className="text-sm text-neutral-500">
                      {testimonial.role}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose TryOn */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Why Choose TryOn?
            </h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Experience the future of online shopping with confidence
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {BENEFITS.map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-8 text-center"
              >
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <div className="text-white">
                    {benefit.icon === 'Sparkles' && <Sparkles className="w-8 h-8" />}
                    {benefit.icon === 'MessageCircle' && <Users className="w-8 h-8" />}
                    {benefit.icon === 'ShoppingBag' && <ShoppingBag className="w-8 h-8" />}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  {benefit.title}
                </h3>
                <p className="text-white/80">
                  {benefit.description}
                </p>
              </motion.div>
            ))}
          </div>

          {/* FIXED: Button now uses handleStartFreeTrial function */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Button
              onClick={handleStartFreeTrial}
              className="bg-blue-750 hover:bg-blue-800 text-white px-8 py-4 text-lg"
            >
              Start Your Free Trial
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-12"
            >
              <h2 className="text-3xl font-bold text-neutral-900 mb-4">
                Stay Updated
              </h2>
              <p className="text-neutral-600 mb-8">
                Subscribe to our newsletter for the latest features, style tips, and exclusive offers.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-6 py-3 rounded-lg border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3">
                  <Mail className="w-5 h-5 mr-2" />
                  Subscribe
                </Button>
              </div>
              <p className="text-sm text-neutral-500 mt-4">
                We respect your privacy. Unsubscribe at any time.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Partner Brands Marquee */}
      <section className="py-12 border-t border-neutral-100 bg-neutral-50/50 overflow-hidden">
        <p className="text-center text-sm font-semibold text-neutral-500 uppercase tracking-wider mb-8">Trusted by Leading Fashion Brands</p>

        <div className="relative flex overflow-x-hidden">
          {/* First container */}
          <div className="animate-marquee whitespace-nowrap flex items-center gap-16 px-8">
            {['Zara', 'Gucci', 'Louis Vuitton', 'Dior', 'Prada', 'Chanel', 'Hermès', 'Versace'].map((brand, i) => (
              <span key={i} className="text-3xl font-serif italic text-neutral-400 hover:text-neutral-600 transition-colors duration-300">{brand}</span>
            ))}
          </div>

          {/* Second container (Identical copy for seamless loop) */}
          <div className="absolute top-0 animate-marquee2 whitespace-nowrap flex items-center gap-16 px-8">
            {['Zara', 'Gucci', 'Louis Vuitton', 'Dior', 'Prada', 'Chanel', 'Hermès', 'Versace'].map((brand, i) => (
              <span key={i} className="text-3xl font-serif italic text-neutral-400 hover:text-neutral-600 transition-colors duration-300">{brand}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-900 text-white pt-16 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-5 gap-8 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold">TryOn</span>
              </div>
              <p className="text-neutral-400 mb-6 max-w-md">
                Revolutionizing online shopping with AI-powered virtual try-on technology. See it before you buy it.
              </p>
              <div className="flex space-x-4">
                <button aria-label="Instagram" className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors">
                  <Instagram className="w-5 h-5" />
                </button>
                <button aria-label="Twitter" className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-blue-500 transition-colors">
                  <Twitter className="w-5 h-5" />
                </button>
                <button aria-label="LinkedIn" className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors">
                  <Linkedin className="w-5 h-5" />
                </button>
                <button aria-label="Facebook" className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-blue-800 transition-colors">
                  <Facebook className="w-5 h-5" />
                </button>
              </div>
            </div>

            {FOOTER_LINKS.map((column, index) => (
              <div key={index}>
                <h4 className="font-semibold mb-6 text-lg">{column.title}</h4>
                <ul className="space-y-3">
                  {column.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <button
                        onClick={() => console.log(`Navigate to ${link.label}`)}
                        className="text-neutral-400 hover:text-white transition-colors text-left"
                      >
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-neutral-800 pt-8 text-center">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <p className="text-neutral-400">
                © 2025 TryOn. All rights reserved.
              </p>
              <div className="flex space-x-6">
                <button className="text-neutral-400 hover:text-white transition-colors">Privacy</button>
                <button className="text-neutral-400 hover:text-white transition-colors">Terms</button>
                <button className="text-neutral-400 hover:text-white transition-colors">Sitemap</button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;