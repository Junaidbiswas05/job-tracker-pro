import { useEffect, useState } from 'react';
import axios from 'axios';
import { PlusCircle, Trash2, Building2, Briefcase, BrainCircuit, UserCog, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import StatsChart from './StatsChart';

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

const Dashboard = () => {
    const [applications, setApplications] = useState([]);
    const [formData, setFormData] = useState({ companyName: '', role: '', status: 'Applied' });
    const [aiInsights, setAiInsights] = useState({});
    const [loadingAi, setLoadingAi] = useState({});
    
    const [profileData, setProfileData] = useState({ leetCodeUsername: '', githubUsername: '' });
    const [isSaving, setIsSaving] = useState(false);
    const [showProfileModal, setShowProfileModal] = useState(false);

    const token = localStorage.getItem('token');
    const config = { headers: { 'x-auth-token': token } };

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/applications`, config);
            setApplications(res.data);
        } catch (err) {
            console.error(err);
            if(err.response?.status === 401) {
                localStorage.removeItem('token');
                window.location.href = '/login';
            }
        }
    };

    const saveProfile = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await axios.put(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/profile`, profileData, config);
            setShowProfileModal(false);
            alert(`Profile synced! Fetched ${res.data.profile.leetCodeCount} LeetCode solves and ${res.data.profile.projectsCount} GitHub repos.`);
        } catch (err) {
            console.error(err);
            alert('Failed to sync profile.');
        }
        setIsSaving(false);
    };

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });
    const onProfileChange = e => setProfileData({ ...profileData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        try {
            await axios.post(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/applications`, formData, config);
            fetchApplications();
            setFormData({ companyName: '', role: '', status: 'Applied' });
        } catch (err) {
            console.error(err);
        }
    };

    const deleteApp = async (id) => {
        try {
            await axios.delete(`http://localhost:5000/api/applications/${id}`, config);
            fetchApplications();
        } catch (err) {
            console.error(err);
        }
    };
    
    const updateStatus = async (id, currentData, newStatus) => {
        try {
            await axios.put(`http://localhost:5000/api/applications/${id}`, { ...currentData, status: newStatus }, config);
            fetchApplications();
        } catch (err) {
            console.error(err);
        }
    };

    const getLogoUrl = (companyName) => {
        const domain = companyName.toLowerCase().replace(/\s/g, '') + '.com';
        return `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
    };

    const fetchAiInsight = async (app) => {
        setLoadingAi(prev => ({ ...prev, [app._id]: true }));
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/ai/predict`, { companyName: app.companyName, role: app.role }, config);
            setAiInsights(prev => ({ ...prev, [app._id]: res.data }));
        } catch (err) {
            console.error(err);
            if (err.response && err.response.data && err.response.data.msg) {
                alert(err.response.data.msg);
                setShowProfileModal(true); // Automatically open the modal for them!
            } else {
                alert("Error running ML prediction. Ensure your backend is running.");
            }
        }
        setLoadingAi(prev => ({ ...prev, [app._id]: false }));
    };

    const columns = ['Applied', 'Interviewing', 'Offered', 'Rejected'];

    const renderCard = (app) => (
        <motion.div 
            key={app._id} 
            className="job-card"
            variants={itemVariants}
            whileHover={{ scale: 1.02, y: -4, boxShadow: '0 15px 30px -10px rgba(0,0,0,0.5)', borderColor: 'rgba(99,102,241,0.3)' }}
            exit={{ opacity: 0, scale: 0.8, filter: 'blur(10px)', transition: { duration: 0.3 } }}
            layout
        >
            <div className="job-card-header">
                <div>
                    <h3 className="company-name">
                        <img 
                            src={getLogoUrl(app.companyName)} 
                            onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'inline-block'; }}
                            className="company-logo"
                            alt={app.companyName}
                        />
                        <Building2 size={20} style={{ display: 'none', marginRight: '10px', color: '#94a3b8' }}/>
                        {app.companyName}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <p className="role-name" style={{ margin: 0 }}><Briefcase size={12} style={{ marginRight: '4px', verticalAlign: 'text-bottom' }}/>{app.role}</p>
                        {aiInsights[app._id] && (
                            <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: '12px', background: 'rgba(168, 85, 247, 0.2)', color: '#d8b4fe', border: '1px solid rgba(168, 85, 247, 0.4)' }}>
                                {aiInsights[app._id].companyType}
                            </span>
                        )}
                    </div>
                </div>
            </div>
            
            {/* AI ML Insight Section */}
            <div style={{ marginTop: '10px', padding: '8px', background: 'rgba(15, 23, 42, 0.4)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                {!aiInsights[app._id] ? (
                    <button onClick={() => fetchAiInsight(app)} className="btn-primary" style={{ width: '100%', background: 'transparent', border: '1px dashed rgba(99, 102, 241, 0.5)', padding: '6px', fontSize: '0.75rem' }}>
                        {loadingAi[app._id] ? 'Analyzing...' : <><BrainCircuit size={14} /> AI Predict</>}
                    </button>
                ) : (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                            <strong style={{ fontSize: '0.75rem', color: '#818cf8' }}>Success Rate:</strong>
                            <span style={{ color: '#4ade80', fontWeight: 'bold', fontSize: '0.75rem' }}>{aiInsights[app._id].success_probability}</span>
                        </div>
                        <ul style={{ margin: 0, paddingLeft: '15px', fontSize: '0.7rem', color: '#cbd5e1' }}>
                            {aiInsights[app._id].recommended_preparation.map((tip, i) => <li key={i}>{tip}</li>)}
                        </ul>
                    </motion.div>
                )}
            </div>

            <div className="card-actions">
                 <select 
                    className="action-select"
                    value={app.status} 
                    onChange={(e) => updateStatus(app._id, app, e.target.value)}
                 >
                    <option value="Applied">Applied</option>
                    <option value="Interviewing">Interviewing</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Offered">Offered</option>
                </select>
                <motion.button whileHover={{ scale: 1.1, rotate: 10 }} whileTap={{ scale: 0.9 }} onClick={() => deleteApp(app._id)} className="btn-icon" title="Delete Application">
                    <Trash2 size={16} />
                </motion.button>
            </div>
        </motion.div>
    );

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1>My Dashboard</h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '5px' }}>Track your internship applications with premium analytics.</p>
                </div>
                <button onClick={() => setShowProfileModal(true)} className="btn-primary" style={{ background: '#6366f1' }}>
                    <UserCog size={18} /> My ML Profile
                </button>
            </div>

            <motion.div 
                className="add-card" 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                style={{ position: 'relative', overflow: 'hidden' }}
            >
                <div style={{ position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', background: 'radial-gradient(circle, rgba(99,102,241,0.05) 0%, transparent 50%)', animation: 'spin 10s linear infinite', zIndex: 0, pointerEvents: 'none' }} />
                
                <h3 style={{ position: 'relative', zIndex: 1 }}><PlusCircle size={20} style={{ verticalAlign: 'middle', marginRight: '8px', color: '#818cf8' }}/> Add New Application</h3>
                <form onSubmit={onSubmit} className="form-row" style={{ position: 'relative', zIndex: 1 }}>
                    <div className="input-group">
                        <label>Company Name</label>
                        <input type="text" name="companyName" value={formData.companyName} onChange={onChange} required placeholder="e.g. Google, Apple" />
                    </div>
                    <div className="input-group">
                        <label>Role</label>
                        <input type="text" name="role" value={formData.role} onChange={onChange} required placeholder="e.g. Frontend Intern" />
                    </div>
                    <div className="input-group">
                        <label>Status</label>
                        <select name="status" value={formData.status} onChange={onChange}>
                            <option value="Applied">Applied</option>
                            <option value="Interviewing">Interviewing</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Offered">Offered</option>
                        </select>
                    </div>
                    <motion.button whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(99,102,241,0.5)' }} whileTap={{ scale: 0.95 }} type="submit" className="btn-primary" style={{ height: '46px', marginBottom: '1px' }}>
                        Add Job
                    </motion.button>
                </form>
            </motion.div>

            {/* Profile Modal */}
            <AnimatePresence>
                {showProfileModal && (
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                    >
                        <motion.div 
                            initial={{ y: 50, scale: 0.9 }} animate={{ y: 0, scale: 1 }} exit={{ y: 50, scale: 0.9 }}
                            className="auth-card" style={{ width: '100%', margin: '20px', position: 'relative' }}
                        >
                            <X size={24} style={{ position: 'absolute', top: '20px', right: '20px', cursor: 'pointer', color: '#94a3b8' }} onClick={() => setShowProfileModal(false)} />
                            <h2 style={{ marginTop: 0, color: 'white' }}>ML Profile Settings</h2>
                            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '20px' }}>Enter your usernames to automatically sync data from LeetCode and GitHub.</p>
                            
                            <form onSubmit={saveProfile}>
                                <div className="input-group">
                                    <label>LeetCode Username</label>
                                    <input type="text" name="leetCodeUsername" value={profileData.leetCodeUsername} onChange={onProfileChange} placeholder="e.g. neetcode" required />
                                </div>
                                <div className="input-group">
                                    <label>GitHub Username</label>
                                    <input type="text" name="githubUsername" value={profileData.githubUsername} onChange={onProfileChange} placeholder="e.g. torvalds" required />
                                </div>
                                <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={isSaving}>
                                    {isSaving ? 'Scraping Data...' : 'Sync Profile Data'}
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Analytics Charts */}
            {applications.length > 0 && <StatsChart applications={applications} />}

            {/* Kanban Board */}
            <motion.div className="kanban-board" variants={containerVariants} initial="hidden" animate="show">
                {columns.map(status => {
                    const colApps = applications.filter(app => app.status === status);
                    return (
                        <div key={status} className="kanban-column">
                            <div className="kanban-column-header">
                                <span>{status}</span>
                                <span className="kanban-count">{colApps.length}</span>
                            </div>
                            <AnimatePresence>
                                {colApps.map(app => renderCard(app))}
                            </AnimatePresence>
                            {colApps.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '20px', color: 'rgba(255,255,255,0.2)', fontSize: '0.85rem' }}>
                                    No jobs here
                                </div>
                            )}
                        </div>
                    );
                })}
            </motion.div>
        </motion.div>
    );
};
export default Dashboard;
