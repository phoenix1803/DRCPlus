import React from 'react';
import { View, Text, StyleSheet, SectionList } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { AppHeader } from '../components/AppHeader';
import { IssueRow } from '../components/IssueRow';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import { Issue } from '../pcb/analyzer';

export const IssuesListScreen = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const issues: Issue[] = route.params?.issues || [];

    // Group by severity
    const grouped = [
        {
            title: 'CRITICAL',
            data: issues.filter(i => i.severity === 'critical'),
            count: issues.filter(i => i.severity === 'critical').length
        },
        {
            title: 'WARNING',
            data: issues.filter(i => i.severity === 'warning'),
            count: issues.filter(i => i.severity === 'warning').length
        },
        {
            title: 'ADVISORY',
            data: issues.filter(i => i.severity === 'advisory'),
            count: issues.filter(i => i.severity === 'advisory').length
        },
    ].filter(g => g.data.length > 0);

    return (
        <View style={styles.container}>
            <AppHeader title="Issues" onBack={() => navigation.navigate('BoardOverview')} />

            <SectionList
                sections={grouped}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <IssueRow
                        summary={item.summary}
                        severity={item.severity}
                        onPress={() => navigation.navigate('IssueDetail', { issue: item })}
                    />
                )}
                renderSectionHeader={({ section: { title, count } }) => (
                    <View style={styles.header}>
                        <Text style={styles.headerText}>{title} ({count})</Text>
                    </View>
                )}
                contentContainerStyle={styles.listContent}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    listContent: {
        padding: spacing.padding,
    },
    header: {
        backgroundColor: colors.background,
        paddingVertical: 12,
        marginTop: 8,
    },
    headerText: {
        ...typography.sectionHeader,
        color: colors.text.muted,
    }
});
