import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

const initialForm = {
    name: '',
    email: '',
    password: '',
    phone: '',
    studentId: '',
    course: '',
    guardianPhone: '',
};

const fields = [
    { name: 'name', label: 'Full name', type: 'text', placeholder: 'Jordan Lee', required: true, autoFocus: true },
    { name: 'email', label: 'Email', type: 'email', placeholder: 'Enter your email', required: true },
    { name: 'phone', label: 'Phone', type: 'tel', placeholder: '+91 3.........' },
    { name: 'studentId', label: 'Student ID', type: 'text', placeholder: '202020ERE43' },
    { name: 'course', label: 'Course (optional)', type: 'text', placeholder: 'BSc Computer Science' },
    { name: 'guardianPhone', label: 'Guardian Phone (optional)', type: 'tel', placeholder: '+91 33........' },
    { name: 'password', label: 'Password', type: 'password', placeholder: 'Enter your password', required: true, minLength: 6 },
];

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState(initialForm);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const user = await register(form);
            const destination = user.role === 'admin'
                ? '/admin'
                : '/dashboard';
            navigate(destination);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to create account.'
            );
        } finally {
            setLoading(false);
        }
    };

    const renderField = ({ label, name, ...attributes }) => (
        <div key={name}>
            <label
                htmlFor={name}
                className="mb-1 block text-sm font-medium text-ink/70"
            >
                {label}
            </label>
            <input
                {...attributes}
                id={name}
                name={name}
                value={form[name]}
                onChange={handleChange}
                className="input-field"
            />
        </div>
    );

    return (
        <div className="flex min-h-[80vh] items-center justify-center px-6 py-10">
            <div className="w-full max-w-sm">
                <h1 className="font-display text-2xl font-bold">
                    Create your account
                </h1>

                <p className="mt-1 text-sm text-ink/60">
                    The first registered account becomes the hostel
                    admin (warden). Subsequent accounts are registered
                    as students.
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    {error && (
                        <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                            {error}
                        </div>
                    )}

                    {fields.slice(0, 2).map(renderField)}

                    <div className="grid grid-cols-2 gap-4">
                        {fields.slice(2, 4).map(renderField)}
                    </div>

                    {fields.slice(4).map(renderField)}

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full"
                    >
                        {loading ? 'Creating account...' : 'Create account'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-ink/60">
                    Already have an account?{' '}
                    <Link
                        to="/login"
                        className="font-medium text-forest hover:text-forest-light"
                    >
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    );
}