import React, { useRef, useState, useEffect, useCallback } from 'react';
import { usePoseDetection } from '../../hooks/usePoseDetection';
import { useSegmentation } from '../../hooks/useSegmentation';
import Webcam from 'react-webcam';

import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';

import { getClothingItems } from '../../services/clothingService';
import { userService } from '../../services/userService';
import { fetchProxyImage } from '../../services/imageService';
import { ClothingItem } from '../../types';
import { generateVton, checkVtonStatus, VtonStatusResponse } from '../../services/vtonService';

// Components
import TryOnCanvas from '../../components/try-on/TryOnCanvas';
import WardrobePanel from '../../components/try-on/WardrobePanel';
import ImportModal from '../../components/try-on/ImportModal';

// Types
interface ClothingPosition {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

const VirtualTryOn: React.FC = () => {
  const location = useLocation();
  const preSelected = location.state?.selectedItem as ClothingItem | undefined;

  // State
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State
  const [isLoading, setIsLoading] = useState(false);

  const [inputMethod, setInputMethod] = useState<'camera' | 'upload' | null>(null);
  const [userImage, setUserImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);

  const [allClothingItems, setAllClothingItems] = useState<ClothingItem[]>([]);
  const [selectedClothing, setSelectedClothing] = useState<ClothingItem | null>(preSelected || null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [loadingClothing, setLoadingClothing] = useState(true);

  const [clothingPosition, setClothingPosition] = useState<ClothingPosition>({ x: 0, y: 0, scale: 1, rotation: 0 });

  const [mirrored, setMirrored] = useState(true);
  const [showOriginal, setShowOriginal] = useState(false);
  const [blendMode, setBlendMode] = useState<'normal' | 'multiply'>('normal');
  const [isLive, setIsLive] = useState(false);
  const requestRef = useRef<number | null>(null);

  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [showFavoriteNotification, setShowFavoriteNotification] = useState(false);

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importedDresses, setImportedDresses] = useState<ClothingItem[]>([]);

  // --- ASYNC VTON STATE ---
  const [vtonJobId, setVtonJobId] = useState<string | null>(null);
  const [vtonStatus, setVtonStatus] = useState<string>('IDLE');

  // Fetch Clothing Items
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const items = await getClothingItems();
        setAllClothingItems(items);
      } catch (error) {
        console.error("Error fetching clothing", error);
        toast.error("Failed to load clothing items");
      } finally {
        setLoadingClothing(false);
      }
    };
    fetchItems();
  }, []);

  // Fetch User Favorites
  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const favIds = await userService.getFavorites();
        setFavoriteIds(favIds);
      } catch (error) {
        console.error("Error fetching favorites", error);
      }
    };
    fetchFavorites();
  }, []);

  // Fetch User Wardrobe (Imported Items)
  useEffect(() => {
    const fetchWardrobe = async () => {
      try {
        const wardrobe = await userService.getWardrobe();
        // Map backend objects to ClothingItem format
        const formattedWardrobe: ClothingItem[] = wardrobe.map((item: any) => ({
          id: item._id, // Use backend _id
          name: item.name || 'Imported Item',
          category: item.category || 'imported',
          image: item.image, // Default display image (transparent)
          transparentImageUrl: item.transparentImageUrl,
          originalImageUrl: item.originalImageUrl,
          publicId: item.publicId,
          imageHash: item.imageHash,
          price: '0'
        }));
        setImportedDresses(formattedWardrobe);
      } catch (error) {
        console.error("Error fetching wardrobe", error);
      }
    };
    fetchWardrobe();
  }, []);

  // Handle Input Method Selection
  const handleCameraCapture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setUserImage(imageSrc);
      setInputMethod('camera');
    }
  }, [webcamRef]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserImage(reader.result as string);
        setInputMethod('upload');
        setMirrored(false); // Usually uploads are not mirrored
      };
      reader.readAsDataURL(file);
    }
  };

  // --- ASYNC VTON LOGIC ---
  const dataURLtoBlob = (dataurl: string) => {
    const arr = dataurl.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  };

  const urlToBlob = async (url: string) => {
    const response = await fetch(url);
    const blob = await response.blob();
    return blob;
  };

  const handleGenerateAI = async () => {
    if (!userImage) {
      toast.error("Please upload a photo of yourself first.");
      return;
    }
    if (!selectedClothing) {
      toast.error("Please select a garment.");
      return;
    }

    try {
      setIsLoading(true);
      toast.info("Starting AI Generation... This may take 30-60 seconds.");

      // 1. Prepare Files
      // User Image is Base64 (from Webcam/Upload) -> Blob
      const userBlob = dataURLtoBlob(userImage);
      const userFile = new File([userBlob], "person.jpg", { type: "image/jpeg" });

      // Garment Image is URL -> Blob
      // Ensure we use the best quality image available
      const garmentUrl = selectedClothing.originalImageUrl || selectedClothing.image;
      const garmentBlob = await urlToBlob(garmentUrl);
      const garmentFile = new File([garmentBlob], "garment.png", { type: "image/png" });

      // 2. Call API
      const response = await generateVton(userFile, garmentFile);

      if (response.success && response.jobId) {
        setVtonJobId(response.jobId);
        setVtonStatus('PENDING');
        toast.success("Job Started! Processing in background...");
      } else {
        throw new Error(response.error || "Failed to start job");
      }

    } catch (error: any) {
      console.error("VTON Error:", error);
      toast.error(error.message || "Failed to start generation. Check limits.");
      setIsLoading(false);
    }
  };

  // Polling Effect
  useEffect(() => {
    let intervalId: any;

    if (vtonJobId && (vtonStatus === 'PENDING' || vtonStatus === 'PROCESSING')) {
      intervalId = setInterval(async () => {
        try {
          const statusRes = await checkVtonStatus(vtonJobId);
          setVtonStatus(statusRes.status);

          if (statusRes.status === 'COMPLETED' && statusRes.resultImage) {
            // Success!
            // Append Base URL if resultImage is relative
            // The backend returns `/uploads/...`, we need full URL
            const fullUrl = statusRes.resultImage.startsWith('http')
              ? statusRes.resultImage
              : `http://localhost:5001${statusRes.resultImage}`;

            setProcessedImage(fullUrl); // Update the main display
            toast.success(`Try-On Complete! (${(statusRes.executionTimeMs || 0) / 1000}s)`);
            setVtonJobId(null); // Stop polling
            setIsLoading(false);
          } else if (statusRes.status === 'FAILED') {
            // Failure
            toast.error(`Job Failed: ${statusRes.error}`);
            setVtonJobId(null);
            setIsLoading(false);
          }
        } catch (err) {
          console.error("Polling Error:", err);
        }
      }, 2000); // Poll every 2s
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [vtonJobId, vtonStatus]);


  // Image Processing Logic (Static Image) - LEGACY CANVAS LOGIC (Kept for instant preview if needed, but overridden by AI)
  const processImage = useCallback(async () => {
    // If we have a VTON result, don't overwrite it with the canvas logic!
    if (vtonStatus === 'COMPLETED' || vtonStatus === 'PROCESSING') return;

    if (!userImage || !canvasRef.current) return;

    const img = new Image();
    img.src = userImage;
    img.crossOrigin = 'anonymous';

    img.onload = async () => {
      canvasRef.current!.width = img.width;
      canvasRef.current!.height = img.height;
      const ctx = canvasRef.current!.getContext('2d');
      if (!ctx) return;

      // Draw original image
      if (mirrored) {
        ctx.translate(img.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(img, 0, 0);
      if (mirrored) {
        ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform
      }

      if (selectedClothing) {
        const clothingImg = new Image();
        clothingImg.crossOrigin = 'anonymous';

        await new Promise<void>((resolve) => {
          clothingImg.onload = () => resolve();
          clothingImg.onerror = () => {
            if (selectedClothing.originalImageUrl && clothingImg.src !== selectedClothing.originalImageUrl) {
              clothingImg.src = selectedClothing.originalImageUrl;
            } else {
              resolve();
            }
          };
          clothingImg.src = selectedClothing.image;
        });

        // --- Basic Alignment Logic (No AI) ---
        let renderWidth = img.width * 0.5; // Default width

        // Apply Manual Adjustments
        renderWidth *= clothingPosition.scale;
        const aspectRatio = clothingImg.height / clothingImg.width;
        const renderHeight = renderWidth * aspectRatio;

        let renderX = (img.width - renderWidth) / 2;
        let renderY = img.height * 0.2; // Default vertical position

        // Apply manual offsets (convert percentage to pixels relative to canvas)
        renderX += (clothingPosition.x / 100) * img.width;
        renderY += (clothingPosition.y / 100) * img.height;
        const renderRotation = (clothingPosition.rotation * Math.PI / 180);

        // Draw Clothing
        ctx.save();
        const centerX = renderX + renderWidth / 2;
        const centerY = renderY + renderHeight / 2;

        ctx.translate(centerX, centerY);
        ctx.rotate(renderRotation);
        ctx.translate(-centerX, -centerY);

        if (blendMode === 'multiply') {
          ctx.globalCompositeOperation = 'multiply';
        }

        ctx.drawImage(clothingImg, renderX, renderY, renderWidth, renderHeight);

        if (blendMode === 'multiply') {
          ctx.globalCompositeOperation = 'source-over';
        }

        ctx.restore();
      }

      setProcessedImage(canvasRef.current!.toDataURL('image/png'));
    };
  }, [userImage, selectedClothing, clothingPosition, mirrored, blendMode, vtonStatus]); // Added vtonStatus dependency

  // Real-time Loop (Webcam)
  const runLiveLoop = useCallback(async () => {
    if (!isLive || !webcamRef.current?.video || !canvasRef.current) return;

    const video = webcamRef.current.video;

    // Ensure video is ready
    if (video.readyState !== 4) {
      requestRef.current = requestAnimationFrame(runLiveLoop);
      return;
    }

    // Set canvas dimensions to match video
    canvasRef.current.width = video.videoWidth;
    canvasRef.current.height = video.videoHeight;
    const ctx = canvasRef.current.getContext('2d');

    if (ctx) {
      // 1. Draw Video
      ctx.save();
      if (mirrored) {
        ctx.translate(video.videoWidth, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      ctx.restore();

      // 2. Draw Clothing
      if (selectedClothing) {
        const clothingImg = new Image();
        clothingImg.crossOrigin = 'anonymous';
        clothingImg.src = selectedClothing.image;

        if (clothingImg.complete) {
          // --- Basic Alignment Logic (No AI) ---
          let renderWidth = video.videoWidth * 0.5;
          renderWidth *= clothingPosition.scale;

          const aspectRatio = clothingImg.height / clothingImg.width;
          const renderHeight = renderWidth * aspectRatio;

          let renderX = (video.videoWidth - renderWidth) / 2;
          let renderY = video.videoHeight * 0.2;

          renderX += (clothingPosition.x / 100) * video.videoWidth;
          renderY += (clothingPosition.y / 100) * video.videoHeight;
          const renderRotation = (clothingPosition.rotation * Math.PI / 180);

          ctx.save();
          const centerX = renderX + renderWidth / 2;
          const centerY = renderY + renderHeight / 2;
          ctx.translate(centerX, centerY);
          ctx.rotate(renderRotation);
          ctx.translate(-centerX, -centerY);

          if (blendMode === 'multiply') ctx.globalCompositeOperation = 'multiply';
          ctx.drawImage(clothingImg, renderX, renderY, renderWidth, renderHeight);
          if (blendMode === 'multiply') ctx.globalCompositeOperation = 'source-over';
          ctx.restore();
        }
      }
    }

    requestRef.current = requestAnimationFrame(runLiveLoop);
  }, [isLive, mirrored, selectedClothing, clothingPosition, blendMode]);

  useEffect(() => {
    if (isLive) {
      requestRef.current = requestAnimationFrame(runLiveLoop);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isLive, runLiveLoop]);


  useEffect(() => {
    if (userImage && !isLive) {
      processImage();
    }
  }, [userImage, selectedClothing, clothingPosition, processImage, isLive]);


  // Actions
  const handleSelectClothing = (item: ClothingItem) => {
    if (selectedClothing?.id === item.id) {
      setSelectedClothing(null);
    } else {
      setSelectedClothing(item);
      setClothingPosition({ x: 0, y: 0, scale: 1, rotation: 0 }); // Reset position on new item
    }
  };

  const adjustClothing = (type: keyof ClothingPosition, value: number) => {
    setClothingPosition(prev => ({ ...prev, [type]: value }));
  };

  const resetAdjustment = () => {
    setClothingPosition({ x: 0, y: 0, scale: 1, rotation: 0 });
  };

  const saveSnapshot = () => {
    if (processedImage) {
      const link = document.createElement('a');
      link.href = processedImage;
      link.download = `try-on-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Snapshot saved!");
    }
  };

  const saveToHistory = async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      toast.error("Please login to save history");
      return;
    }
    if (!processedImage || !selectedClothing) return;

    try {
      await userService.addToHistory(processedImage, selectedClothing.id.toString());
      toast.success("Saved to Try-On History");
    } catch (error) {
      console.error("Error saving history", error);
      toast.error("Failed to save history");
    }
  };

  const toggleFavorite = async (item: ClothingItem) => {
    if (!item || !item.id) {
      console.error("Invalid item or ID:", item);
      return;
    }

    try {
      const idString = item.id.toString();
      const updatedFavorites = await userService.toggleFavorite(idString);

      if (Array.isArray(updatedFavorites)) {
        setFavoriteIds(updatedFavorites);

        const isNowFav = updatedFavorites.includes(idString);
        if (isNowFav) {
          setShowFavoriteNotification(true);
          setTimeout(() => setShowFavoriteNotification(false), 3000);
        } else {
          toast.success("Removed from favorites");
        }
      } else {
        console.error("Unexpected response format from toggleFavorite:", updatedFavorites);
      }
    } catch (error: any) {
      console.error("Error toggling favorite", error);
      if (error.message === "No authentication token found") {
        toast.error("Please login to save favorites");
      } else {
        toast.error("Failed to update favorite");
      }
    }
  };


  const handleImport = async (url: string, name: string, category: string) => {
    try {
      // 1. Use the service to validate and get proxy URL
      const imageData = await fetchProxyImage(url);

      // 2. Persist to backend
      const updatedWardrobe = await userService.addToWardrobe(
        imageData.imageUrl,
        imageData.originalUrl || url,
        name,
        category,
        imageData.publicId,
        imageData.imageHash
      );

      // 3. Update local state
      const newItemFromBackend = updatedWardrobe[0];

      const newItem: ClothingItem = {
        id: newItemFromBackend._id,
        name: newItemFromBackend.name || name,
        category: newItemFromBackend.category || category,
        image: newItemFromBackend.image,
        transparentImageUrl: newItemFromBackend.transparentImageUrl,
        originalImageUrl: newItemFromBackend.originalImageUrl,
        publicId: newItemFromBackend.publicId,
        imageHash: newItemFromBackend.imageHash,
        price: '0'
      };

      setImportedDresses(prev => [newItem, ...prev]);
      toast.success("Dress imported & saved!");
    } catch (error: any) {
      console.error("Import failed:", error);
      if (error.response?.status === 401) {
        toast.error("Please login to import items permanently.");
      }
      throw error;
    }
  };

  const removeImportedItem = async (id: string | number) => {
    try {
      setImportedDresses(prev => prev.filter(item => item.id !== id));
      if (selectedClothing?.id === id) {
        setSelectedClothing(null);
      }
      await userService.removeFromWardrobe(id.toString());
      toast.success("Item removed");
    } catch (error) {
      console.error("Failed to remove item", error);
      toast.error("Failed to delete item");
    }
  };

  // Helper for toggling original/transparent in Adjustment Controls
  const handleToggleImageMode = () => {
    if (!selectedClothing) return;
    const isShowingOriginal = selectedClothing.image === selectedClothing.originalImageUrl;
    const newImage = isShowingOriginal ? selectedClothing.transparentImageUrl : selectedClothing.originalImageUrl;
    if (newImage) {
      // Create new object to trigger updates
      setSelectedClothing({ ...selectedClothing, image: newImage });
    }
  };

  const handleReset = () => {
    setUserImage(null);
    setInputMethod(null);
    setProcessedImage(null);
    setSelectedClothing(null);
    // VTON Reset
    setVtonJobId(null);
    setVtonStatus('IDLE');
    setIsLoading(false);
  };


  return (
    <div className="min-h-screen bg-[#F8FAFC] overflow-x-hidden font-sans">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-purple-300 blur-[80px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-blue-300 blur-[80px] animate-pulse delay-1000" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-[1600px] mx-auto p-4 lg:p-6 h-[calc(100vh-80px)] flex flex-col items-center">

        {/* Header - Compact */}
        <header className="w-full flex flex-col items-center text-center mb-6">
          <h1 className="text-3xl lg:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600">
            Virtual Fitting Room
          </h1>
          {vtonStatus === 'PROCESSING' && (
            <p className="text-purple-600 font-medium animate-pulse mt-2">✨ AI is dreaming up your outfit... Please wait.</p>
          )}
        </header>

        <div className="flex flex-col lg:flex-row gap-6 w-full h-full max-h-[900px]">

          {/* LEFT: Preview Area */}
          <TryOnCanvas
            userImage={userImage}
            processedImage={processedImage}
            inputMethod={inputMethod}
            isLoading={isLoading}
            mirrored={mirrored}
            showOriginal={showOriginal}
            blendMode={blendMode}
            setBlendMode={setBlendMode}
            onSaveSnapshot={saveSnapshot}
            onReset={handleReset}

            // Live Mode Props
            isLive={isLive}
            onToggleLive={() => {
              const nextState = !isLive;
              setIsLive(nextState);
              if (nextState) {
                setInputMethod('camera');
                setUserImage(null);
                setProcessedImage(null);
              } else {
                setInputMethod(null);
              }
            }}

            webcamRef={webcamRef}
            canvasRef={canvasRef}
            fileInputRef={fileInputRef}

            onCameraCapture={handleCameraCapture}
            onFileUpload={handleFileUpload}
            onSetInputMethod={setInputMethod}
            onSetMirrored={setMirrored}
            onSetShowOriginal={setShowOriginal}
            onSaveToHistory={saveToHistory}

            selectedClothing={selectedClothing}
            clothingPosition={clothingPosition}
            adjustClothing={adjustClothing}
            resetAdjustment={resetAdjustment}
            toggleFavorite={toggleFavorite}
            favoriteIds={favoriteIds}
            onToggleImageMode={handleToggleImageMode}
            onGenerateAI={handleGenerateAI}
          />

          {/* RIGHT: Wardrobe Area */}
          <WardrobePanel
            importedDresses={importedDresses}
            selectedClothing={selectedClothing}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            loadingClothing={loadingClothing}
            favoriteIds={favoriteIds}
            onSelect={handleSelectClothing}
            onRemove={removeImportedItem}
            onToggleFavorite={toggleFavorite}
            onOpenImport={() => setImportModalOpen(true)}
          />

        </div>

        {/* Floating Notifications */}
        <AnimatePresence>
          {showFavoriteNotification && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl z-50 flex items-center gap-3 backdrop-blur-md"
            >
              <div className="bg-pink-500 p-1 rounded-full">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </div>
              <span className="font-medium">Added to Favorites</span>
            </motion.div>
          )}
        </AnimatePresence>

        <ImportModal
          isOpen={importModalOpen}
          onClose={() => setImportModalOpen(false)}
          onImport={handleImport}
        />
      </div>
    </div>
  );
};

export default VirtualTryOn;