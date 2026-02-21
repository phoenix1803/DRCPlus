import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import DocumentPicker from 'react-native-document-picker';
import RNFS from 'react-native-fs';
import { AppHeader } from '../components/AppHeader';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing } from '../theme/spacing';
import { getRecentProjects, Project } from '../storage/projects';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { parseKiCadFile, ParsedPCB } from '../pcb/parser';

export const ProjectImportScreen = () => {
    const navigation = useNavigation<any>();
    const recentProjects = getRecentProjects();
    const [loading, setLoading] = useState(false);

    const handleImport = async () => {
        try {
            const res = await DocumentPicker.pick({
                type: [DocumentPicker.types.allFiles],
            });

            const fileUri = res[0].uri;
            const fileName = res[0].name || 'unknown.kicad_pcb';

            setLoading(true);

            const destPath = `${RNFS.CachesDirectoryPath}/${fileName}`;
            await RNFS.copyFile(fileUri, destPath);

            const parsedData = await parseKiCadFile(destPath);

            setLoading(false);

            navigation.navigate('BoardOverview', {
                project: {
                    id: 'temp_import',
                    filename: fileName,
                    date: new Date().toISOString().split('T')[0],
                    boardSize: parsedData.width > 0 ? `${parsedData.width.toFixed(0)}mm × ${parsedData.height.toFixed(0)}mm` : 'Unknown',
                    layers: parsedData.layers,
                    nets: parsedData.nets,
                    vias: parsedData.vias,
                    fileUri: destPath,
                    parsedData: parsedData // Pass full data for preview
                }
            });

        } catch (err) {
            setLoading(false);
            if (DocumentPicker.isCancel(err)) {
            } else {
                console.error(err);
                Alert.alert('Import Error', 'Failed to import or parse the file.');
            }
        }
    };

    const renderItem = ({ item }: { item: Project }) => (
        <TouchableOpacity style={styles.projectRow} onPress={() => navigation.navigate('BoardOverview', { project: item })}>
            <View style={styles.iconContainer}>
                <Icon name="description" size={20} color={colors.icon} />
            </View>
            <View style={styles.projectInfo}>
                <Text style={styles.filename}>{item.filename}</Text>
                <Text style={styles.metadata}>{item.date} • {item.boardSize}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <AppHeader title="DRC+" />

            <View style={styles.mainArea}>
                <TouchableOpacity style={styles.importButton} onPress={handleImport} disabled={loading}>
                    <Icon name="file-upload" size={48} color={colors.text.secondary} />
                    <Text style={styles.importText}>{loading ? 'Parsing...' : 'Import PCB Layout'}</Text>
                    <Text style={styles.supportedText}>Supported formats: KiCad (.kicad_pcb)</Text>
                </TouchableOpacity>

                <Text style={styles.sectionHeader}>Recent Projects</Text>
                <FlatList
                    data={recentProjects}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    style={styles.list}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    mainArea: {
        padding: spacing.padding,
        flex: 1,
    },
    importButton: {
        alignItems: 'center',
        padding: 40,
        borderWidth: 1,
        borderColor: colors.divider,
        borderStyle: 'dashed',
        marginBottom: 32,
    },
    importText: {
        ...typography.sectionHeader,
        marginTop: 16,
        marginBottom: 8,
    },
    supportedText: {
        ...typography.metadata,
    },
    sectionHeader: {
        ...typography.sectionHeader,
        color: colors.text.muted,
        marginBottom: 16,
    },
    list: {
        flex: 1,
    },
    projectRow: {
        flexDirection: 'row',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
        alignItems: 'center',
    },
    iconContainer: {
        marginRight: 16,
    },
    projectInfo: {
        flex: 1,
    },
    filename: {
        ...typography.body,
        marginBottom: 4,
    },
    metadata: {
        ...typography.metadata,
    }
});
