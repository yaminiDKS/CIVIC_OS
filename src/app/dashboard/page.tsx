'use client'

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMockData } from '@/context/MockDataContext';
import { RewardsWidget } from '@/components/user/RewardsWidget';
import { ComplaintList } from '@/components/user/ComplaintList';
import { BottomNav } from '@/components/ui/BottomNav';
import { Bell } from 'lucide-react';

export default function DashboardPage() {
    const { currentUser } = useMockData();
    const router = useRouter();

    useEffect(() => {
        if (!currentUser) {
            router.push('/login');
        }
    }, [currentUser, router]);

    if (!currentUser) return null;

    return (
        <div className="min-h-screen bg-slate-50 pb-24 font-sans">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md px-6 py-4 flex justify-between items-center sticky top-0 z-10 border-b border-slate-200">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Hello, {currentUser.role === 'guest' ? 'Guest' : 'Citizen'}!</h1>
                    <p className="text-sm font-medium text-slate-500">Let&apos;s clean up the city.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-full flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
                        <span className="text-sm font-black text-blue-700">{currentUser.points} Pts</span>
                    </div>
                    <button className="p-2 rounded-full hover:bg-slate-100 relative transition-colors">
                        <Bell className="w-6 h-6 text-slate-700" />
                        <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-error rounded-full border-2 border-white"></span>
                    </button>
                </div>
            </header>

            <main className="p-6 space-y-8">
                <div className="animate-fade-in-up">
                    <RewardsWidget />
                </div>

                <div className="animate-fade-in-up delay-100">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-slate-900">Recent Activity</h2>
                        <button className="text-sm text-primary font-semibold hover:underline">View All</button>
                    </div>
                    <ComplaintList />
                </div>
            </main>

            <BottomNav />
        </div>
    );
}
