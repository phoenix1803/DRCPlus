import { Message } from 'cactus-react-native';

export const generateIssueExplanation = async (
    cactusLM: any,
    issueSummary: string,
    context: string
) => {
    const messages: Message[] = [
        {
            role: 'system',
            content:
                'You are a PCB layout analysis engine. Explain issues concisely and technically.',
        },
        {
            role: 'user',
            content: `
Issue:
${issueSummary}

Context:
${context}

Explain why this matters.
`,
        },
    ];

    const result = await cactusLM.complete({
        messages,
        options: {
            maxTokens: 120,
            temperature: 0.2,
        },
    });

    return result.response;
};
