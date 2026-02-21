import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';

interface PrimaryButtonProps {
    title: string;
    onPress: () => void;
    disabled?: boolean;
    loading?: boolean;
}

export const PrimaryButton = ({ title, onPress, disabled, loading }: PrimaryButtonProps) => {
    return (
        <TouchableOpacity
            style={[styles.button, disabled && styles.disabled]}
            onPress={onPress}
            disabled={disabled || loading}
        >
            {loading ? (
                <ActivityIndicator color={colors.text.primary} />
            ) : (
                <Text style={[styles.text, disabled && styles.textDisabled]}>{title}</Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        height: 48,
        borderWidth: 1,
        borderColor: colors.text.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 0, // Rectangular
        backgroundColor: 'transparent', // No fill
    },
    disabled: {
        borderColor: colors.text.muted,
    },
    text: {
        ...typography.body,
        fontWeight: '500',
        textTransform: 'uppercase',
    },
    textDisabled: {
        color: colors.text.muted,
    },
});
