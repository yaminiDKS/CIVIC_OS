import { NextRequest, NextResponse } from 'next/server';
import { logComplaint } from '@/lib/excel';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { ticketId, userId, type, severity, location, description } = body;

        logComplaint({
            timestamp: new Date().toISOString(),
            ticketId,
            userId,
            type,
            severity,
            location,
            description,
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Complaint logging error:', error);
        return NextResponse.json({ error: 'Failed to log complaint' }, { status: 500 });
    }
}
