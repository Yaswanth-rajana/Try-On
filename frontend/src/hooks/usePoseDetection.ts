import { useState, useEffect, useCallback } from 'react';
import * as poseDetection from '@tensorflow-models/pose-detection';
import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';

// Ensure the backend is set
const setupBackend = async () => {
    try {
        await tf.setBackend('webgl');
    } catch (err) {
        console.warn("WebGL backend failed, falling back to cpu", err);
        await tf.setBackend('cpu');
    }
};

export const usePoseDetection = () => {
    const [detector, setDetector] = useState<poseDetection.PoseDetector | null>(null);
    const [isModelLoading, setIsModelLoading] = useState(true);
    const [modelError, setModelError] = useState<string | null>(null);

    useEffect(() => {
        const loadModel = async () => {
            try {
                await setupBackend();
                const model = poseDetection.SupportedModels.MoveNet;
                const detectorConfig = {
                    modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
                    enableSmoothing: true
                };
                const newDetector = await poseDetection.createDetector(model, detectorConfig);
                setDetector(newDetector);
                setIsModelLoading(false);
            } catch (err: any) {
                console.error("Failed to load MoveNet model:", err);
                setModelError("Failed to load pose detection model. " + (err.message || ""));
                setIsModelLoading(false);
            }
        };

        loadModel();
    }, []);

    const detectPose = useCallback(async (imageElement: HTMLImageElement | HTMLVideoElement) => {
        if (!detector) return null;
        try {
            const poses = await detector.estimatePoses(imageElement, {
                maxPoses: 1,
                flipHorizontal: false
            });
            return poses.length > 0 ? poses[0] : null;
        } catch (err) {
            console.error("Error detecting pose:", err);
            return null;
        }
    }, [detector]);

    return { detector, isModelLoading, modelError, detectPose };
};
