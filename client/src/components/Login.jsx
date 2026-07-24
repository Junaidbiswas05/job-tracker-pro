import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/login`, formData);
            localStorage.setItem('token', res.data.token);
            window.location.href = '/dashboard';
        } catch (err) {
            alert(err.response?.data?.errors?.[0]?.msg || err.response?.data?.msg || 'Login Failed');
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="auth-card"
        >
            <h2 className="auth-title">Welcome Back</h2>
            <form onSubmit={onSubmit}>
                <div className="input-group">
                    <label>Email Address</label>
                    <input type="email" name="email" value={formData.email} onChange={onChange} required placeholder="john@example.com" />
                </div>
                <div className="input-group">
                    <label>Password</label>
                    <input type="password" name="password" value={formData.password} onChange={onChange} required placeholder="••••••••" />
                </div>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" className="btn-primary" style={{ width: '100%', padding: '12px' }}>
                    <LogIn size={18} /> Login to Dashboard
                </motion.button>
            </form>
            <p style={{ textAlign: 'center', marginTop: '20px', color: '#6b7280' }}>
                Don't have an account? <Link to="/register" style={{ color: '#4f46e5', fontWeight: '600', textDecoration: 'none' }}>Sign up</Link>
            </p>
        </motion.div>
    );
};
export default Login;
