import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut } from 'lucide-react';

const Navbar = () => {
    const token = localStorage.getItem('token');

    const logout = () => {
        localStorage.removeItem('token');
        window.location.href = '/login';
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-logo">
                    <Briefcase size={28} />
                    <span>JobTracker Pro</span>
                </Link>
                <div className="navbar-links">
                    {token ? (
                        <button onClick={logout} className="btn-logout">
                            <LogOut size={18} /> Logout
                        </button>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="btn-primary">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};
export default Navbar;
