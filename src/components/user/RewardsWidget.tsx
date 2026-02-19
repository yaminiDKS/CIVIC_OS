import React from 'react';
import { useMockData } from '@/context/MockDataContext';
import { Trophy, Zap } from 'lucide-react';

export const RewardsWidget = () => {
    const { currentUser } = useMockData();

    if (!currentUser) return null;

    return (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-5 text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>

            <div className="flex justify-between items-center relative z-10">
                <div className="flex flex-col">
                    <span className="text-xs font-bold opacity-80 uppercase tracking-wider mb-1">Civic Points</span>
                    <span className="text-4xl font-extrabold tracking-tighter">{currentUser.points}</span>
                </div>
                <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg px-3 py-1.5">
                    <Zap className="w-5 h-5 text-yellow-300 fill-yellow-300" />
                    <span className="font-bold text-sm text-white">{currentUser.streak} Day Streak</span>
                </div>
            </div>
            <div className="mt-5 flex items-center justify-between text-sm font-semibold bg-black/20 backdrop-blur-sm rounded-lg p-3 border border-white/10">
                <span>Next Reward: Free Coffee</span>
                <Trophy className="w-4 h-4 text-yellow-300" />
            </div>
        </div>
    );
};
