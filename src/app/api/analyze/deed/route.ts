import { NextRequest, NextResponse } from 'next/server';
import ollama from 'ollama';

export async function POST(req: NextRequest) {
    try {
        const { image } = await req.json();

        if (!image) {
            return NextResponse.json({ error: 'Image data is required' }, { status: 400 });
        }

        const base64Data = image.split(',')[1];

        console.log("Analyzing good deed with Ollama qwen3-vl:2b...");

        const response = await ollama.chat({
            model: 'qwen3-vl:2b',
            messages: [
                {
                    role: 'system',
                    content: `You are an AI Civic Good Deed Verifier.
                    Analyze the image and determine if it shows someone performing a community service, a positive civic action, or an eco-friendly activity. 
                    Valid activities include: 
                    - Cleaning or picking up trash
                    - Repairing public infrastructure
                    - Helping others in the community
                    - Planting trees or gardening
                    - Sustainable travel like Walking or Cycling
                    
                    Respond ONLY with a JSON object in the following format:
                    {
                        "isValid": boolean,
                        "description": "A short one-sentence description of the good deed or activity"
                    }`
                },
                {
                    role: 'user',
                    content: 'Verify if this is a valid good deed.',
                    images: [base64Data]
                }
            ],
            options: {
                temperature: 0
            },
            format: 'json'
        });

        const result = JSON.parse(response.message.content);
        console.log("Deed Verification Result:", result);

        return NextResponse.json({
            isValid: result.isValid,
            description: result.description,
            points: result.isValid ? 50 : 0
        });

    } catch (error) {
        console.error('Deed Verification Error:', error);
        return NextResponse.json({
            error: 'Failed to verify deed with AI.',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
