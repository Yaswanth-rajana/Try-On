import { useEffect, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { ClothingItem } from '../types';
import * as poseDetection from '@tensorflow-models/pose-detection';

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
}: UseCanvasRenderProps) => {
    const requestRef = useRef<number | null>(null);

    // Helper to draw clothing
    const drawClothing = useCallback(
        (
            ctx: CanvasRenderingContext2D,
            img: HTMLImageElement | HTMLVideoElement,
            clothingImg: HTMLImageElement,
            pose: poseDetection.Pose | null
        ) => {
            let renderWidth, renderX, renderY, renderRotation = 0;

            const baseWidth = typeof img === 'object' && 'videoWidth' in img ? img.videoWidth : img.width;
            const baseHeight = typeof img === 'object' && 'videoHeight' in img ? img.videoHeight : img.height;

            // --- AI Alignment Logic ---
            if (pose && pose.keypoints) {
                const keypoints = pose.keypoints;
                const leftShoulder = keypoints.find(k => k.name === 'left_shoulder');
                const rightShoulder = keypoints.find(k => k.name === 'right_shoulder');

                if (leftShoulder && rightShoulder && leftShoulder.score! > 0.3 && rightShoulder.score! > 0.3) {
                    // Correct for mirroring if needed
                    // MoveNet returns x/y relative to the image size
                    const lx = leftShoulder.x;
                    const ly = leftShoulder.y;
                    const rx = rightShoulder.x;
                    const ry = rightShoulder.y;

                    // Calculate Shoulder Width
                    const shoulderWidth = Math.sqrt(Math.pow(lx - rx, 2) + Math.pow(ly - ry, 2));

                    // Calculate Center Point
                    const centerX = (lx + rx) / 2;
                    const centerY = (ly + ry) / 2;

                    // Calculate Rotation (angle between shoulders)
                    renderRotation = Math.atan2(ry - ly, rx - lx);

                    // Set Dimensions based on shoulders
                    renderWidth = shoulderWidth * 2.2; // Multiplier to cover body
                    const aspectRatio = clothingImg.height / clothingImg.width;
                    const renderHeight = renderWidth * aspectRatio;

                    renderX = centerX - (renderWidth / 2);
                    renderY = centerY - (renderHeight * 0.2); // Sits slightly above shoulder line
                } else {
                    // Fallback if low confidence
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

            // Apply Manual Adjustments (Relative to the AI calculated position)
            // Scale is multiplicative
            renderWidth *= clothingPosition.scale;
            const aspectRatio = clothingImg.height / clothingImg.width;
            const renderHeight = renderWidth * aspectRatio;

            // Offsets are relative to image size
            renderX += (clothingPosition.x / 100) * baseWidth;
            renderY += (clothingPosition.y / 100) * baseHeight;
            renderRotation += (clothingPosition.rotation * Math.PI) / 180;

            // Draw Clothing
            ctx.save();

            // Transform for rotation/position
            const finalCenterX = renderX + renderWidth / 2;
            const finalCenterY = renderY + renderHeight / 2;

            ctx.translate(finalCenterX, finalCenterY);
            ctx.rotate(renderRotation);
            ctx.translate(-finalCenterX, -finalCenterY);

            if (blendMode === 'multiply') {
                ctx.globalCompositeOperation = 'multiply';
            }

            ctx.drawImage(clothingImg, renderX, renderY, renderWidth, renderHeight);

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
                        // Fallback logic
                        if (selectedClothing.originalImageUrl && clothingImg.src !== selectedClothing.originalImageUrl) {
                            clothingImg.src = selectedClothing.originalImageUrl;
                        } else {
                            resolve();
                        }
                    };
                    clothingImg.src = selectedClothing.image;
                });

                // Detect Pose on the specific image element
                // Note: For static images, we detect once. 
                // Creating a temp image for detection to handle mirroring or sizing might be needed but
                // passing the raw img usually works if MoveNet scales internally.
                const pose = await detectPose(img);

                // Use helper to draw
                drawClothing(ctx, img, clothingImg, pose);
            }

            setProcessedImage(canvasRef.current!.toDataURL('image/png'));
        };
    }, [userImage, selectedClothing, mirrored, drawClothing, canvasRef, setProcessedImage, detectPose]);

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
                    // Detect Pose on current video frame
                    const pose = await detectPose(video);
                    drawClothing(ctx, video, clothingImg, pose);
                }
            }
        }

        requestRef.current = requestAnimationFrame(runLiveLoop);
    }, [isLive, mirrored, selectedClothing, webcamRef, canvasRef, drawClothing, detectPose]);

    // Effect for Live Loop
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

    // Effect for Static Image
    useEffect(() => {
        if (userImage && !isLive) {
            processImage();
        }
    }, [userImage, isLive, processImage]);
};
