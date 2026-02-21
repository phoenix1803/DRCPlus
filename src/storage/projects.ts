import { ParsedPCB } from '../pcb/parser';

export interface Project {
    id: string;
    filename: string;
    date: string;
    boardSize: string;
    layers: number;
    nets: number;
    vias: number;
    fileUri?: string;
    parsedData?: ParsedPCB;
}

export const getRecentProjects = (): Project[] => {
    // Mock parsed data for previews
    const mockTracks1 = [
        { start: { x: 10, y: 10 }, end: { x: 50, y: 10 }, width: 0.5, layer: 'F.Cu', net: 1 },
        { start: { x: 50, y: 10 }, end: { x: 50, y: 30 }, width: 0.5, layer: 'F.Cu', net: 1 },
        { start: { x: 20, y: 20 }, end: { x: 60, y: 20 }, width: 0.2, layer: 'B.Cu', net: 2 }, // Thin track (violation)
        { start: { x: 60, y: 20 }, end: { x: 60, y: 40 }, width: 0.2, layer: 'B.Cu', net: 2 },
    ];

    const mockTracks2 = [
        { start: { x: 5, y: 5 }, end: { x: 30, y: 5 }, width: 0.3, layer: 'F.Cu', net: 1 },
        { start: { x: 30, y: 5 }, end: { x: 30, y: 30 }, width: 0.3, layer: 'F.Cu', net: 1 },
    ];

    return [
        {
            id: '1',
            filename: 'controller_v2.kicad_pcb',
            date: '2023-10-27',
            boardSize: '68mm × 42mm',
            layers: 4,
            nets: 126,
            vias: 312,
            parsedData: {
                layers: 4,
                nets: 126,
                vias: 312,
                width: 68,
                height: 42,
                tracks: mockTracks1,
                viasList: [],
                rawText: 'Header info... Board size A4 ...'
            }
        },
        {
            id: '2',
            filename: 'sensor_node.kicad_pcb',
            date: '2023-10-15',
            boardSize: '35mm × 35mm',
            layers: 2,
            nets: 45,
            vias: 89,
            parsedData: {
                layers: 2,
                nets: 45,
                vias: 89,
                width: 35,
                height: 35,
                tracks: mockTracks2,
                viasList: [],
                rawText: ''
            }
        },
    ];
};
