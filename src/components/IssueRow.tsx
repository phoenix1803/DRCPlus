import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';

interface IssueRowProps {
    summary: string;
    severity: 'critical' | 'warning' | 'advisory';
    onPress: () => void;
}

export const IssueRow = ({ summary, severity, onPress }: IssueRowProps) => {
    const getSeverityColor = () => {
        switch (severity) {
            case 'critical': return colors.status.critical;
            case 'warning': return colors.status.warning;
            case 'advisory': return colors.status.advisory;
            default: return colors.text.muted;
        }
    };

    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <View style={[styles.dot, { backgroundColor: getSeverityColor() }]} />
            <Text style={styles.text} numberOfLines={1}>{summary}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 12,
    },
    text: {
        ...typography.body,
        flex: 1,
    },
});
