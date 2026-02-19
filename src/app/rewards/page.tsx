'use client'

import React, { useState, useRef } from 'react';
import { useMockData, GoodDeed } from '@/context/MockDataContext';
import { BottomNav } from '@/components/ui/BottomNav';
import { RewardsWidget } from '@/components/user/RewardsWidget';
import { Button } from '@/components/ui/Button';
import { Camera, Gift, History, Star, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function RewardsPage() {
    const { currentUser, addGoodDeed } = useMockData();
    const [activeTab, setActiveTab] = useState<'redeem' | 'history'>('redeem');
    const [isVerifying, setIsVerifying] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsVerifying(true);
        const reader = new FileReader();
        reader.onloadend = async () => {
            const imageData = reader.result as string;
            try {
                const response = await fetch('/api/analyze/deed', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ image: imageData }),
                });

                const data = await response.json();

                if (data.isValid) {
                    addGoodDeed({
                        image: imageData,
                        description: data.description,
                    }, data.points);
                    alert(`Verified! ${data.description}. You earned ${data.points} points.`);
                } else {
                    alert(`Verification failed: ${data.description || 'This does not look like a civic good deed.'}`);
                }
            } catch (error) {
                console.error("Verification error:", error);
                alert("AI verification service is currently unavailable.");
            } finally {
                setIsVerifying(false);
                if (fileInputRef.current) fileInputRef.current.value = '';
            }
        };
        reader.readAsDataURL(file);
    };

    const coupons = [
        { id: 1, title: 'Free Coffee', cost: 500, img: '☕' },
        { id: 2, title: 'Movie Ticket 50% Off', cost: 1000, img: '🎬' },
        { id: 3, title: 'Metro Pass (1 Day)', cost: 2000, img: '🚇' },
    ];

    const history = currentUser?.goodDeeds || [];

    return (
        <div className="min-h-screen bg-gray-50 pb-24">
            <header className="bg-white p-4 sticky top-0 z-10 shadow-sm flex justify-between items-center">
                <h1 className="text-lg font-bold">Rewards & Impact</h1>
                <div className="bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-full flex items-center gap-2">
                    <div className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center">
                        <Star className="w-3 h-3 text-white fill-white" />
                    </div>
                    <span className="text-sm font-black text-indigo-700">{currentUser?.points || 0} Pts</span>
                </div>
            </header>

            <main className="p-6">
                <RewardsWidget />

                <div className="my-6">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                    />
                    <Button
                        fullWidth
                        disabled={isVerifying}
                        className={`${isVerifying ? 'bg-slate-400' : 'bg-green-600 hover:bg-green-700'} text-white shadow-lg h-14`}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {isVerifying ? (
                            <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                AI Verifying Deed...
                            </>
                        ) : (
                            <>
                                <Camera className="w-5 h-5 mr-2" />
                                Upload Good Deed (+50 Pts)
                            </>
                        )}
                    </Button>
                    <p className="text-xs text-center text-gray-400 mt-2">
                        Upload proof of community service to earn extra points.
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="flex border-b">
                        <button
                            className={`flex-1 py-3 text-sm font-medium ${activeTab === 'redeem' ? 'text-black border-b-2 border-black' : 'text-gray-500'}`}
                            onClick={() => setActiveTab('redeem')}
                        >
                            Redeem Points
                        </button>
                        <button
                            className={`flex-1 py-3 text-sm font-medium ${activeTab === 'history' ? 'text-black border-b-2 border-black' : 'text-gray-500'}`}
                            onClick={() => setActiveTab('history')}
                        >
                            History
                        </button>
                    </div>

                    <div className="p-4">
                        {activeTab === 'redeem' ? (
                            <div className="space-y-4">
                                {coupons.map(coupon => (
                                    <div key={coupon.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                                        <div className="flex items-center gap-3">
                                            <div className="text-2xl">{coupon.img}</div>
                                            <div>
                                                <p className="font-bold text-sm">{coupon.title}</p>
                                                <p className="text-xs text-gray-500">{coupon.cost} Pts</p>
                                            </div>
                                        </div>
                                        <Button size="sm" variant="outline" disabled={(currentUser?.points || 0) < coupon.cost}>
                                            Redeem
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {history.length === 0 ? (
                                    <p className="text-center text-gray-400 text-sm py-4">No verified deeds yet.</p>
                                ) : (
                                    history.map((deed) => (
                                        <div key={deed.id} className="flex items-center justify-between text-sm p-3 bg-gray-50 rounded-lg border border-gray-100">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 rounded bg-gray-200 overflow-hidden flex-shrink-0">
                                                    <img src={deed.image} alt="Deed" className="w-full h-full object-cover" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-900">{deed.description}</span>
                                                    <span className="text-[10px] text-gray-400">
                                                        {new Date(deed.timestamp).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center text-green-600 font-bold">
                                                <CheckCircle2 className="w-4 h-4 mr-1" />
                                                +50
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <BottomNav />
        </div>
    );
}
