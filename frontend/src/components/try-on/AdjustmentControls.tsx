import React from 'react';
import { Sliders, Layers, RotateCcw, Heart, Droplets } from 'lucide-react';
import { ClothingItem } from '../../types';

interface ClothingPosition {
    x: number;
    y: number;
    scale: number;
    rotation: number;
}

interface AdjustmentControlsProps {
    selectedClothing: ClothingItem;
    clothingPosition: ClothingPosition;
    adjustClothing: (type: keyof ClothingPosition, value: number) => void;
    resetAdjustment: () => void;
    toggleFavorite: (item: ClothingItem) => void;
    favoriteIds: string[];
    onToggleImageMode: () => void;
    blendMode: 'normal' | 'multiply';
    setBlendMode: (mode: 'normal' | 'multiply') => void;
}

const AdjustmentControls: React.FC<AdjustmentControlsProps> = ({
    selectedClothing,
    clothingPosition,
    adjustClothing,
    resetAdjustment,
    toggleFavorite,
    favoriteIds,
    onToggleImageMode,
    blendMode,
    setBlendMode
}) => {
    const isShowingOriginal = selectedClothing.image === selectedClothing.originalImageUrl;
    const hasAlternateImage = selectedClothing.originalImageUrl && selectedClothing.transparentImageUrl && selectedClothing.originalImageUrl !== selectedClothing.transparentImageUrl;

    return (
        <div className="w-[95%] max-w-xl mx-auto mb-4 bg-white/95 backdrop-blur-md rounded-2xl border border-gray-200 shadow-[0_8px_30px_rgb(0,0,0,0.12)] p-4 z-30 transition-all duration-300 transform">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                    <Sliders size={18} /> Adjust Fit
                </h3>
                <div className="flex gap-2">
                    {/* Toggle Original/Transparent */}
                    {hasAlternateImage && (
                        <button
                            onClick={onToggleImageMode}
                            className={`p-2 rounded-lg transition ${isShowingOriginal ? 'bg-blue-100 text-blue-600' : 'text-gray-500 hover:bg-gray-100'}`}
                            title={isShowingOriginal ? "Show Transparent" : "Show Original"}
                        >
                            <Layers size={18} />
                        </button>
                    )}

                    {/* Blend Mode Toggle (Multiply) */}
                    <button
                        onClick={() => setBlendMode(blendMode === 'normal' ? 'multiply' : 'normal')}
                        className={`p-2 rounded-lg transition ${blendMode === 'multiply' ? 'bg-purple-100 text-purple-600' : 'text-gray-500 hover:bg-gray-100'}`}
                        title={blendMode === 'multiply' ? "Disable Blend" : "Blend with Body (Multiply)"}
                    >
                        <Droplets size={18} />
                    </button>

                    <button onClick={resetAdjustment} className="p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition" title="Reset">
                        <RotateCcw size={16} />
                    </button>
                    <button
                        onClick={() => toggleFavorite(selectedClothing)}
                        className={`p-2 rounded-lg transition ${favoriteIds.includes(selectedClothing.id.toString()) ? 'text-pink-500 bg-pink-50' : 'text-gray-400 hover:bg-gray-100'}`}
                    >
                        <Heart size={18} fill={favoriteIds.includes(selectedClothing.id.toString()) ? "currentColor" : "none"} />
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                {/* X Position */}
                <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-gray-400 w-8">Pos X</span>
                    <input
                        type="range" min="-100" max="100" value={clothingPosition.x}
                        onChange={(e) => adjustClothing('x', parseInt(e.target.value))}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                </div>
                {/* Y Position */}
                <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-gray-400 w-8">Pos Y</span>
                    <input
                        type="range" min="-100" max="100" value={clothingPosition.y}
                        onChange={(e) => adjustClothing('y', parseInt(e.target.value))}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                </div>
                {/* Scale */}
                <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-gray-400 w-8">Size</span>
                    <input
                        type="range" min="0.5" max="1.5" step="0.05" value={clothingPosition.scale}
                        onChange={(e) => adjustClothing('scale', parseFloat(e.target.value))}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                </div>
            </div>
        </div>
    );
};

export default AdjustmentControls;
