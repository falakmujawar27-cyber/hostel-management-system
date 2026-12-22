
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const {user, logout} = useAuth();
    const navigate = useNavigate();
    const role = user?.role?.toLowerCase();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="border-b border-ink/10 bg-forest">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                <Link to={user ? '/dashboard' : '/'} className="font-display text-lg font-bold tracking-tight text-white">
                    Nestly <span className="text-clay">Hostel</span>
                </Link>

                {user && (
                    <nav className="flex items-center gap-1 sm:gap-2">
                        <Link to="/rooms" className="rounded-lg px-3 py-2 text-sm font-medium text-white/74 hover:bg-white/10 hover:text-white">
                            Rooms</Link>
                        {role === 'student' && (
                            <>
                                <Link to="/complaints" className="rounded-lg px-3 py-2 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white">
                                    Complaints
                                </Link>
                                <Link to="/leaves" className="rounded-lg px-3 py-2 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white">
                                    Leave
                                </Link>
                                <Link to="/fees" className="rounded-lg px-3 py-2 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white">
                                    Fees
                                </Link>
                            </>
                        )}

                        {role === 'admin' && (
                            <Link to="/admin" className="rounded-lg px-3 py-2 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white">
                                Admin
                            </Link>
                        )}

                        <div className="ml-1 flex items-center gap-3 border-l border-white/15 pl-3 sm:ml-3 sm:pl-4">
                            <span className="hidden text-sm text-white/60 sm:inline">{user.name}</span>

                            <button onClick={handleLogout} className="rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-white transition hover:border-white/40">
                                Log out
                            </button>
                        </div>
                    </nav>
                )}
            </div>
        </header>
    )
}
