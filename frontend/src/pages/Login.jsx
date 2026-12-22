
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login(){
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try{
            const user = await login(form.email, form.password);
            navigate(user.role === 'admin' ? '/admin' : '/dashboard');
        } catch(err){
            setError(err.response?.data?.message || 'Unable to log in. Check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-[80vh] items-center justify-center px-6">
            <div className="w-full max-w-sm">
                <h1 className="font-family text-2xl font-bold">Welcome Back</h1>
                <p className="mt-1 text-sm text-ink/60">Log in to manage your room, fees, and requests.</p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    {error && <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
                    <div>
                        <label className="mb-1 block text-sm font-medium text-ink/70">Email</label>
                        <input type="email" name="email" required autoFocus value={form.email} onChange={handleChange} className="input-field" placeholder="Enter your Email" />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-ink/70">Password</label>
                        <input type="password" name="password" required autoFocus value={form.password} onChange={handleChange} className="input-field" placeholder="••••••••••••" />
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary w-full">
                        {loading ? 'Logging in...' : 'Log in'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-ink/60">
                    Don&apos;t have an account?{' '}
                    <Link to="/register" className="font-medium text-forest hover:text-forest-light">
                        Register
                    </Link>
                </div>
            </div>
        </div>
    );
}
