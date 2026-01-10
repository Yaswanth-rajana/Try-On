import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';
import { getClothingItems } from '../../services/clothingService';
import { userService } from '../../services/userService';
import { ClothingItem } from '../../types';
import { toast } from 'sonner';

const Favourites: React.FC = () => {
  const navigate = useNavigate();
  const [favourites, setFavourites] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavourites();
  }, []);

  const fetchFavourites = async () => {
    try {
      const favIds: string[] = await userService.getFavorites();

      // Parallel fetch: clothing items AND wardrobe items
      const [allItems, wardrobeItems] = await Promise.all([
        getClothingItems(),
        userService.getWardrobe()
      ]);

      // Format wardrobe items to match ClothingItem interface
      const formattedWardrobe: ClothingItem[] = wardrobeItems.map((item: any) => ({
        id: item._id, // Ensure this matches what is stored in favorites array
        name: item.name || 'Imported Item',
        category: item.category || 'imported',
        image: item.image,
        price: '0'
      }));

      // Merge both sources
      const unifiedClothingList = [...allItems, ...formattedWardrobe];

      // Filter favorites
      const favItems = unifiedClothingList.filter(item => favIds.includes(item.id.toString()));

      setFavourites(favItems);
    } catch (error) {
      console.error("Error fetching favorites", error);
      toast.error("Failed to load favorites");
    } finally {
      setLoading(false);
    }
  };

  const toggleFavourite = async (item: ClothingItem) => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      toast.error("Please login");
      return;
    }

    try {
      // Optimistic update
      const updatedFavorites = await userService.toggleFavorite(item.id.toString());

      // Update state based on actual backend response to be safe
      // Fetching all items again might be heavy, so we can just filter for now if we trust the toggle
      // But since toggle returns the list of IDs, we can filter our local favourites
      const newFavIds = updatedFavorites;
      setFavourites(prev => prev.filter(fav => newFavIds.includes(fav.id.toString())));

      toast.success("Removed from Favorites");
    } catch (error) {
      console.error("Error toggling favorite", error);
      toast.error("Failed to update favorite");
      // Revert is automatic if we rely on backend response, but for optimistic we might need to fetch again
      // For now, let's keep it simple and just rely on the toggle response
    }
  };

  const handleTryNow = (item: ClothingItem) => {
    navigate(`/virtual-try-on`, { state: { selectedItem: item } });
  };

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
            {favourites.length} {favourites.length === 1 ? 'item' : 'items'} ready for your virtual fitting session.
          </p>
        </motion.header>

        {/* Content Grid */}
        <AnimatePresence mode='wait'>
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" aria-label="Loading favorites..." />
            </div>
          ) : favourites.length === 0 ? (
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
                {favourites.map((product) => (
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
                        onClick={() => toggleFavourite(product)}
                        className="absolute top-3 right-3 p-2.5 bg-white/90 backdrop-blur-md rounded-full shadow-lg hover:bg-white transition-colors z-10 focus:outline-none focus:ring-2 focus:ring-pink-500"
                        title="Remove from favorites"
                        aria-label="Remove from favorites"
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
                      <h3 className="text-lg font-bold text-gray-800 mb-4 truncate">{product.name}</h3>


                      <button
                        onClick={() => handleTryNow(product)}
                        className="w-full py-3 bg-white border border-gray-200 text-gray-800 rounded-xl font-medium hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-all flex items-center justify-center gap-2 group/btn focus:outline-none focus:ring-2 focus:ring-purple-500"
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
    </div>
  );
};

export default Favourites;