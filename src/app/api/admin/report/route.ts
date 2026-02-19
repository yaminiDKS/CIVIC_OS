import { NextRequest, NextResponse } from 'next/server';
import ollama from 'ollama';

export async function POST(req: NextRequest) {
    try {
        const { tickets } = await req.json();

        if (!tickets || !Array.isArray(tickets)) {
            return NextResponse.json({ error: 'Tickets data is required and must be an array' }, { status: 400 });
        }

        if (tickets.length === 0) {
            return NextResponse.json({ report: "No reports have been submitted yet. The city is currently clear!" });
        }

        const ticketsSummary = tickets.map(t => ({
            type: t.type,
            severity: t.severity,
            status: t.status,
            location: t.location,
            description: t.description,
            timestamp: t.timestamp
        }));

        console.log(`Generating AI summary for ${tickets.length} tickets with Ollama qwen3-vl:2b...`);

        const response = await ollama.chat({
            model: 'qwen3-vl:2b',
            messages: [
                {
                    role: 'system',
                    content: `You are the CivicOS Intelligence Analyst. 
                    Your task is to analyze a list of civic complaints and generate a professional, concise executive summary report for city authorities.
                    
                    Format your response in professional Markdown.
                    Include:
                    1. **Overview**: A high-level summary of the current state of the city.
                    2. **Key Trends**: Identify recurring issues (e.g., "Multiple potholes reported in Sector 4").
                    3. **Priority Areas**: List the most severe issues that need immediate attention.
                    4. **Civic Health Recommendation**: A closing statement on what actions should be prioritized.
                    
                    Keep the tone professional and data-driven.`
                },
                {
                    role: 'user',
                    content: `Here is the data for the current civic reports:
                    ${JSON.stringify(ticketsSummary, null, 2)}
                    
                    Generate the executive summary report.`
                }
            ],
            options: {
                temperature: 0.7
            }
        });

        const report = response.message.content;

        return NextResponse.json({ report });

    } catch (error) {
        console.error('Ollama Reporting Error:', error);
        return NextResponse.json({
            error: 'Failed to generate report with AI. Ensure Ollama is running.',
            details: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}
