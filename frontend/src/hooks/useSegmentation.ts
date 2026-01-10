import { useState, useEffect, useCallback } from 'react';
import * as bodyPix from '@tensorflow-models/body-pix';
import '@tensorflow/tfjs-backend-webgl';

export const useSegmentation = () => {
    const [net, setNet] = useState<bodyPix.BodyPix | null>(null);
    const [isModelLoading, setIsModelLoading] = useState(true);

    useEffect(() => {
        const loadModel = async () => {
            try {
                console.log("Loading BodyPix model...");
                const model = await bodyPix.load({
                    architecture: 'MobileNetV1',
                    outputStride: 16,
                    multiplier: 0.75, // Balance speed/accuracy
                    quantBytes: 2
                });
                setNet(model);
                console.log("BodyPix model loaded.");
                setIsModelLoading(false);
            } catch (err) {
                console.error("Failed to load BodyPix model", err);
                setIsModelLoading(false);
            }
        };
        loadModel();
    }, []);

    const segmentPersonParts = useCallback(async (image: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement) => {
        if (!net) return null;
        try {
            const segmentation = await net.segmentPersonParts(image, {
                flipHorizontal: false, // We handle flipping manually in canvas
                internalResolution: 'medium',
                segmentationThreshold: 0.7
            });
            return segmentation;
        } catch (err) {
            console.error("Segmentation failed", err);
            return null;
        }
    }, [net]);

    return { net, isModelLoading, segmentPersonParts };
};
