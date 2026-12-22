
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { Link } from "react-router-dom";
import { ComplaintStatusBadge, FeeStatusBadge, LeaveStatusBadge } from "../components/StatusBadges";


export default function Dashboard(){
    const { user } = useAuth();
    const [complaints, setComplaints] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [fees, setFees] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([api.get('/complaints/mine'), api.get('/leaves/mine'), api.get('/fees/mine')])
            .then(([cRes, lRes, fRes]) => {
                setComplaints(cRes.data.complaints);
                setLeaves(lRes.data.leaves);
                setFees(fRes.data.fees);
            })
            .finally(() => setLoading(false));
    }, []);

    const pendingFees = fees.filter((f) => f.status !== 'paid');
    const totalDue = pendingFees.reduce((sum, f) => sum + f.amount, 0);

    return (
        <div className="mx-auto max-w-4xl px-6 py-10">
            <h1 className="font-display text-2xl font-bold">Hi {user?.name?.split(' ')[0]}</h1>
            <p className="mt-1 text-sm text-ink/60">
                {user?.room ? `You're staying in room ${user.room.roomNumber || ''}.` : "You haven't been allocated a room yet."}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                    ['Room', user?.room?.roomNumber || '--'],
                    ['Open complaints', complaints.filter((c) => c.status === 'open').length],
                    ['Pending leaves', leaves.filter((l) => l.status === 'pending').length],
                    ['Fees due', `₹${totalDue.toLocaleString('en-IN')}`],
                ].map(([label, value]) => (
                    <div key={label} className="card p-4 text-center">
                        <div className="font-display text-xl font-bold">{value}</div>
                        <div className="text-xs text-ink/50">{label}</div>
                    </div>
                ))}
            </div>

            {!user?.room && (
                <div className="mt-6 rounded-xl border border-clay/30 bg-clay/5 px-4 py-3 text-sm">
                    You don't have a room yet. <Link to="/rooms" className="font-semibold text-clay hover:underline">Browse available rooms</Link>
                </div>
            )}

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div>
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-sm font-bold">Complaints</h2>
                        <Link to="/complaints" className="text-xs font-medium text-forest hover:underline">View all</Link>
                    </div>
                    <div className="mt-3 space-y-2">
                        {loading && <p className="text-xs text-ink/40">Loading...</p>}
                        {complaints.slice(0, 3).map((c) => (
                            <div key={c._id} className="card p-3">
                                <p className="line-clamp-1 text-sm">{c.description}</p>
                                <div className="mt-1"><ComplaintStatusBadge status={c.status} /></div>
                            </div>
                        ))}
                        {!loading && complaints.length === 0 && <p className="text-xs text-ink/40">None yet.</p>}
                    </div>
                </div>

                <div>
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-sm font-bold">Leave requests</h2>
                        <Link to="/leaves" className="text-xs font-medium text-forest hover:underline">View all</Link>
                    </div>
                    <div className="mt-3 space-y-2">
                        {loading && <p className="text-xs text-ink/40">Loading...</p>}
                        {leaves.slice(0, 3).map((l) => (
                            <div key={l._id} className="card p-3">
                                <p className="text-sm">{l.description}</p>
                                <div className="mt-1"><LeaveStatusBadge status={l.status} /></div>
                            </div>
                        ))}
                        {!loading && leaves.length === 0 && <p className="text-xs text-ink/40">None yet.</p>}
                    </div>
                </div>

                <div>
                    <div className="flex items-center justify-between">
                        <h2 className="font-display text-sm font-bold">Fees</h2>
                        <Link to="/fees" className="text-xs font-medium text-forest hover:underline">View all</Link>
                    </div>
                    <div className="mt-3 space-y-2">
                        {loading && <p className="text-xs text-ink/40">Loading...</p>}
                        {fees.slice(0, 3).map((f) => (
                            <div key={f._id} className="card p-3">
                                <p className="text-sm">{f.period} - ₹{Number(f.amount).toLocaleString('en-IN')}</p>
                                <div className="mt-1"><FeeStatusBadge status={f.status} /></div>
                            </div>
                        ))}
                        {!loading && fees.length === 0 && <p className="text-xs text-ink/40">None yet.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
}
