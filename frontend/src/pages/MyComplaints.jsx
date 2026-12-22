import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import { ComplaintStatusBadge, PriorityBadge } from "../components/StatusBadges";

const CATEGORIES = ['electrical', 'plumbing', 'furniture', 'internet', 'cleanliness', 'other'];
const fetchComplaints = () => api.get('/complaints/mine');

export default function MyComplaints() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ category: 'other', description: '', priority: 'medium' });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const load = useCallback(async () => {
        try {
            const { data } = await fetchComplaints();
            setComplaints(data.complaints || []);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || 'Could not load complaints.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;
        fetchComplaints()
            .then(({ data }) => {
                if (active) {
                    setComplaints(data.complaints || []);
                    setError('');
                }
            })
            .catch((err) => {
                if (active) {
                    setError(err.response?.data?.message || 'Could not load complaints.');
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const handleChange = (e) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const { data } = await api.post('/complaints', form);
            if (data.complaint) {
                setComplaints(prev => [data.complaint, ...prev]);
            }
            setForm({ category: 'other', description: '', priority: 'medium' });
            await load();
        } catch (err) {
            setError(err.response?.data?.message || 'Could not submit complaint.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-3xl px-6 py-10">
            <h1 className="font-display text-2xl font-bold">My complaints</h1>
            <p className="mt-1 text-sm text-ink/60">
                Report a maintenance issue and track its resolution.
            </p>

            <form onSubmit={handleSubmit} className="card mt-6 space-y-4">
                <h2 className="font-display text-base font-semibold">File a complaint</h2>
                {error && (
                    <div className="rounded-xl bg-rose-50 px-4 py-3 text-rose-700">{error}</div>
                )}

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Category</label>
                        <select name="category" value={form.category} onChange={handleChange} className="input-field">
                            {CATEGORIES.map(category => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-ink/60">Priority</label>
                        <select name="priority" value={form.priority} onChange={handleChange} className="input-field">
                            {['low', 'medium', 'high'].map(priority => (
                                <option key={priority} value={priority}>
                                    {priority}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="mb-1 block text-xs font-medium text-ink/60">Description</label>
                    <textarea
                        name="description"
                        required
                        rows={4}
                        value={form.description}
                        onChange={handleChange}
                        className="input-field resize-none"
                        placeholder="Describe the issue..."
                    />
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full">
                    {submitting ? 'Submitting...' : 'Submit Complaint'}
                </button>
            </form>

            <div className="mt-8 space-y-3">
                {loading && <p className="text-sm text-ink/50">Loading...</p>}
                {!loading && complaints.length === 0 && (
                    <p className="text-sm text-ink/50">No complaints submitted yet.</p>
                )}

                {complaints.map(c => (
                    <div key={c._id} className="card">
                        <div className="flex items-start justify-between gap-3">
                            <p className="text-sm text-ink/80">{c.description}</p>
                            <span className="badge bg-ink/5 text-ink/60 capitalize shrink-0">{c.category}</span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <ComplaintStatusBadge status={c.status} />
                            <PriorityBadge priority={c.priority} />
                        </div>

                        {c.adminRemarks && (
                            <div className="mt-3 rounded-xl bg-ink/5 p-3 text-sm text-ink/70">
                                <span className="font-semibold">Remarks:</span> {c.adminRemarks}
                            </div>
                        )}

                        <div className="mt-2 text-xs text-ink/40">
                            {new Date(c.createdAt).toLocaleDateString()}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}