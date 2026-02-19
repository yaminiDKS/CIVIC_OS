'use client'

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useMockData, Ticket } from '@/context/MockDataContext';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, MapPin, Clock, CheckCircle, Upload } from 'lucide-react';

export default function TicketDetailPage() {
    const router = useRouter();
    const params = useParams();
    const { tickets, updateTicketStatus } = useMockData();

    const [ticket, setTicket] = useState<Ticket | undefined>(undefined);
    const [status, setStatus] = useState<Ticket['status']>('triage');
    const [proofImage, setProofImage] = useState<string | null>(null);

    useEffect(() => {
        if (params.id) {
            const found = tickets.find(t => t.id === params.id);
            if (found) {
                setTicket(found);
                setStatus(found.status);
                setProofImage(found.proofOfFix || null);
            }
        }
    }, [params.id, tickets]);

    const handleStatusChange = (newStatus: Ticket['status']) => {
        setStatus(newStatus);
        if (newStatus !== 'resolved') {
            setProofImage(null); // Clear proof if not resolved
        }
    };

    const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProofImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        if (!ticket) return;

        if (status === 'resolved' && !proofImage) {
            alert("Proof of Fix is required for Resolved status.");
            return;
        }

        updateTicketStatus(ticket.id, status, proofImage || undefined);
        router.push('/admin');
    };

    if (!ticket) return <div className="p-8 text-center">Loading ticket...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6 flex justify-center">
            <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg overflow-hidden flex flex-col md:flex-row">
                {/* Left: Image */}
                <div className="md:w-1/2 bg-black flex items-center justify-center p-4 relative">
                    <Link href="/admin" className="absolute top-4 left-4 z-10 bg-white/20 p-2 rounded-full backdrop-blur hover:bg-white/40 text-white">
                        <ArrowLeft className="w-6 h-6" />
                    </Link>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ticket.image} alt="Report" className="max-h-[80vh] object-contain" />
                </div>

                {/* Right: Details & Action */}
                <div className="md:w-1/2 p-8 flex flex-col overflow-y-auto">
                    <div className="mb-6">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase mb-2 ${ticket.severity >= 4 ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                            Severity Level {ticket.severity}
                        </span>
                        <h2 className="text-2xl font-bold text-gray-900 mb-1">{ticket.type}</h2>
                        <p className="text-gray-500 flex items-center text-sm">
                            <MapPin className="w-4 h-4 mr-1" /> {ticket.location}
                        </p>
                        <p className="text-gray-400 text-xs mt-1 flex items-center">
                            <Clock className="w-3 h-3 mr-1" /> {new Date(ticket.timestamp).toLocaleString()}
                        </p>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg mb-8 text-sm text-gray-700 leading-relaxed border border-gray-100">
                        {ticket.description}
                    </div>

                    <div className="mt-auto space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Update Status</label>
                            <div className="grid grid-cols-2 gap-2">
                                {(['triage', 'assigned', 'wip', 'resolved', 'rejected'] as const).map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => handleStatusChange(s)}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium border flex items-center justify-center capitalize ${status === s
                                            ? 'bg-black text-white border-black'
                                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                            }`}
                                    >
                                        {s === 'resolved' && <CheckCircle className="w-3 h-3 mr-1" />}
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {status === 'resolved' && (
                            <div className="animate-fade-in">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Proof of Fix (Required)</label>
                                {!proofImage ? (
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer relative">
                                        <Upload className="w-8 h-8 mb-2" />
                                        <span className="text-sm">Upload Image</span>
                                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleProofUpload} accept="image/*" />
                                    </div>
                                ) : (
                                    <div className="relative rounded-lg overflow-hidden border border-gray-200">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={proofImage} alt="Proof" className="w-full h-48 object-cover" />
                                        <button
                                            onClick={() => setProofImage(null)}
                                            className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="pt-4 border-t border-gray-100">
                            <Button fullWidth size="lg" onClick={handleSave} disabled={status === 'resolved' && !proofImage}>
                                Save Updates & Notify Citizen
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
