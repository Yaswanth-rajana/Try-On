import React, { RefObject } from 'react';
import Webcam from 'react-webcam';
import { motion } from 'framer-motion';
import { Camera, Upload, FlipHorizontal, Eye, Clock, X, Sparkles } from 'lucide-react';
import { ClothingItem } from '../../types';
import AdjustmentControls from './AdjustmentControls';

interface ClothingPosition {
    x: number;
    y: number;
    scale: number;
    rotation: number;
}

interface TryOnCanvasProps {
    userImage: string | null;
    processedImage: string | null;
    inputMethod: 'camera' | 'upload' | null;
    isLoading: boolean;
    mirrored: boolean;
    showOriginal: boolean;

    webcamRef: RefObject<Webcam | null>;
    canvasRef: RefObject<HTMLCanvasElement | null>;
    fileInputRef: RefObject<HTMLInputElement | null>;

    onCameraCapture: () => void;
    onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onSetInputMethod: (method: 'camera' | 'upload' | null) => void;
    onSetMirrored: (mirrored: boolean) => void;
    onSetShowOriginal: (show: boolean) => void;
    onSaveToHistory: () => void;
    onSaveSnapshot: () => void;
    onReset: () => void;

    // Adjustment Props (Nested here since it floats on top of canvas)
    selectedClothing: ClothingItem | null;
    clothingPosition: ClothingPosition;
    adjustClothing: (type: keyof ClothingPosition, value: number) => void;
    resetAdjustment: () => void;
    toggleFavorite: (item: ClothingItem) => void;
    favoriteIds: string[];
    onToggleImageMode: () => void;
    blendMode: 'normal' | 'multiply';
    setBlendMode: (mode: 'normal' | 'multiply') => void;

    isLive: boolean;
    onToggleLive: () => void;
    onGenerateAI: () => void;
}

const TryOnCanvas: React.FC<TryOnCanvasProps> = ({
    userImage,
    processedImage,
    inputMethod,
    isLoading,
    mirrored,
    showOriginal,
    webcamRef,
    canvasRef,
    fileInputRef,
    onCameraCapture,
    onFileUpload,
    onSetInputMethod,
    onSetMirrored,
    onSetShowOriginal,
    onSaveToHistory,
    onSaveSnapshot,
    onReset,
    selectedClothing,
    clothingPosition,
    adjustClothing,
    resetAdjustment,
    toggleFavorite,
    favoriteIds,

    onToggleImageMode,
    blendMode,

    setBlendMode,
    isLive,
    onToggleLive,
    onGenerateAI
}) => {
    return (
        <motion.div
            className="flex-1 bg-white/40 backdrop-blur-xl border border-white/50 rounded-3xl shadow-2xl relative overflow-hidden flex flex-col"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
        >
            {/* Toolbar - Top */}
            <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-start pointer-events-none">
                <div className="flex gap-2 pointer-events-auto">
                    {inputMethod && (
                        <>
                            <button
                                onClick={() => onSetMirrored(!mirrored)}
                                className={`p-3 rounded-full backdrop-blur-md transition-all shadow-lg border border-white/40 ${mirrored ? 'bg-blue-500 text-white' : 'bg-white/80 text-gray-700 hover:bg-white'}`}
                                title="Flip Horizontal"
                            >
                                <FlipHorizontal size={20} />
                            </button>
                            <button
                                onMouseDown={() => onSetShowOriginal(true)}
                                onMouseUp={() => onSetShowOriginal(false)}
                                onMouseLeave={() => onSetShowOriginal(false)}
                                className="p-3 bg-white/80 text-gray-700 rounded-full backdrop-blur-md hover:bg-white transition-all shadow-lg border border-white/40 active:scale-95"
                                title="Hold to compare"
                            >
                                <Eye size={20} />
                            </button>
                        </>
                    )}
                </div>

                <div className="flex gap-2 pointer-events-auto">
                    {inputMethod && (
                        <>
                            <button
                                onClick={onGenerateAI}
                                disabled={!processedImage || isLoading}
                                className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full transition-all shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:scale-100 animate-pulse-slow"
                                title="Generate High Quality (AI)"
                            >
                                <Sparkles size={20} />
                            </button>

                            <button onClick={onSaveToHistory} disabled={!processedImage} className="p-3 bg-white/80 text-gray-700 rounded-full backdrop-blur-md hover:bg-white transition-all shadow-lg border border-white/40 disabled:opacity-50" title="Save to History">
                                <Clock size={20} />
                            </button>
                            <button onClick={onSaveSnapshot} disabled={!processedImage} className="p-3 bg-white/80 text-gray-700 rounded-full backdrop-blur-md hover:bg-white transition-all shadow-lg border border-white/40 disabled:opacity-50" title="Download Snapshot">
                                <Camera size={20} />
                            </button>
                        </>
                    )}

                    {/* Live Toggle */}
                    {inputMethod === 'camera' && (
                        <button
                            onClick={onToggleLive}
                            className={`p-3 rounded-full backdrop-blur-md transition-all shadow-lg border border-white/40 ${isLive ? 'bg-red-500 text-white animate-pulse' : 'bg-white/80 text-gray-700 hover:bg-white'}`}
                            title={isLive ? "Stop Live Mode" : "Start Live Mode"}
                        >
                            <Camera size={20} />
                        </button>
                    )}

                    {inputMethod && (
                        <button onClick={onReset} className="p-3 bg-white/80 text-red-500 rounded-full backdrop-blur-md hover:bg-white transition-all shadow-lg border border-white/40">
                            <X size={20} />
                        </button>
                    )}
                </div>
            </div>

            {/* Canvas / Camera Area */}
            <div className="flex-1 relative bg-gray-50 flex items-center justify-center overflow-hidden">
                {isLoading ? (
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="text-gray-500 animate-pulse">Loading AI Model...</p>
                    </div>
                ) : !inputMethod ? (
                    <div className="text-center space-y-6 max-w-md px-6">
                        <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Sparkles className="w-10 h-10 text-blue-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800">Ready to Try On?</h2>
                        <p className="text-gray-500">Choose how you want to start your virtual fitting session.</p>

                        <div className="grid grid-cols-2 gap-4 mt-8">
                            <button onClick={() => onSetInputMethod('camera')} className="flex flex-col items-center gap-3 p-6 bg-white rounded-2xl border border-gray-100 shadow-xl hover:shadow-2xl hover:border-blue-500 hover:scale-105 transition-all group">
                                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                                    <Camera className="w-6 h-6 text-blue-600 group-hover:text-white" />
                                </div>
                                <span className="font-semibold text-gray-700">Live Camera</span>
                            </button>
                            <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-3 p-6 bg-white rounded-2xl border border-gray-100 shadow-xl hover:shadow-2xl hover:border-purple-500 hover:scale-105 transition-all group">
                                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:bg-purple-600 transition-colors">
                                    <Upload className="w-6 h-6 text-purple-600 group-hover:text-white" />
                                </div>
                                <span className="font-semibold text-gray-700">Upload Photo</span>
                            </button>
                            <input type="file" ref={fileInputRef} onChange={onFileUpload} accept="image/*" className="hidden" />
                        </div>
                    </div>
                ) : (
                    <div className="relative w-full h-full flex items-center justify-center bg-black">
                        {/* Hidden Camera used for capture */}
                        {inputMethod === 'camera' && !userImage && !isLive && (
                            <Webcam
                                ref={webcamRef}
                                audio={false}
                                screenshotFormat="image/jpeg"
                                className="absolute inset-0 w-full h-full object-cover"
                                onUserMedia={() => {
                                    if (!isLive) setTimeout(onCameraCapture, 1000)
                                }} // Auto capture after 1s ONLY if not live
                            />
                        )}
                        {/* In Live mode, we also need the webcam visible but maybe hidden behind canvas? 
                            Actually for live mode, we draw video + clothes to canvasRef. 
                            So we need webcam to exist but be hidden, and canvasRef to be visible.
                        */}
                        {isLive && (
                            <>
                                <Webcam
                                    ref={webcamRef}
                                    audio={false}
                                    className="hidden" // Hidden source
                                />
                                <canvas
                                    ref={canvasRef}
                                    className={`max-w-full max-h-full object-contain ${mirrored ? 'scale-x-[-1]' : ''}`}
                                />
                            </>
                        )}

                        {/* If we have an image (static capture), we show the canvas/image */}
                        {!isLive && (userImage || processedImage) && (
                            <>
                                <img
                                    src={showOriginal ? userImage! : (processedImage || userImage!)}
                                    alt="Try On"
                                    className={`max-w-full max-h-full object-contain transition-all duration-300 ${mirrored && !processedImage ? 'scale-x-[-1]' : ''}`}
                                    onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                        console.error("Failed to load image:", e.currentTarget.src);
                                    }}
                                />
                                {/* Hidden canvas for processing */}
                                <canvas ref={canvasRef} className="hidden" />
                            </>
                        )}

                        {/* Capture button for camera mode if not auto and not live */}
                        {inputMethod === 'camera' && !userImage && !isLive && (
                            <button onClick={onCameraCapture} className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-white rounded-full p-4 shadow-xl z-30 hover:scale-110 transition">
                                <div className="w-16 h-16 border-4 border-blue-500 rounded-full" />
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Adjustments Panel (Floating Bottom) */}
            {
                selectedClothing && inputMethod && (
                    <AdjustmentControls
                        selectedClothing={selectedClothing}
                        clothingPosition={clothingPosition}
                        adjustClothing={adjustClothing}
                        resetAdjustment={resetAdjustment}
                        toggleFavorite={toggleFavorite}
                        favoriteIds={favoriteIds}
                        onToggleImageMode={onToggleImageMode}
                        blendMode={blendMode}
                        setBlendMode={setBlendMode}
                    />
                )
            }
        </motion.div >
    );
};

export default TryOnCanvas;
