import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';

// Define types for our data
type Product = {
  id: number;
  name: string;
  image: string;
  category: string;
};

// Mock data for products
const mockProducts: Product[] = [
  {
    id: 1,
    name: 'Red Summer Dress',
    image: 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    category: 'Dresses'
  },
  {
    id: 2,
    name: 'Elegant Blue Dress',
    image: '/images/dress1.jpg',
    category: 'Dresses'
  },
  {
    id: 3,
    name: 'Casual Blue Shirt',
    image: '/images/shirt.jpg',
    category: 'Dresses'
  },
  {
    id: 4,
    name: 'Classic White Shirt',
    image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    category: 'Tops'
  },
  {
    id: 5,
    name: 'Slim Fit Jeans',
    image: '/images/jeans.jpg',
    category: 'Bottoms'
  },
  {
    id: 6,
    name: 'Western Dress',
    image: '/images/dress.jpg',
    category: 'Top'
  },
  {
    id: 7,
    name: 'Salwar',
    image: '/images/salwar.jpg',
    category: 'Outerwear'
  },
  {
    id: 8,
    name: 'Classic Polo T-Shirt',
    image: '/images/polo.webp',
    category: 'Footwear'
  },
];

const Favourites: React.FC = () => {
  const navigate = useNavigate();
  const [favourites, setFavourites] = useState<number[]>([1, 2, 3, 4, 5, 6, 7, 8]);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const toggleFavourite = (productId: number) => {
    const isFavourite = favourites.includes(productId);
    let updatedFavourites: number[];

    if (isFavourite) {
      updatedFavourites = favourites.filter(id => id !== productId);
      setToastMessage('Removed from Favourites');
    } else {
      updatedFavourites = [...favourites, productId];
      setToastMessage('Added to Favourites');
    }

    setFavourites(updatedFavourites);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleTryNow = (product: Product) => {
    // Navigate with state to pre-select item
    navigate(`/virtual-try-on`, { state: { selectedItem: product } });
  };

  const favouriteProducts = mockProducts.filter(product => favourites.includes(product.id));

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans overflow-x-hidden relative">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] rounded-full bg-pink-200 blur-[100px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full bg-blue-200 blur-[100px] animate-pulse delay-700" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center justify-center p-3 bg-white/50 backdrop-blur-md rounded-2xl mb-4 shadow-sm border border-white/60">
            <Heart className="w-6 h-6 text-pink-500 fill-pink-500 mr-2" />
            <span className="font-semibold text-gray-800">Your Collection</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 tracking-tight">
            Saved Favourites
          </h1>
          <p className="text-lg text-gray-500 max-w-lg mx-auto">
            {favouriteProducts.length} {favouriteProducts.length === 1 ? 'item' : 'items'} ready for your virtual fitting session.
          </p>
        </motion.header>

        {/* Content Grid */}
        <AnimatePresence mode='wait'>
          {favouriteProducts.length === 0 ? (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6 text-gray-400">
                <ShoppingBag size={40} />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Your wardrobe is empty</h3>
              <p className="text-gray-500 mb-8 max-w-md text-center">
                Explore our collection and save items you love to verify how they look on you later.
              </p>
              <button
                onClick={() => navigate('/virtual-try-on')}
                className="px-8 py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-black transition-all shadow-lg hover:shadow-xl hover:scale-105 flex items-center gap-2"
              >
                Start Browsing <ArrowRight size={18} />
              </button>
            </motion.div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
            >
              <AnimatePresence>
                {favouriteProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    className="group bg-white/40 backdrop-blur-xl border border-white/50 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300"
                  >
                    {/* Produc Image */}
                    <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />

                      {/* Overlay Gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                      {/* Favourite Button */}
                      <motion.button
                        whileTap={{ scale: 0.8 }}
                        onClick={() => toggleFavourite(product.id)}
                        className="absolute top-3 right-3 p-2.5 bg-white/90 backdrop-blur-md rounded-full shadow-lg hover:bg-white transition-colors z-10"
                      >
                        <Heart className="w-5 h-5 text-pink-500 fill-pink-500" />
                      </motion.button>

                      {/* Quick Category Tag */}
                      <span className="absolute bottom-3 left-3 px-3 py-1 bg-black/40 backdrop-blur-md text-white text-xs font-medium rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0">
                        {product.category}
                      </span>
                    </div>

                    {/* Info & Action */}
                    <div className="p-5">
                      <h3 className="text-lg font-bold text-gray-800 mb-1 truncate">{product.name}</h3>
                      <p className="text-sm text-gray-500 mb-4">{product.category}</p>

                      <button
                        onClick={() => handleTryNow(product)}
                        className="w-full py-3 bg-white border border-gray-200 text-gray-800 rounded-xl font-medium hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-all flex items-center justify-center gap-2 group/btn"
                      >
                        <Sparkles size={18} className="text-purple-500 group-hover/btn:text-white transition-colors" />
                        Try On Now
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Custom Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-10 left-1/2 bg-gray-900/90 backdrop-blur-md text-white px-6 py-3 rounded-full shadow-2xl z-50 flex items-center gap-3 border border-white/10"
          >
            <div className="w-2 h-2 rounded-full bg-pink-500" />
            <span className="font-medium">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Favourites;