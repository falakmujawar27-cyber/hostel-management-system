import { useEffect, useState } from "react";
import api from "../api/axios";
import { FeeStatusBadge } from "../components/StatusBadges";

export default function MyFees() {
    const [fees, setFees] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/fees/mine').then((res) => setFees(res.data.fees)).finally(() => setLoading(false));
    }, []);

    const totalDue = fees.filter((f) => f.status !== 'paid').reduce((sum, f) => sum + f.amount, 0);

    return (
        <div className="mx-auto max-w-3xl px-6 py-10">
            <h1 className="font-display text-2xl font-bold">My Fees</h1>
            <p className="mt-1 text-sm text-ink/60">Hostel fee dues and payment history.</p>

            <div className="card mt-6 !p-4 text-center">
                <div className="font-display text-2xl font-bold">₹{totalDue.toLocaleString('en-IN')}</div>
                <div className="text-xs text-ink/50">Total outstanding</div>
            </div>

            <div className="mt-6 space-y-3">
                {loading && <p className="text-sm text-ink/50">Loading...</p>}
                {!loading && fees.length === 0 && <p className="text-sm text-ink/50">No fee records yet.</p>}
                {fees.map((f) => (
                    <div key={f._id} className="card flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <div className="font-display text-sm font-semibold">{f.period}</div>
                            <div className="text-xs text-ink/45">
                                Due {new Date(f.dueDate).toLocaleDateString()}
                                {f.paidOn && ` · Paid ${new Date(f.paidOn).toLocaleDateString()}`}
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="font-semibold">₹{Number(f.amount).toLocaleString('en-IN')}</span>
                            <FeeStatusBadge status={f.status} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}