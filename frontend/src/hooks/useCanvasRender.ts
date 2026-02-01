import { useEffect, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { ClothingItem } from '../types';
import * as poseDetection from '@tensorflow-models/pose-detection';

// BodyPix Part IDs (Standard 24-part map)
// We want to mask out (erase) clothing where arms/hands are.
const ARM_HAND_PART_IDS = [
    2, 3, // Left Upper Arm (Front/Back)
    4, 5, // Right Upper Arm
    6, 7, // Left Lower Arm
    8, 9, // Right Lower Arm
    10, 11 // Left/Right Hand
];

// Helper to detect clothing type
const detectClothingType = (width: number, height: number): 'dress' | 'shirt' | 'top' => {
    const aspectRatio = height / width;
    if (aspectRatio > 1.5) return 'dress';
    if (aspectRatio > 1.1) return 'shirt';
    return 'top';
};

interface UseCanvasRenderProps {
    canvasRef: React.RefObject<HTMLCanvasElement | null>;
    webcamRef: React.RefObject<Webcam | null>;
    userImage: string | null;
    selectedClothing: ClothingItem | null;
    clothingPosition: { x: number; y: number; scale: number; rotation: number };
    isLive: boolean;
    mirrored: boolean;
    blendMode: 'normal' | 'multiply';
    setProcessedImage: (dataUrl: string | null) => void;
    detectPose: (image: HTMLImageElement | HTMLVideoElement) => Promise<poseDetection.Pose | null>;
    segmentPersonParts?: (image: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement) => Promise<any | null>;
    onPoseStatus?: (status: 'detected' | 'not-detected') => void;
}

export const useCanvasRender = ({
    canvasRef,
    webcamRef,
    userImage,
    selectedClothing,
    clothingPosition,
    isLive,
    mirrored,
    blendMode,
    setProcessedImage,
    detectPose,
    segmentPersonParts,
    onPoseStatus
}: UseCanvasRenderProps) => {
    const requestRef = useRef<number | null>(null);

    // Helper to draw clothing
    const drawClothing = useCallback(
        async (
            ctx: CanvasRenderingContext2D,
            img: HTMLImageElement | HTMLVideoElement,
            clothingImg: HTMLImageElement,
            pose: poseDetection.Pose | null,
            segmentation: any | null // BodyPix Segmentation Result
        ) => {
            let renderWidth, renderX, renderY, renderRotation = 0;

            const baseWidth = typeof img === 'object' && 'videoWidth' in img ? img.videoWidth : img.width;
            const baseHeight = typeof img === 'object' && 'videoHeight' in img ? img.videoHeight : img.height;

            // --- AI Alignment Logic ---
            if (pose && pose.keypoints) {
                const keypoints = pose.keypoints;
                const leftShoulder = keypoints.find(k => k.name === 'left_shoulder');
                const rightShoulder = keypoints.find(k => k.name === 'right_shoulder');

                // Shoulder Confidence Check
                if (leftShoulder && rightShoulder && leftShoulder.score! > 0.3 && rightShoulder.score! > 0.3) {

                    const lx = leftShoulder.x;
                    const ly = leftShoulder.y;
                    const rx = rightShoulder.x;
                    const ry = rightShoulder.y;

                    // 1. Calculate Shoulder Center & Width
                    const shoulderWidth = Math.sqrt(Math.pow(lx - rx, 2) + Math.pow(ly - ry, 2));
                    const centerX = (lx + rx) / 2;
                    const shoulderCenterY = (ly + ry) / 2;

                    // 2. Calculate Rotation
                    renderRotation = Math.atan2(ry - ly, rx - lx);

                    // 3. Determine Clothing Type & Scaling
                    const type = detectClothingType(clothingImg.width, clothingImg.height);
                    const aspectRatio = clothingImg.height / clothingImg.width;

                    let widthMultiplier = 2.2;
                    if (type === 'top') widthMultiplier = 2.0;

                    renderWidth = shoulderWidth * widthMultiplier;

                    const targetHeight = renderWidth * aspectRatio;

                    // 4. Vertical Position
                    renderX = centerX - (renderWidth / 2);
                    renderY = shoulderCenterY - (targetHeight * 0.15);

                    if (type === 'dress') {
                        renderY = shoulderCenterY - (targetHeight * 0.12);
                    }

                } else {
                    // Fallback (Low confidence)
                    renderWidth = baseWidth * 0.5;
                    renderX = (baseWidth - renderWidth) / 2;
                    renderY = baseHeight * 0.2;
                }
            } else {
                // Fallback (No Pose)
                renderWidth = baseWidth * 0.5;
                renderX = (baseWidth - renderWidth) / 2;
                renderY = baseHeight * 0.2;
            }

            // Apply Manual Adjustments
            renderWidth *= clothingPosition.scale;
            const finalAspectRatio = clothingImg.height / clothingImg.width;
            const finalRenderHeight = renderWidth * finalAspectRatio;

            renderX += (clothingPosition.x / 100) * baseWidth;
            renderY += (clothingPosition.y / 100) * baseHeight;
            renderRotation += (clothingPosition.rotation * Math.PI) / 180;

            const finalCenterX = renderX + renderWidth / 2;
            const finalCenterY = renderY + finalRenderHeight / 2;


            // --- OCCLUSION MASKING (Offscreen Canvas) ---
            // If we have segmentation data, we need to mask out the arms.
            if (segmentation) {
                // 1. Create offscreen canvas for CLOTHING
                const offscreen = document.createElement('canvas');
                offscreen.width = baseWidth;
                offscreen.height = baseHeight;
                const offCtx = offscreen.getContext('2d');

                if (offCtx) {
                    // 2. Draw Clothing on Offscreen
                    offCtx.save();
                    offCtx.translate(finalCenterX, finalCenterY);
                    offCtx.rotate(renderRotation);
                    offCtx.translate(-finalCenterX, -finalCenterY);

                    if (blendMode === 'multiply') offCtx.globalCompositeOperation = 'multiply';
                    offCtx.drawImage(clothingImg, renderX, renderY, renderWidth, finalRenderHeight);
                    if (blendMode === 'multiply') offCtx.globalCompositeOperation = 'source-over';
                    offCtx.restore();

                    // 3. Create Arm Mask
                    // segmentation.data contains [0, 15, 2, ...] part IDs
                    const { width, height, data } = segmentation;
                    // We need to scale mask to canvas size? 
                    // BodyPix segmentation usually matches input image size (baseWidth/baseHeight).

                    const maskCanvas = document.createElement('canvas');
                    maskCanvas.width = width;
                    maskCanvas.height = height;
                    const maskCtx = maskCanvas.getContext('2d');

                    if (maskCtx) {
                        const imageData = maskCtx.createImageData(width, height);
                        const pixelData = imageData.data;

                        // Loop through segmentation data
                        for (let i = 0; i < data.length; i++) {
                            const partId = data[i];
                            const pixelIndex = i * 4;

                            if (ARM_HAND_PART_IDS.includes(partId)) {
                                // This pixel is an ARM or HAND -> MAKE OPAQUE (Eraser)
                                pixelData[pixelIndex] = 0;     // R
                                pixelData[pixelIndex + 1] = 0; // G
                                pixelData[pixelIndex + 2] = 0; // B
                                pixelData[pixelIndex + 3] = 255; // Alpha (Full Opaque)
                            } else {
                                // Transparent
                                pixelData[pixelIndex + 3] = 0;
                            }
                        }
                        maskCtx.putImageData(imageData, 0, 0);

                        // 4. Erode Clothing with Arm Mask
                        // 'destination-out': Existing content (clothing) is kept where new content (mask) does NOT overlap.
                        offCtx.globalCompositeOperation = 'destination-out';
                        // Draw mask scaled to fit canvas (if slightly different)
                        offCtx.drawImage(maskCanvas, 0, 0, baseWidth, baseHeight);
                        offCtx.globalCompositeOperation = 'source-over';
                    }

                    // 5. Draw Final Offscreen Canvas to Main Context
                    ctx.drawImage(offscreen, 0, 0);
                    return; // Done
                }
            }

            // Fallback: No segmentation (Draw directly)
            ctx.save();
            ctx.translate(finalCenterX, finalCenterY);
            ctx.rotate(renderRotation);
            ctx.translate(-finalCenterX, -finalCenterY);

            if (blendMode === 'multiply') {
                ctx.globalCompositeOperation = 'multiply';
            }
            ctx.drawImage(clothingImg, renderX, renderY, renderWidth, finalRenderHeight);
            if (blendMode === 'multiply') {
                ctx.globalCompositeOperation = 'source-over';
            }

            ctx.restore();
        },
        [clothingPosition, blendMode]
    );

    // Static Image Processing
    const processImage = useCallback(async () => {
        if (!userImage || !canvasRef.current) return;

        const img = new Image();
        img.src = userImage;
        img.crossOrigin = 'anonymous';

        img.onload = async () => {
            canvasRef.current!.width = img.width;
            canvasRef.current!.height = img.height;
            const ctx = canvasRef.current!.getContext('2d');
            if (!ctx) return;

            // Draw original
            if (mirrored) {
                ctx.translate(img.width, 0);
                ctx.scale(-1, 1);
            }
            ctx.drawImage(img, 0, 0);
            if (mirrored) {
                ctx.setTransform(1, 0, 0, 1, 0, 0);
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

                // Detect Pose
                const pose = await detectPose(img);

                // Report Status
                if (pose && pose.keypoints) {
                    const leftShoulder = pose.keypoints.find(k => k.name === 'left_shoulder');
                    const rightShoulder = pose.keypoints.find(k => k.name === 'right_shoulder');
                    if (leftShoulder && rightShoulder && leftShoulder.score! > 0.3 && rightShoulder.score! > 0.3) {
                        onPoseStatus?.('detected');
                    } else {
                        onPoseStatus?.('not-detected');
                    }
                } else {
                    onPoseStatus?.('not-detected');
                }

                // --- Segmentation (If Available) ---
                let segmentation = null;
                if (segmentPersonParts) {
                    try {
                        segmentation = await segmentPersonParts(img);
                    } catch (e) {
                        console.warn("Segmentation failed:", e);
                    }
                }

                await drawClothing(ctx, img, clothingImg, pose, segmentation);
            }

            setProcessedImage(canvasRef.current!.toDataURL('image/png'));
        };
    }, [userImage, selectedClothing, mirrored, drawClothing, canvasRef, setProcessedImage, detectPose, segmentPersonParts, onPoseStatus]);

    // Real-time Loop (Webcam)
    const runLiveLoop = useCallback(async () => {
        if (!isLive || !webcamRef.current?.video || !canvasRef.current) return;

        const video = webcamRef.current.video;

        if (video.readyState !== 4) {
            requestRef.current = requestAnimationFrame(runLiveLoop);
            return;
        }

        canvasRef.current.width = video.videoWidth;
        canvasRef.current.height = video.videoHeight;
        const ctx = canvasRef.current.getContext('2d');

        if (ctx) {
            ctx.save();
            if (mirrored) {
                ctx.translate(video.videoWidth, 0);
                ctx.scale(-1, 1);
            }
            ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
            ctx.restore();

            if (selectedClothing) {
                const clothingImg = new Image();
                clothingImg.crossOrigin = 'anonymous';
                clothingImg.src = selectedClothing.image;

                if (clothingImg.complete) {
                    const pose = await detectPose(video);
                    // Live Mode: Pass null for segmentation for performance
                    await drawClothing(ctx, video, clothingImg, pose, null);
                }
            }
        }

        requestRef.current = requestAnimationFrame(runLiveLoop);
    }, [isLive, mirrored, selectedClothing, webcamRef, canvasRef, drawClothing, detectPose]);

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
    }, [userImage, isLive, processImage]);
};
