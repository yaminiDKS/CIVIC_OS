import { NextRequest, NextResponse } from 'next/server';
import { logLogin } from '@/lib/excel';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { phone, role } = body;

        if (!phone) {
            return NextResponse.json({ error: 'Phone number is required' }, { status: 400 });
        }

        logLogin({
            timestamp: new Date().toISOString(),
            phone,
            role: role || 'citizen',
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Login logging error:', error);
        return NextResponse.json({ error: 'Failed to log login' }, { status: 500 });
    }
}
