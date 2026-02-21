import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { ParsedPCB } from '../pcb/parser';

interface BoardPreviewProps {
    data?: ParsedPCB;
}

export const BoardPreview = ({ data }: BoardPreviewProps) => {
    if (!data || !data.tracks || data.tracks.length === 0) {
        return (
            <View style={styles.container}>
                <View style={styles.placeholderBoard}>
                    <Text style={styles.label}>NO PREVIEW AVAILABLE</Text>
                </View>
            </View>
        );
    }

    // Calculate bounding box for SVG viewBox
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    data.tracks.forEach(t => {
        minX = Math.min(minX, t.start.x, t.end.x);
        maxX = Math.max(maxX, t.start.x, t.end.x);
        minY = Math.min(minY, t.start.y, t.end.y);
        maxY = Math.max(maxY, t.start.y, t.end.y);
    });

    // Add padding
    const padding = 5;
    minX -= padding;
    minY -= padding;
    maxX += padding;
    maxY += padding;

    const width = maxX - minX;
    const height = maxY - minY;
    const viewBox = `${minX} ${minY} ${width} ${height}`;

    return (
        <View style={styles.container}>
            <Svg
                width="100%"
                height="100%"
                viewBox={viewBox}
                style={styles.svg}
            >
                {/* Render Board Outline if dimensions known (using rect for simplicity if edge cuts not fully parsed) */}
                {data.width > 0 && data.height > 0 && (
                    <Rect
                        x={minX + padding}
                        y={minY + padding}
                        width={data.width}
                        height={data.height}
                        stroke={colors.divider}
                        strokeWidth="0.5"
                        fill="none"
                    />
                )}

                {/* Render Tracks */}
                {data.tracks.map((track, index) => (
                    <Line
                        key={index}
                        x1={track.start.x}
                        y1={track.start.y}
                        x2={track.end.x}
                        y2={track.end.y}
                        stroke={track.layer.startsWith('F') ? '#D32F2F' : '#1976D2'} // Red for Front, Blue for Back
                        strokeWidth={track.width}
                        opacity={0.8}
                        strokeLinecap="round"
                    />
                ))}
            </Svg>
            <Text style={styles.label}>PREVIEW</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        minHeight: 200,
        backgroundColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.divider,
        marginVertical: spacing.padding,
        overflow: 'hidden',
    },
    placeholderBoard: {
        width: 200,
        height: 140,
        backgroundColor: '#1E2025',
        borderWidth: 1,
        borderColor: '#3A3D45',
        justifyContent: 'center',
        alignItems: 'center',
    },
    svg: {
        backgroundColor: '#0E0F11',
    },
    label: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        color: colors.text.muted,
        fontSize: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        paddingHorizontal: 4,
        borderRadius: 2,
    },
});
