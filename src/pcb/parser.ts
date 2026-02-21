// A simple S-Expression parser for KiCad PCB files
import RNFS from 'react-native-fs';

export interface ParsedPCB {
    layers: number;
    nets: number;
    vias: number;
    width: number; // mm
    height: number; // mm
    tracks: Segment[];
    viasList: Via[];
    rawText: string; // Extracted text for AI analysis
}

export interface Segment {
    start: { x: number; y: number };
    end: { x: number; y: number };
    width: number;
    layer: string;
    net: number;
}

export interface Via {
    at: { x: number; y: number };
    size: number;
    drill: number;
    net: number;
}

export const parseKiCadFile = async (uri: string): Promise<ParsedPCB> => {
    try {
        const content = await RNFS.readFile(uri, 'utf8');
        return parseSExpression(content);
    } catch (e) {
        console.error('Error reading file:', e);
        throw new Error('Failed to read PCB file');
    }
};

const parseSExpression = (content: string): ParsedPCB => {
    // 1. Count layers
    const layersMatch = content.match(/\(layers\s*\([\s\S]*?\)\)/);
    let layersCount = 2; // Default
    if (layersMatch) {
        const signalLayers = layersMatch[0].match(/\([0-9]+\s+"[^"]+"\s+signal\)/g);
        if (signalLayers) {
            layersCount = signalLayers.length;
        }
    }

    // 2. Count nets
    const netsMatches = content.match(/\(net\s+[0-9]+\s+"[^"]*"\)/g);
    const netsCount = netsMatches ? netsMatches.length : 0;

    // 3. Extract segments (tracks)
    const tracks: Segment[] = [];
    const segmentRegex = /\(segment\s+\(start\s+([0-9.]+)\s+([0-9.]+)\)\s+\(end\s+([0-9.]+)\s+([0-9.]+)\)\s+\(width\s+([0-9.]+)\)\s+\(layer\s+"([^"]+)"\)\s+\(net\s+([0-9]+)\)/g;

    let match;
    while ((match = segmentRegex.exec(content)) !== null) {
        tracks.push({
            start: { x: parseFloat(match[1]), y: parseFloat(match[2]) },
            end: { x: parseFloat(match[3]), y: parseFloat(match[4]) },
            width: parseFloat(match[5]),
            layer: match[6],
            net: parseInt(match[7], 10),
        });
    }

    // 4. Extract vias (count for now)
    const viasMatches = content.match(/\(via\s+\(at/g);
    const viasCount = viasMatches ? viasMatches.length : 0;
    // TODO: Populate viasList for preview if needed, but tracks are usually enough for visual context

    // 5. Board size
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const edgeRegex = /\(gr_line\s+\(start\s+([0-9.]+)\s+([0-9.]+)\)\s+\(end\s+([0-9.]+)\s+([0-9.]+)\)\s+\(layer\s+"Edge\.Cuts"\)/g;

    let edgeFound = false;
    while ((match = edgeRegex.exec(content)) !== null) {
        edgeFound = true;
        const x1 = parseFloat(match[1]);
        const y1 = parseFloat(match[2]);
        const x2 = parseFloat(match[3]);
        const y2 = parseFloat(match[4]);

        minX = Math.min(minX, x1, x2);
        minY = Math.min(minY, y1, y2);
        maxX = Math.max(maxX, x1, x2);
        maxY = Math.max(maxY, y1, y2);
    }

    let width = 0;
    let height = 0;
    if (edgeFound && minX !== Infinity) {
        width = maxX - minX;
        height = maxY - minY;
    } else {
        // Fallback: estimate from tracks
        tracks.forEach(t => {
            minX = Math.min(minX, t.start.x, t.end.x);
            maxX = Math.max(maxX, t.start.x, t.end.x);
            minY = Math.min(minY, t.start.y, t.end.y);
            maxY = Math.max(maxY, t.start.y, t.end.y);
        });
        if (minX !== Infinity) {
            width = maxX - minX;
            height = maxY - minY;
        }
    }

    // 6. Extract Text for AI
    // Grab the first 2000 chars (header) + any gr_text elements
    let rawText = content.substring(0, 2000);
    const textMatches = content.matchAll(/\(gr_text\s+"([^"]+)"/g);
    for (const tm of textMatches) {
        rawText += `\nText found: ${tm[1]}`;
    }

    return {
        layers: layersCount,
        nets: netsCount,
        vias: viasCount,
        width,
        height,
        tracks,
        viasList: [],
        rawText
    };
};
