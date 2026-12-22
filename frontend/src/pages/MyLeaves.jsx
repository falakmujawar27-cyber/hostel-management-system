import { useEffect, useState } from "react";
import api from "../api/axios";
import { LeaveStatusBadge } from "../components/StatusBadges";

const emptyForm = { fromDate: '', toDate: '', destination: '', reason: '' };

export default function MyLeaves() {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const load = () => {
        api.get('/leaves/mine')
            .then(res => setLeaves(res.data.leaves))
            .finally(() => setLoading(false));
    };

    useEffect(load, []);

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);
        try {
            await api.post('/leaves', form);
            setForm(emptyForm);
            load();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not submit leave request.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-3xl px-6 py-10">
            <h1 className="font-display text-2xl font-bold">Leave requests</h1>
            <p className="mt-1 text-sm text-ink/60">Request an outpass and track approval status.</p>

            <form onSubmit={handleSubmit} className="card mt-6 space-y-4">
                <h2 className="font-display text-base font-semibold">New leave request</h2>
                {error && (
                    <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">From</label>
                        <input
                            type="date"
                            name="fromDate"
                            required
                            min={new Date().toISOString().split('T')[0]}
                            value={form.fromDate}
                            onChange={handleChange}
                            className="input-field"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">To</label>
                        <input
                            type="date"
                            name="toDate"
                            required
                            min={form.fromDate || new Date().toISOString().split('T')[0]}
                            value={form.toDate}
                            onChange={handleChange}
                            className="input-field"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-ink/60">Destination</label>
                    <input type="text" name="destination" required value={form.destination} onChange={handleChange} className="input-field" placeholder="Where are you going?" />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-ink/60">Reason</label>
                    <textarea name="reason" required rows={3} value={form.reason} onChange={handleChange} className="input-field resize-none" />
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full">
                    {submitting ? 'Submitting...' : 'Submit request'}
                </button>
            </form>

            <div className="mt-8 space-y-3">
                {loading && <p className="text-sm text-ink/50">Loading...</p>}
                {leaves.map(l => (
                    <div key={l._id} className="card">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h3 className="font-display text-sm font-semibold">{l.destination}</h3>
                                <p className="mt-1 text-xs text-ink/45">
                                    {new Date(l.fromDate).toLocaleDateString()} - {new Date(l.toDate).toLocaleDateString()}
                                </p>
                            </div>
                            <LeaveStatusBadge status={l.status} />
                        </div>

                        <p className="mt-2 text-sm text-ink/70">{l.reason}</p>

                        {l.adminRemarks && (
                            <div className="mt-3 rounded-xl bg-ink/5 p-3 text-sm text-ink/70">
                                <span className="font-semibold">Remarks:</span> {l.adminRemarks}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}