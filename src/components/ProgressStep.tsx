import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';

interface ProgressStepProps {
    label: string;
    status: 'pending' | 'current' | 'completed';
}

export const ProgressStep = ({ label, status }: ProgressStepProps) => {
    return (
        <View style={styles.container}>
            <Text style={[
                styles.text,
                status === 'current' && styles.current,
                status === 'completed' && styles.completed
            ]}>
                {label}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingVertical: 8,
    },
    text: {
        ...typography.body,
        color: colors.text.secondary,
    },
    current: {
        color: colors.text.primary,
    },
    completed: {
        color: colors.text.muted,
    },
});
