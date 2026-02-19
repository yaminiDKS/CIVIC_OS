'use client'

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, PlusCircle, Gift, User } from 'lucide-react';

export const BottomNav = () => {
    const pathname = usePathname();

    const isActive = (path: string) => pathname === path;

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 flex justify-between items-center z-50">
            <Link href="/dashboard" className={`flex flex-col items-center ${isActive('/dashboard') ? 'text-black' : 'text-gray-400'}`}>
                <Home className="w-6 h-6" />
                <span className="text-[10px] mt-1">Home</span>
            </Link>

            <Link href="/submit" className="flex flex-col items-center text-black -mt-8">
                <div className="bg-black text-white rounded-full p-4 shadow-lg ring-4 ring-white">
                    <PlusCircle className="w-8 h-8" />
                </div>
                <span className="text-[10px] mt-1 font-medium">Report</span>
            </Link>

            <Link href="/rewards" className={`flex flex-col items-center ${isActive('/rewards') ? 'text-black' : 'text-gray-400'}`}>
                <Gift className="w-6 h-6" />
                <span className="text-[10px] mt-1">Rewards</span>
            </Link>
        </div>
    );
};
