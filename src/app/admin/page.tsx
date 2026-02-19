'use client'

import React, { useState } from 'react';
import Link from 'next/link';
import { useMockData, Ticket } from '@/context/MockDataContext';
import { Button } from '@/components/ui/Button';
import { Filter, MapPin, AlertTriangle, ArrowRight, Trash2 } from 'lucide-react';

const SeverityBadge = ({ level }: { level: number }) => {
    const colors = {
        1: 'bg-green-100 text-green-800',
        2: 'bg-blue-100 text-blue-800',
        3: 'bg-yellow-100 text-yellow-800',
        4: 'bg-orange-100 text-orange-800',
        5: 'bg-red-100 text-red-800',
    };
    return (
        <span className={`px-2 py-1 rounded-full text-xs font-bold ${colors[level as keyof typeof colors]}`}>
            Level {level}
        </span>
    );
};

export default function AdminDashboard() {
    const { tickets, deleteTicket } = useMockData();
    const [filter, setFilter] = useState<Ticket['status'] | 'all'>('all');
    const [aiReport, setAiReport] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [showModal, setShowModal] = useState(false);

    const generateAIReport = async () => {
        setIsGenerating(true);
        setShowModal(true);
        setAiReport(null);
        try {
            const response = await fetch('/api/admin/report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tickets }),
            });
            const data = await response.json();
            if (data.report) {
                setAiReport(data.report);
            } else if (data.error) {
                setAiReport(`Error: ${data.error}`);
            }
        } catch (error) {
            setAiReport('Failed to connect to the AI service. Please ensure Ollama is running.');
        } finally {
            setIsGenerating(false);
        }
    };

    const filteredTickets = tickets.filter(t => filter === 'all' ? true : t.status === filter);

    // Sort by severity (desc) then date (desc)
    const sortedTickets = [...filteredTickets].sort((a, b) => {
        if (b.severity !== a.severity) return b.severity - a.severity;
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    });

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <header className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">CivicOS Authority Portal</h1>
                    <p className="text-gray-500">Triage and resolve incoming civic reports.</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={generateAIReport}
                        className="border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                    >
                        ✨ AI Summary Report
                    </Button>
                    <Button variant="outline">Export xlsx</Button>
                </div>
            </header>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {/* Filters */}
                <div className="p-4 border-b border-gray-100 flex gap-2 overflow-x-auto">
                    <Filter className="w-5 h-5 text-gray-400 mr-2" />
                    {(['all', 'triage', 'assigned', 'wip', 'resolved', 'rejected'] as const).map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-3 py-1 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filter === status
                                ? 'bg-black text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Table Header */}
                <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider border-b">
                    <div className="col-span-1">Img</div>
                    <div className="col-span-1">Sev</div>
                    <div className="col-span-2">Type</div>
                    <div className="col-span-4">Location</div>
                    <div className="col-span-2">Status</div>
                    <div className="col-span-2">Action</div>
                </div>

                {/* List */}
                <div className="divide-y divide-gray-100">
                    {sortedTickets.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">No tickets found.</div>
                    ) : (
                        sortedTickets.map(ticket => (
                            <div key={ticket.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-gray-50 transition-colors">
                                <div className="col-span-1">
                                    <div className="w-10 h-10 rounded bg-gray-200 overflow-hidden">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={ticket.image} alt="" className="w-full h-full object-cover" />
                                    </div>
                                </div>
                                <div className="col-span-1">
                                    <SeverityBadge level={ticket.severity} />
                                </div>
                                <div className="col-span-2 font-medium text-gray-900 truncate">
                                    {ticket.type}
                                </div>
                                <div className="col-span-4 text-sm text-gray-600 truncate flex items-center">
                                    <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
                                    {ticket.location}
                                </div>
                                <div className="col-span-2">
                                    <span className={`inline-block px-2 py-1 rounded text-xs font-semibold uppercase ${ticket.status === 'resolved' ? 'bg-green-100 text-green-700' :
                                        ticket.status === 'triage' ? 'bg-yellow-100 text-yellow-700' :
                                            'bg-gray-100 text-gray-700'
                                        }`}>
                                        {ticket.status}
                                    </span>
                                </div>
                                <div className="col-span-2 text-right flex justify-end gap-2">
                                    <button
                                        onClick={() => {
                                            if (confirm('Are you sure you want to delete this report?')) {
                                                deleteTicket(ticket.id);
                                            }
                                        }}
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete Ticket"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                    <Link href={`/admin/ticket/${ticket.id}`}>
                                        <Button size="sm" variant="ghost" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                                            View <ArrowRight className="w-4 h-4 ml-1" />
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* AI Report Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                        onClick={() => !isGenerating && setShowModal(false)}
                    />
                    <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <h2 className="text-xl font-extrabold text-slate-900 flex items-center">
                                <span className="bg-indigo-100 text-indigo-600 p-1.5 rounded-lg mr-3">✨</span>
                                AI Executive Summary
                            </h2>
                            {!isGenerating && (
                                <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                    <ArrowRight className="w-5 h-5 rotate-180" />
                                </button>
                            )}
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 prose prose-slate max-w-none">
                            {isGenerating ? (
                                <div className="flex flex-col items-center justify-center py-20 space-y-4">
                                    <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                                    <p className="text-slate-500 font-medium animate-pulse">Analyzing civic data with Qwen3-VL...</p>
                                </div>
                            ) : (
                                <div className="whitespace-pre-wrap font-sans text-slate-700 leading-relaxed">
                                    {aiReport || "No data returned."}
                                </div>
                            )}
                        </div>

                        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                Powered by CivicOS AI Engine • Qwen3-VL:2B
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
