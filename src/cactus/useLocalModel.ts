import { useCactusLM } from 'cactus-react-native';
import { useEffect } from 'react';
import { MODEL_ID, MODEL_OPTIONS } from './modelConfig';

export const useLocalModel = () => {
    const cactusLM = useCactusLM({
        model: MODEL_ID,
        options: MODEL_OPTIONS,
    });

    useEffect(() => {
        // Check if model needs download
        if (!cactusLM.isDownloaded && !cactusLM.isDownloading) {
            cactusLM.download({
                onProgress: (progress) => {
                    console.log(`Model download: ${Math.round(progress * 100)}%`);
                },
            });
        }
    }, [cactusLM.isDownloaded, cactusLM.isDownloading, cactusLM]); // Added dependencies for safety

    return cactusLM;
};
