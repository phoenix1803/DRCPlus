import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useLocalModel } from '../cactus/useLocalModel';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { PrimaryButton } from '../components/PrimaryButton';

export const EngineSetupScreen = ({ onReady }: { onReady: () => void }) => {
    const cactusLM = useLocalModel();

    useEffect(() => {
        if (cactusLM.isDownloaded && !cactusLM.isInitializing && !cactusLM.isDownloading) {
            // Initialize model then call onReady
            cactusLM.init().then(() => {
                // We might want to keep it initialized or just verify it works
                onReady();
            }).catch((e: any) => {
                console.error("Failed to init", e);
            });
        }
    }, [cactusLM.isDownloaded, cactusLM.isInitializing, cactusLM.isDownloading, onReady, cactusLM]);

    const handleDownload = () => {
        // Trigger download if not started (hook handles it but button can force or show status)
        if (!cactusLM.isDownloaded && !cactusLM.isDownloading) {
            cactusLM.download();
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>
                    Local Analysis Engine Required
                </Text>

                <Text style={styles.description}>
                    DRC+ performs layout checks entirely on-device.
                    A one-time download is required.
                </Text>

                <View style={styles.progressContainer}>
                    {cactusLM.isDownloading ? (
                        <View>
                            <View style={styles.progressBar}>
                                <View style={[styles.progressFill, { width: `${cactusLM.downloadProgress * 100}%` }]} />
                            </View>
                            <Text style={styles.progressText}>
                                {Math.round(cactusLM.downloadProgress * 100)}%
                            </Text>
                        </View>
                    ) : (
                        <View style={{ height: 20 }} />
                    )}
                </View>

                <View style={styles.buttonContainer}>
                    <PrimaryButton
                        title={cactusLM.isDownloading ? "DOWNLOADING..." : "DOWNLOAD ENGINE"}
                        onPress={handleDownload}
                        disabled={cactusLM.isDownloading || cactusLM.isDownloaded}
                    />
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        padding: 24,
    },
    content: {
        alignItems: 'flex-start', // Left aligned text
    },
    title: {
        color: colors.text.primary,
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 12,
    },
    description: {
        color: colors.text.secondary,
        lineHeight: 20,
        marginBottom: 24,
    },
    progressContainer: {
        width: '100%',
        marginBottom: 24,
    },
    progressBar: {
        height: 2,
        backgroundColor: colors.divider,
        width: '100%',
        marginBottom: 8,
    },
    progressFill: {
        height: '100%',
        backgroundColor: colors.text.primary,
    },
    progressText: {
        color: colors.text.muted,
        fontSize: 12,
        textAlign: 'right',
    },
    buttonContainer: {
        width: '100%',
    }
});
