import { parseKiCadFile, ParsedPCB } from './parser';
import { Message } from 'cactus-react-native';

export interface Issue {
    id: string;
    severity: 'critical' | 'warning' | 'advisory';
    summary: string;
    description?: string;
    context?: string; // For AI explanation
}

export const analyzeBoard = async (fileUri?: string, cactusLM?: any): Promise<{ issues: Issue[], stats?: any, parsedData?: ParsedPCB }> => {
    // Demo Project fallback
    if (!fileUri) {
        // Check if we have mock data in context? No, but we can assume if no fileUri 
        // and we are called, it might be a demo project.
        // However, the caller (AnalysisProgressScreen) passes fileUri from route.params.
        // If it's undefined, it's likely a demo project that didn't pass a fileUri.
        // Let's return mock issues for demo purposes.
        return {
            issues: [
                {
                    id: '1',
                    severity: 'critical',
                    summary: 'Differential pair spacing violation (USB_D+/D−)',
                    context: 'This differential pair deviates from consistent spacing for approximately 18 mm. Measured spacing varies between 4-7 mil.',
                    description: 'This differential pair deviates from consistent spacing for approximately 18 mm. This may introduce skew and degrade signal integrity at high data rates.'
                },
                {
                    id: '2',
                    severity: 'critical',
                    summary: 'Trace width below minimum near regulator',
                    context: 'Trace width is 6mil, required 10mil for 2A current.',
                },
                {
                    id: '3',
                    severity: 'warning',
                    summary: 'Sparse ground via stitching near MCU',
                    context: 'Ground plane continuity is interrupted.',
                },
            ],
            stats: { layers: 4, nets: 126, vias: 312, width: 68, height: 42 }
        };
    }

    // Real analysis
    const pcb = await parseKiCadFile(fileUri);
    const issues: Issue[] = [];

    // AI Size Detection
    if (pcb.width === 0 || pcb.height === 0) {
        if (cactusLM) {
            try {
                const sizeInfo = await detectSizeWithAI(cactusLM, pcb.rawText);
                if (sizeInfo) {
                    pcb.width = sizeInfo.width;
                    pcb.height = sizeInfo.height;

                    issues.push({
                        id: 'ai_size_detection',
                        severity: 'advisory',
                        summary: 'Board size detected via AI',
                        context: `Detected: ${sizeInfo.width}mm x ${sizeInfo.height}mm`,
                        description: `Geometry was missing, but AI found dimensions in text/comments: "${sizeInfo.reason}".`
                    });
                }
            } catch (e) {
                console.log('AI detection failed', e);
            }
        }
    }

    // Rule 1: Check Minimum Trace Width (e.g. 0.2mm)
    const MIN_WIDTH = 0.2;
    let narrowTracks = 0;

    pcb.tracks.forEach(track => {
        if (track.width < MIN_WIDTH) {
            narrowTracks++;
            if (issues.length < 5) { // Limit specific reports
                issues.push({
                    id: `width_${issues.length}`,
                    severity: 'critical',
                    summary: `Trace width ${track.width.toFixed(3)}mm below minimum ${MIN_WIDTH}mm`,
                    context: `Trace on layer ${track.layer} (Net ${track.net}) is too thin.`,
                    description: `Measured width is ${track.width.toFixed(3)}mm. Required minimum is ${MIN_WIDTH}mm. Thin traces may overheat or break.`
                });
            }
        }
    });

    if (narrowTracks > 5) {
        issues.push({
            id: 'width_summary',
            severity: 'critical',
            summary: `${narrowTracks} traces below minimum width (${MIN_WIDTH}mm)`,
            context: `Multiple violations detected across the board.`,
            description: `Found ${narrowTracks} segments violating the minimum width rule.`
        });
    }

    // Rule 2: Check Layers
    if (pcb.layers % 2 !== 0) {
        issues.push({
            id: 'layer_stackup',
            severity: 'warning',
            summary: 'Odd number of layers detected',
            context: `Layer count is ${pcb.layers}.`,
            description: 'Standard PCB manufacturing processes prefer even layer counts to prevent warping.'
        });
    }

    // Rule 3: Board Size
    if (pcb.width > 0 && pcb.width * pcb.height < 100) { // < 100mm^2
        issues.push({
            id: 'size_warning',
            severity: 'advisory',
            summary: 'Very small board area detected',
            context: `Area is ${(pcb.width * pcb.height).toFixed(1)} mm².`,
            description: 'Ensure panelization is used for assembly.'
        });
    }

    if (issues.length === 0) {
        issues.push({
            id: 'clean_pass',
            severity: 'advisory',
            summary: 'No critical violations found',
            context: 'Basic rules passed.',
            description: 'Manual review is still recommended.'
        });
    }

    return {
        issues,
        parsedData: pcb,
        stats: {
            layers: pcb.layers,
            nets: pcb.nets,
            vias: pcb.vias,
            width: pcb.width,
            height: pcb.height
        }
    };
};

const detectSizeWithAI = async (cactusLM: any, text: string): Promise<{ width: number, height: number, reason: string } | null> => {
    const messages: Message[] = [
        {
            role: 'system',
            content: 'You are a PCB parser helper. Extract board dimensions from the text. Return ONLY JSON format: {"width": number, "height": number, "reason": "found A4"}. If unknown, return null.'
        },
        {
            role: 'user',
            content: `Text content from PCB file:\n${text}\n\nExtract the board dimensions (width/height in mm) or standard size (A4=297x210, A3=420x297).`
        }
    ];

    const result = await cactusLM.complete({
        messages,
        options: { temperature: 0.1, maxTokens: 60 }
    });

    try {
        // Simple heuristic to parse JSON from potential markdown code block
        const jsonStr = result.response.replace(/```json/g, '').replace(/```/g, '').trim();
        const data = JSON.parse(jsonStr);
        if (data && data.width && data.height) {
            return data;
        }
    } catch (e) {
        // fallback regex on response
    }
    return null;
};
