import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';

interface AppHeaderProps {
    title?: string;
    onBack?: () => void;
    actionIcon?: string;
    onAction?: () => void;
}

export const AppHeader = ({ title = 'DRC+', onBack, actionIcon, onAction }: AppHeaderProps) => {
    return (
        <SafeAreaView edges={['top']} style={styles.safeArea}>
            <View style={styles.container}>
                {onBack && (
                    <TouchableOpacity onPress={onBack} style={styles.iconButton}>
                        <Icon name="arrow-back" size={24} color={colors.icon} />
                    </TouchableOpacity>
                )}
                <Text style={[styles.title, !onBack && styles.titleNoBack]}>{title}</Text>
                {actionIcon && (
                    <TouchableOpacity onPress={onAction} style={styles.iconButton}>
                        <Icon name={actionIcon} size={24} color={colors.icon} />
                    </TouchableOpacity>
                )}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        backgroundColor: colors.background,
    },
    container: {
        height: 56,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.background,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
        paddingHorizontal: spacing.padding,
    },
    title: {
        ...typography.screenTitle,
        flex: 1,
        marginLeft: 16,
    },
    titleNoBack: {
        marginLeft: 0,
    },
    iconButton: {
        padding: 4,
    },
});
