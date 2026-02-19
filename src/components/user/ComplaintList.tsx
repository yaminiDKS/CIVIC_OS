import React from 'react';
import { useMockData, Ticket } from '@/context/MockDataContext';
import { MapPin, Clock, CheckCircle, AlertCircle, XCircle, Trash2 } from 'lucide-react';

const StatusBadge = ({ status }: { status: Ticket['status'] }) => {
    const styles = {
        triage: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        assigned: 'bg-blue-100 text-blue-800 border-blue-200',
        wip: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        resolved: 'bg-green-100 text-green-800 border-green-200',
        rejected: 'bg-red-100 text-red-800 border-red-200',
    };

    const icons = {
        triage: <Clock className="w-3 h-3 mr-1" />,
        assigned: <AlertCircle className="w-3 h-3 mr-1" />,
        wip: <AlertCircle className="w-3 h-3 mr-1" />,
        resolved: <CheckCircle className="w-3 h-3 mr-1" />,
        rejected: <XCircle className="w-3 h-3 mr-1" />,
    };

    return (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${styles[status]}`}>
            {icons[status]}
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
};

export const ComplaintList = () => {
    const { tickets, currentUser, deleteTicket } = useMockData();

    // Filter for current user's tickets
    const userTickets = tickets.filter(t => t.userId === currentUser?.id).map(t => ({
        ...t,
        category: 'report' as const
    }));

    // User's good deeds
    const userDeeds = (currentUser?.goodDeeds || []).map(d => ({
        ...d,
        id: d.id,
        image: d.image,
        type: d.description || 'Good Deed',
        status: d.status as Ticket['status'],
        timestamp: d.timestamp,
        location: 'Community Service',
        description: d.description,
        category: 'deed' as const,
        points: 50
    }));

    // Combine and sort by date
    const unifiedList = [...userTickets, ...userDeeds].sort((a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    const handleDelete = (e: React.MouseEvent, id: string, isDeed: boolean) => {
        e.stopPropagation();
        if (isDeed) {
            alert("Verified deeds cannot be deleted as they are part of your permanent impact record.");
        } else {
            if (confirm('Are you sure you want to delete this complaint?')) {
                deleteTicket(id);
            }
        }
    };

    if (unifiedList.length === 0) {
        return (
            <div className="text-center py-12 bg-white rounded-xl border-2 border-dashed border-slate-200">
                <p className="text-slate-600 font-medium">No activity yet.</p>
                <p className="text-xs text-slate-400 mt-1">Be a hero, report an issue or do a good deed!</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {unifiedList.map((item) => (
                <div key={item.id} className="group bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex gap-4 transition-all hover:shadow-md">
                    <div className="w-20 h-20 bg-slate-200 rounded-lg flex-shrink-0 relative overflow-hidden shadow-inner">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={item.image || 'https://placehold.co/100x100?text=No+Img'} alt="Activity" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex flex-col">
                                <span className={`text-[10px] uppercase font-black tracking-widest ${item.category === 'deed' ? 'text-green-600' : 'text-slate-400'}`}>
                                    {item.category === 'deed' ? '✨ IMPACT' : '📢 REPORT'}
                                </span>
                                <span className="font-bold text-slate-900 truncate text-base">{item.type}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                {item.category === 'deed' ? (
                                    <span className="bg-green-100 text-green-700 border border-green-200 px-2 py-1 rounded-full text-xs font-black">
                                        +50 PTS
                                    </span>
                                ) : (
                                    <StatusBadge status={item.status as Ticket['status']} />
                                )}
                                <button
                                    onClick={(e) => handleDelete(e, item.id, item.category === 'deed')}
                                    className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    title={item.category === 'deed' ? "Impact Record" : "Delete Complaint"}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <p className="text-sm text-slate-600 flex items-center mb-1 font-medium">
                            <MapPin className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                            <span className="truncate">{item.location}</span>
                        </p>
                        <p className="text-xs text-slate-400 font-medium ml-5">
                            {new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
};
