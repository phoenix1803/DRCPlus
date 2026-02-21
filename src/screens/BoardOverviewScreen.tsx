import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppHeader } from '../components/AppHeader';
import { PrimaryButton } from '../components/PrimaryButton';
import { BoardPreview } from '../components/BoardPreview';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';

export const BoardOverviewScreen = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const project = route.params?.project;

    return (
        <View style={styles.container}>
            <AppHeader title="Board Overview" onBack={() => navigation.goBack()} />

            <View style={styles.content}>
                <Text style={styles.sectionHeader}>PROJECT SUMMARY</Text>

                {project && (
                    <View style={styles.metricsContainer}>
                        <View style={styles.metricRow}>
                            <Text style={styles.metricLabel}>Filename</Text>
                            <Text style={styles.metricValue}>{project.filename}</Text>
                        </View>
                        <View style={styles.metricRow}>
                            <Text style={styles.metricLabel}>Layers</Text>
                            <Text style={styles.metricValue}>{project.layers}</Text>
                        </View>
                        <View style={styles.metricRow}>
                            <Text style={styles.metricLabel}>Nets</Text>
                            <Text style={styles.metricValue}>{project.nets}</Text>
                        </View>
                        <View style={styles.metricRow}>
                            <Text style={styles.metricLabel}>Vias</Text>
                            <Text style={styles.metricValue}>{project.vias}</Text>
                        </View>
                        <View style={styles.metricRow}>
                            <Text style={styles.metricLabel}>Board Size</Text>
                            <Text style={styles.metricValue}>{project.boardSize}</Text>
                        </View>
                    </View>
                )}

                {/* Pass parsedData to Preview */}
                <BoardPreview data={project?.parsedData} />

                <View style={styles.actionContainer}>
                    <PrimaryButton
                        title="RUN LOCAL ANALYSIS"
                        onPress={() => navigation.navigate('AnalysisProgress', { fileUri: project?.fileUri })}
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
    },
    content: {
        flex: 1,
        padding: spacing.padding,
    },
    sectionHeader: {
        ...typography.sectionHeader,
        color: colors.text.muted,
        marginBottom: 16,
        textTransform: 'uppercase',
    },
    metricsContainer: {
        marginBottom: 16,
    },
    metricRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
    },
    metricLabel: {
        ...typography.body,
        color: colors.text.secondary,
    },
    metricValue: {
        ...typography.body,
        fontFamily: 'Inter',
        maxWidth: '60%',
    },
    actionContainer: {
        marginTop: 'auto',
    }
});
