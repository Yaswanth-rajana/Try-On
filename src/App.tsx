import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, UserCircle, UserPlus } from 'lucide-react';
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
  ArrowRight
} from 'lucide-react';
import LoginPage from './components/LoginPage';
import SignUpPage from './components/SignUpPage';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import ResetPassword from './components/ResetPassword';
import VirtualTryOn from './components/VirtualTryOn';
import Favourites from './components/Favourites';
// import DressImportModal from './components/DressImportModal';
// import CartPage from './components/CartPage';
// import FashionCatalog from './components/FashionCatalog';
// import Profile from './components/Profile';

// Sample data
const featuredProducts = [
  {
    id: 1,
    name: "Classic White T-Shirt",
    // price: "$29.99",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=400&fit=crop&auto=format&q=80"
  },
  {
    id: 2,
    name: "Salwar",
    // price: "$89.99",
    image: "salwar.jpg"
  },
  {
    id: 3,
    name: "Jeans",
    // price: "$59.99",
    image: "jeans.jpg"
  },
  {
    id: 4,
    name: "Ethnic Dress",
    // price: "$129.99",
    image: "dress1.jpg"
  }
];

const testimonials = [
  {
    id: 1,
    name: "Sarah Johnson",
    role: "Fashion Blogger",
    image: "photo.avif",
    text: "Try On completely changed how I shop online. I can finally see exactly how clothes fit before buying!"
  },
  {
    id: 2,
    name: "Mike Chen",
    role: "Tech Enthusiast",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face&auto=format&q=80",
    text: "The AI technology is incredible. It's like having a personal stylist in my pocket!"
  },
  {
    id: 3,
    name: "Emma Davis",
    role: "Student",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&crop=face&auto=format&q=80",
    text: "No more returns! I can try everything virtually and only buy what I know will look great."
  }
];

const benefits = [
  {
    icon: <Sparkles className="w-8 h-8" />,
    title: "AI Fit Visualization",
    description: "See exactly how clothes fit your body type in real-time"
  },
  {
    icon: <MessageCircle className="w-8 h-8" />,
    title: "Personalized Experience",
    description: "Get recommendations tailored to your style and preferences"
  },
  {
    icon: <ShoppingBag className="w-8 h-8" />,
    title: "Shop with Confidence",
    description: "Reduce returns and make better purchasing decisions"
  }
];

function LandingPage() {
  const navigate = useNavigate();
  
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleTryNow = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&crop=center&auto=format&q=80')`,
          }}
        ></div>
        <div className="absolute inset-0 bg-black/60"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600/30 to-purple-600/30"></div>
        
        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              Try Before You Buy
              <span className="block text-primary-300">Instantly & Virtually!</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto">
              Try On lets you wear your favorite styles with AI-powered virtual try-on.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button 
                onClick={() => scrollToSection('demo')}
                className="btn-primary flex items-center gap-2"
              >
                <Play className="w-5 h-5" />
                Try Now
              </button>
              <button 
                onClick={() => scrollToSection('collection')}
                className="btn-secondary flex items-center gap-2"
              >
                Browse Collection
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
        
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        >
          <ChevronDown className="w-8 h-8 text-neutral-400 animate-bounce" />
        </motion.div>
      </section>

      {/* How It Works */}
      {/* Signup Section */}
      <section className="py-20 bg-neutral-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-neutral-800 mb-4">
              Get Started
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
              Create an account to unlock all features
            </p>
          </motion.div>

          <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-sm">
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-1">
                  Email address
                </label>
                <input
                  type="email"
                  id="email"
                  className="w-full px-4 py-3 rounded-lg border border-neutral-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  className="w-full px-4 py-3 rounded-lg border border-neutral-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                className="w-full btn-primary py-3 px-4"
              >
                Sign Up
              </button>
              <p className="text-center text-neutral-600">
                Already have an account? <a href="#" className="text-primary-600 hover:underline">Log in</a>
              </p>
            </motion.form>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-neutral-800 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
              Get started in just four simple steps
            </p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {[
              {
                step: "1",
                icon: <UserPlus className="w-12 h-12" />,
                title: "Create Account",
                description: "Sign up to save your preferences and try-ons"
              },
              {
                step: "2",
                icon: <Camera className="w-12 h-12" />,
                title: "Upload Your Photo",
                description: "Take a photo or turn on your webcam to get started"
              },
              {
                step: "3",
                icon: <ShoppingBag className="w-12 h-12" />,
                title: "Select Clothing",
                description: "Browse our collection and pick items you want to try"
              },
              {
                step: "4",
                icon: <Sparkles className="w-12 h-12" />,
                title: "See the Magic",
                description: "Watch AI instantly show you how the clothes fit"
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="relative mb-6">
                  <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="text-primary-600">
                      {item.icon}
                    </div>
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                    {item.step}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-neutral-800 mb-3">
                  {item.title}
                </h3>
                <p className="text-neutral-600">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Add CTA below the steps */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
            className="text-center mt-16"
          >
            <button 
              onClick={() => navigate('/signup')} 
              className="btn-primary px-8 py-4 text-lg"
            >
              Get Started - It's Free
            </button>
            <p className="text-neutral-500 mt-4">
              Already have an account? <a href="login" className="text-primary-600 font-medium">Log in</a>
            </p>
          </motion.div>
        </div>
      </section>

      {/* Featured Collection */}
      <section id="collection" className="py-20 bg-neutral-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-neutral-800 mb-4">
              Featured Collection
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
              Discover trending styles perfect for virtual try-on
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {featuredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="card overflow-hidden group"
              >
                <div className="relative overflow-hidden">
                  <img 
                    src={product.image} 
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-neutral-800 mb-2">
                    {product.name}
                  </h3>
                  <p className="text-primary-600 font-bold text-xl mb-4">
                    {/* {product.price} */}
                  </p>
                  <button 
                    onClick={handleTryNow}
                    className="btn-primary w-full"
                  >
                    Try On
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Try-On Demo */}
      <section id="demo" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="mb-12"
            >
              <h2 className="text-4xl md:text-5xl font-bold text-neutral-800 mb-4">
                See It in Action
              </h2>
              <p className="text-xl text-neutral-600">
                Watch how our AI transforms your shopping experience
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="bg-gradient-to-br from-primary-100 to-purple-100 rounded-3xl p-8 md:p-12">
                <div className="aspect-video bg-neutral-200 rounded-2xl flex items-center justify-center mb-6">
                  <div className="text-center">
                    <Play className="w-16 h-16 text-primary-500 mx-auto mb-4" />
                    <p className="text-neutral-600">Demo Video Coming Soon</p>
                  </div>
                </div>
                <button 
                  onClick={handleTryNow}
                  className="btn-primary text-lg px-8 py-4"
                >
                  Try It Yourself Now
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-neutral-50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-neutral-800 mb-4">
              What Our Users Say
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
              Join thousands of satisfied customers who love virtual try-on
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="card p-8"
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
                    loading="lazy"
                    className="w-12 h-12 rounded-full mr-4"
                  />
                  <div>
                    <h4 className="font-semibold text-neutral-800">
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

      {/* Why Try On */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-neutral-800 mb-4">
              Why Choose Try On?
            </h2>
            <p className="text-xl text-neutral-600 max-w-2xl mx-auto">
              Experience the future of online shopping
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <div className="text-primary-600">
                    {benefit.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-neutral-800 mb-3">
                  {benefit.title}
                </h3>
                <p className="text-neutral-600">
                  {benefit.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Email Signup */}
      <section className="py-20 gradient-bg">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto text-center text-white"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Stay in the Loop
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Get exclusive deals, new drops, and AI styling tips delivered to your inbox
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-6 py-3 rounded-full text-neutral-800 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <button className="bg-white text-primary-600 font-medium py-3 px-6 rounded-full hover:bg-neutral-100 transition-colors duration-300 flex items-center justify-center gap-2">
                <Mail className="w-5 h-5" />
                Subscribe
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <h3 className="text-2xl font-bold mb-4">Try On</h3>
              <p className="text-neutral-400 mb-6 max-w-md">
                Revolutionizing online shopping with AI-powered virtual try-on technology.
              </p>
                             <div className="flex gap-4">
                 <button className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors duration-300">
                   <Instagram className="w-5 h-5" />
                 </button>
                 <button className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors duration-300">
                   <Youtube className="w-5 h-5" />
                 </button>
               </div>
            </div>
            
                         <div>
               <h4 className="font-semibold mb-4">Navigation</h4>
               <ul className="space-y-2 text-neutral-400">
                 <li><button className="hover:text-white transition-colors duration-300 text-left">Home</button></li>
                 <li><button className="hover:text-white transition-colors duration-300 text-left">Shop</button></li>
                 <li><button className="hover:text-white transition-colors duration-300 text-left">Try-On</button></li>
                 <li><button className="hover:text-white transition-colors duration-300 text-left">FAQ</button></li>
                 <li><button className="hover:text-white transition-colors duration-300 text-left">Contact</button></li>
               </ul>
             </div>
            
                         <div>
               <h4 className="font-semibold mb-4">Legal</h4>
               <ul className="space-y-2 text-neutral-400">
                 <li><button className="hover:text-white transition-colors duration-300 text-left">Privacy Policy</button></li>
                 <li><button className="hover:text-white transition-colors duration-300 text-left">Terms of Service</button></li>
                 <li><button className="hover:text-white transition-colors duration-300 text-left">Cookie Policy</button></li>
               </ul>
             </div>
          </div>
          
          <div className="border-t border-neutral-800 mt-8 pt-8 text-center text-neutral-400">
            <p>&copy; 2025 Try On. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Floating Chatbot */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 2, duration: 0.5 }}
        className="fixed bottom-6 right-6 z-50"
      >
        <button className="w-14 h-14 bg-primary-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 flex items-center justify-center">
          <MessageCircle className="w-6 h-6" />
        </button>
      </motion.div>
    </div>
  );
}

function App() {
  
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/virtual-try-on" element={<VirtualTryOn />} />
        <Route path="/favorites" element={<Favourites />} />
        {/* <Route path="/cart" element={<CartPage />} /> */}
        {/* <Route path="/dress-import" element={<DressImportModal />} /> */}
        {/* <Route path="/fashion-catalog" element={<FashionCatalog />} /> */}
        {/* <Route path="/profile" element={<Profile />} /> */}
      </Routes>
    </Router>
  );
}

export default App;
