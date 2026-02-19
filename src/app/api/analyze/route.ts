import { NextRequest, NextResponse } from 'next/server';
import ollama from 'ollama';

export async function POST(req: NextRequest) {
    try {
        const { image } = await req.json();

        if (!image) {
            return NextResponse.json({ error: 'Image data is required' }, { status: 400 });
        }

        // Extract base64 (remove 'data:image/jpeg;base64,')
        // Ollama expects just the base64 string or file path
        const base64Data = image.split(',')[1];

        console.log("Analyzing image with Ollama qwen3-vl:2b...");

        const response = await ollama.chat({
            model: 'qwen3-vl:2b',
            messages: [
                {
                    role: 'system',
                    content: `You are an AI civic issue classifier.

Analyze the image and identify the main civic issue shown.

Respond with EXACTLY ONE lowercase word.
No spaces.
No punctuation.
No explanation.
No additional text.

Examples of valid responses:
pothole
garbage
flooding
sewage
encroachment
erosion
crack
damage
pollution

If no civic issue is visible, respond:
none`
                },
                {
                    role: 'user',
                    content: 'Identify the civic issue.',
                    images: [base64Data]
                }
            ],
            options: {
                temperature: 0
            }
        });

        const categoryRaw = response.message.content.trim().toLowerCase();
        console.log("Ollama Response:", categoryRaw);

        // Map the single-word response to our full JSON format
        let category = "Unclassified";
        let severity = 1;
        let description = "AI could not identify a clear issue.";

        // Simple mapping logic
        const severityMap: Record<string, number> = {
            pothole: 3,
            garbage: 3,
            flooding: 4,
            sewage: 5,
            encroachment: 2,
            erosion: 3,
            crack: 2,
            damage: 3,
            pollution: 4,
            none: 1
        };

        if (severityMap[categoryRaw]) {
            category = categoryRaw.charAt(0).toUpperCase() + categoryRaw.slice(1);
            severity = severityMap[categoryRaw];
            description = `AI identified a civic issue: ${category}.`;

            if (categoryRaw === 'none') {
                description = "No specific civic issue detected.";
            }
        } else {
            // Fallback for unexpected tokens
            category = categoryRaw;
            description = `AI Analysis returned: ${categoryRaw}`;
        }

        return NextResponse.json({
            category,
            severity,
            description
        });

    } catch (error) {
        console.error('Ollama Analysis Error:', error);
        return NextResponse.json({
            error: 'Failed to analyze image with Ollama. Make sure Ollama is running (`ollama serve`).',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
