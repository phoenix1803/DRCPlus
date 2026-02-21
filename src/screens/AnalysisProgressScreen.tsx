import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppHeader } from '../components/AppHeader';
import { ProgressStep } from '../components/ProgressStep';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { analyzeBoard } from '../pcb/analyzer';
import { useLocalModel } from '../cactus/useLocalModel';

export const AnalysisProgressScreen = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const fileUri = route.params?.fileUri;
    const [step, setStep] = useState(0);
    const cactusLM = useLocalModel();

    const steps = [
        'Parsing layout',
        'Evaluating design rules',
        'Analyzing routing patterns',
        'Classifying risks'
    ];

    useEffect(() => {
        const runAnalysis = async () => {
            // Wait for model init if needed (though it should be ready from EngineSetup)
            if (!cactusLM.isInitializing && cactusLM.isDownloaded) {
                await cactusLM.init();
            }

            // Step 1: Parsing
            setStep(0);
            await new Promise(resolve => setTimeout(resolve, 800));

            // Step 2: Evaluating
            setStep(1);
            await new Promise(resolve => setTimeout(resolve, 800));

            // Step 3: Analyzing
            setStep(2);
            await new Promise(resolve => setTimeout(resolve, 800));

            // Step 4: Classifying (run real analysis + AI)
            setStep(3);

            // Pass cactusLM to analyzeBoard for size detection
            const { issues } = await analyzeBoard(fileUri, cactusLM);

            await new Promise(resolve => setTimeout(resolve, 500));
            navigation.replace('IssuesList', { issues });
        };

        runAnalysis();
    }, [fileUri, cactusLM.isDownloaded]); // Add cactusLM dependencies

    return (
        <View style={styles.container}>
            <AppHeader title="Analysis" />

            <View style={styles.content}>
                {steps.map((label, index) => (
                    <ProgressStep
                        key={index}
                        label={label}
                        status={index === step ? 'current' : index < step ? 'completed' : 'pending'}
                    />
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        flex: 1,
        padding: spacing.padding,
        justifyContent: 'center',
    }
});
