import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppHeader } from '../components/AppHeader';
import { SeverityBadge } from '../components/SeverityBadge';
import { BoardPreview } from '../components/BoardPreview';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import { Issue } from '../pcb/analyzer';
import { useLocalModel } from '../cactus/useLocalModel';
import { generateIssueExplanation } from '../cactus/localInference';

export const IssueDetailScreen = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const issue: Issue = route.params?.issue;
    const cactusLM = useLocalModel();
    const [explanation, setExplanation] = useState<string>('Analyzing with local engine...');

    useEffect(() => {
        // Memory cleanup logic is handled by hook generally, but prompt says "useEffect return reset"
        // However, useLocalModel hook manages the instance.
        // If we want to use the same instance, we should pass it.
        // But here we just used useLocalModel which gives us the shared instance.

        if (cactusLM.isDownloaded && !cactusLM.isInitializing) {
            cactusLM.init().then(async () => {
                const result = await generateIssueExplanation(
                    cactusLM,
                    issue.summary,
                    issue.context || ''
                );
                setExplanation(result);
            });
        }

        return () => {
            cactusLM.reset();
        };
    }, [cactusLM.isDownloaded, cactusLM.isInitializing, issue]);

    return (
        <View style={styles.container}>
            <AppHeader title="Issue Detail" onBack={() => navigation.goBack()} />

            <ScrollView style={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.summary}>{issue.summary}</Text>
                    <View style={styles.severityRow}>
                        <Text style={styles.severityLabel}>Severity: </Text>
                        <SeverityBadge severity={issue.severity} />
                    </View>
                </View>

                <View style={{ height: 200 }}>
                    <BoardPreview />
                </View>

                <View style={styles.explanationContainer}>
                    <Text style={styles.explanationText}>
                        {explanation}
                    </Text>
                </View>

                {issue.description && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Observed:</Text>
                        <Text style={styles.obsText}>{issue.description}</Text>
                    </View>
                )}
            </ScrollView>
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
    },
    header: {
        marginBottom: 24,
    },
    summary: {
        ...typography.screenTitle,
        marginBottom: 8,
    },
    severityRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    severityLabel: {
        ...typography.sectionHeader,
        color: colors.text.secondary,
    },
    explanationContainer: {
        marginVertical: 24,
        padding: 16,
        backgroundColor: colors.surface,
        borderRadius: 4,
    },
    explanationText: {
        ...typography.body,
        lineHeight: 20,
    },
    section: {
        marginTop: 16,
    },
    sectionTitle: {
        ...typography.sectionHeader,
        color: colors.text.secondary,
        marginBottom: 8,
    },
    obsText: {
        ...typography.body,
        color: colors.text.muted,
    }
});
