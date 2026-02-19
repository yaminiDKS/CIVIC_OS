'use client'

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useMockData } from '@/context/MockDataContext';
import { Button } from '@/components/ui/Button';
import { Camera, MapPin, Loader2, ArrowLeft } from 'lucide-react';
import { BottomNav } from '@/components/ui/BottomNav';
import Link from 'next/link';

export default function SubmitComplaintPage() {
    const router = useRouter();
    const { addTicket } = useMockData();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [image, setImage] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analyzed, setAnalyzed] = useState(false);

    // Form State
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('Fetching GPS...');
    const [category, setCategory] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                setImage(result);
                simulateAIAnalysis(result);
            };
            reader.readAsDataURL(file);
        }
    };

    const simulateAIAnalysis = async (imageData: string) => {
        setIsAnalyzing(true);
        // Mock location fetch - consistently use mock for now as geolocation needs https/permission
        setTimeout(() => {
            setLocation('123, Main Street, Indiranagar');
        }, 1000);

        try {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ image: imageData }),
            });

            if (!response.ok) {
                throw new Error('AI Analysis failed');
            }

            const data = await response.json();

            setCategory(data.category);
            setDescription(data.description);
            // Store severity for submission but we don't display it explicitly in the result view yet

            setAnalyzed(true);
        } catch (error) {
            console.error('Analysis error:', error);
            alert('AI Analysis failed. Please try again or fill details manually.');
            setCategory('Unclassified');
            setDescription('Could not analyze image.');
            setAnalyzed(true); // Allow manual entry on failure
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!image) return;

        const ticketData = {
            image,
            type: category as any,
            severity: 3 as 1 | 2 | 3 | 4 | 5,
            location,
            description,
            userId: 'user-1'
        };

        addTicket(ticketData);

        // Log the complaint
        fetch('/api/log/complaint', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ticketId: 'C-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
                userId: 'user-1',
                type: category,
                severity: 3,
                location,
                description
            }),
        }).catch(err => console.error("Logging failed", err));

        router.push('/dashboard');
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-24 font-sans">
            <header className="bg-white/80 backdrop-blur-md p-4 sticky top-0 z-10 shadow-sm border-b border-slate-200 flex items-center">
                <Link href="/dashboard" className="mr-4 p-2 hover:bg-slate-100 rounded-full transition-colors">
                    <ArrowLeft className="w-6 h-6 text-slate-700" />
                </Link>
                <h1 className="text-xl font-bold text-slate-900">New Complaint</h1>
            </header>

            <main className="p-6">
                {!image ? (
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full aspect-square bg-white rounded-3xl border-2 border-dashed border-primary/30 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50/50 hover:border-primary transition-all shadow-sm group outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    >
                        <div className="w-20 h-20 bg-blue-100/50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Camera className="w-10 h-10 text-primary" />
                        </div>
                        <p className="text-slate-900 font-bold text-lg">Tap to Upload Image</p>
                        <p className="text-sm text-slate-500 mt-2 text-center px-8">AI will analyze the issue automatically</p>
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/*"
                            onChange={handleFileChange}
                        />
                    </button>
                ) : (
                    <div className="space-y-6">
                        <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-lg border border-slate-200">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={image} alt="Capture" className="w-full h-full object-cover" />
                            <button
                                type="button"
                                onClick={() => setImage(null)}
                                className="absolute top-3 right-3 bg-black/60 hover:bg-black/80 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-bold transition-colors"
                            >
                                Retake Photo
                            </button>
                        </div>

                        {isAnalyzing ? (
                            <div className="bg-blue-50/80 border border-blue-100 p-8 rounded-2xl flex flex-col items-center justify-center text-primary animate-pulse">
                                <Loader2 className="w-12 h-12 animate-spin mb-4" />
                                <p className="font-bold text-lg text-slate-900">Gemini AI is Analyzing...</p>
                                <p className="text-sm text-slate-600 mt-1">Identifying issue type and severity</p>
                            </div>
                        ) : analyzed && (
                            <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in-up">
                                <div className="bg-green-50/80 border border-green-200 p-5 rounded-2xl shadow-sm">
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-xs text-green-700 uppercase font-black tracking-wider">AI Detected Issue</p>
                                        <span className="bg-green-200 text-green-800 text-[10px] px-2 py-0.5 rounded-full font-bold">CONFIDENCE: HIGH</span>
                                    </div>
                                    <p className="text-2xl font-extrabold text-slate-900">{category}</p>
                                    <p className="text-sm text-slate-600 mt-2 items-center flex font-medium">
                                        <MapPin className="w-4 h-4 mr-1.5 text-primary" /> {location}
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                                    <textarea
                                        className="w-full p-4 border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none h-32 text-slate-900 shadow-sm"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                    />
                                </div>

                                <Button type="submit" fullWidth size="lg" className="shadow-xl shadow-primary/20 h-14 text-lg">
                                    Submit Report
                                </Button>
                            </form>
                        )}
                    </div>
                )}
            </main>

            <BottomNav />
        </div>
    );
}
