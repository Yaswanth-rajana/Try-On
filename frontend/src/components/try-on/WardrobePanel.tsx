import React from 'react';
import { motion } from 'framer-motion';
import { ImageIcon, Link as LinkIcon, X, Heart } from 'lucide-react';
import { ClothingItem } from '../../types';
import { CLOTHING_CATEGORIES } from '../../constants/clothing';

interface WardrobePanelProps {
    importedDresses: ClothingItem[];
    selectedClothing: ClothingItem | null;
    activeCategory: string;
    setActiveCategory: (category: string) => void;
    loadingClothing: boolean;
    favoriteIds: string[];
    onSelect: (item: ClothingItem) => void;
    onRemove: (id: string | number) => void;
    onToggleFavorite: (item: ClothingItem) => void;
    onOpenImport: () => void;
}

const WardrobePanel: React.FC<WardrobePanelProps> = ({
    importedDresses,
    selectedClothing,
    activeCategory,
    setActiveCategory,
    loadingClothing,
    favoriteIds,
    onSelect,
    onRemove,
    onToggleFavorite,
    onOpenImport
}) => {
    // Handle keyboard navigation for category buttons
    const handleCategoryKeyDown = (e: React.KeyboardEvent, catId: string) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setActiveCategory(catId);
        }
    };

    // Handle keyboard navigation for clothing items
    const handleItemKeyDown = (e: React.KeyboardEvent, item: ClothingItem) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(item);
        }
    };

    return (
        <motion.div
            className="w-full lg:w-[400px] flex flex-col gap-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
        >
            {/* Wardrobe Header */}
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-4 shadow-lg border border-white/50 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <span className="bg-blue-100 text-blue-600 p-2 rounded-lg"><ImageIcon size={20} /></span>
                    <div>
                        <h3 className="font-bold text-gray-800">Your Wardrobe</h3>
                        <p className="text-xs text-gray-500">
                            {activeCategory === 'all' ? 'All Items' : CLOTHING_CATEGORIES.find(c => c.id === activeCategory)?.label || activeCategory}
                        </p>
                    </div>
                </div>
                <button
                    onClick={onOpenImport}
                    className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition-colors focus:ring-2 focus:ring-blue-500 outline-none"
                    aria-label="Import New Item"
                    title="Import New Item"
                >
                    <LinkIcon size={20} />
                </button>
            </div>

            {/* Categories */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide" role="tablist" aria-label="Clothing Categories">
                {CLOTHING_CATEGORIES.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        onKeyDown={(e) => handleCategoryKeyDown(e, cat.id)}
                        role="tab"
                        aria-selected={activeCategory === cat.id}
                        aria-controls="wardrobe-items"
                        tabIndex={0}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all outline-none focus:ring-2 focus:ring-blue-500 ${activeCategory === cat.id
                            ? 'bg-gray-800 text-white shadow-md'
                            : 'bg-white/50 text-gray-600 hover:bg-white'
                            }`}
                    >
                        {cat.label}
                    </button>
                ))}
            </div>

            <div
                id="wardrobe-items"
                className="flex-1 bg-white/60 backdrop-blur-xl rounded-2xl p-4 shadow-lg border border-white/50 overflow-y-auto min-h-[400px]"
                role="tabpanel"
            >
                {loadingClothing ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" aria-label="Loading wardrobe..." />
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3">
                        {importedDresses.filter(item => activeCategory === 'all' || item.category === activeCategory).map((item) => (
                            <div
                                key={item.id}
                                onClick={() => onSelect(item)}
                                onKeyDown={(e) => handleItemKeyDown(e, item)}
                                role="button"
                                tabIndex={0}
                                aria-label={`Select ${item.name || 'item'}`}
                                className={`group relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer border-2 transition-all outline-none focus:ring-2 focus:ring-blue-500 ${selectedClothing?.id === item.id
                                    ? 'border-blue-500 shadow-xl'
                                    : 'border-dashed border-gray-300 hover:border-blue-300'
                                    }`}
                            >
                                <img
                                    src={item.image}
                                    alt={item.name || "Clothing Item"}
                                    className="w-full h-full object-cover bg-gray-50"
                                    onError={(e) => {
                                        const target = e.currentTarget;
                                        if (item.originalImageUrl && target.src !== item.originalImageUrl) {
                                            console.warn(`Failed to load transparent image for ${item.id}, falling back to original.`);
                                            target.src = item.originalImageUrl;
                                        } else {
                                            target.onerror = null;
                                            target.src = "https://placehold.co/400x600?text=Image+Unavailable";
                                        }
                                    }}
                                />

                                {/* Actions Container */}
                                <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all">
                                    {/* Delete Icon */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRemove(item.id);
                                        }}
                                        className="p-1.5 bg-white/80 rounded-full text-red-500 hover:bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                                        title="Remove"
                                        aria-label="Remove item"
                                    >
                                        <X size={16} />
                                    </button>

                                    {/* Favorite Icon */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onToggleFavorite(item);
                                        }}
                                        className={`p-1.5 rounded-full shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-pink-500 ${favoriteIds.includes(item.id.toString())
                                            ? 'bg-white text-pink-500'
                                            : 'bg-white/80 text-gray-400 hover:text-pink-500 hover:bg-white'
                                            }`}
                                        title={favoriteIds.includes(item.id.toString()) ? "Remove from favorites" : "Add to favorites"}
                                        aria-label={favoriteIds.includes(item.id.toString()) ? "Remove from favorites" : "Add to favorites"}
                                    >
                                        <Heart size={16} fill={favoriteIds.includes(item.id.toString()) ? "currentColor" : "none"} />
                                    </button>
                                </div>

                                {/* Selected Indicator */}
                                {selectedClothing?.id === item.id && (
                                    <div className="absolute top-2 left-2 bg-blue-500 w-3 h-3 rounded-full shadow-lg ring-2 ring-white" />
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default WardrobePanel;
