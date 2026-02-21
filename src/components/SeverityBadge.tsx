import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

interface SeverityBadgeProps {
    severity: 'critical' | 'warning' | 'advisory';
}

export const SeverityBadge = ({ severity }: SeverityBadgeProps) => {
    // Note: User requested "No badges, no pills" for list, but used in Detail?
    // "Severity: Critical" text in Detail top.
    // I'll make this a simple text display as per "No badges, no pills" instruction if possible,
    // but the file name implies a component. I'll make it just colored text.

    const getColor = () => {
        switch (severity) {
            case 'critical': return colors.status.critical;
            case 'warning': return colors.status.warning;
            case 'advisory': return colors.status.advisory;
            default: return colors.text.muted;
        }
    };

    return (
        <Text style={[styles.text, { color: getColor() }]}>
            {severity.charAt(0).toUpperCase() + severity.slice(1)}
        </Text>
    );
};

const styles = StyleSheet.create({
    text: {
        ...typography.sectionHeader,
    },
});
