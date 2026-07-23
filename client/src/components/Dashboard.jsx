import { useEffect, useState } from 'react';
import axios from 'axios';

const Dashboard = () => {
    const [applications, setApplications] = useState([]);
    const [formData, setFormData] = useState({ companyName: '', role: '', status: 'Applied' });
    const token = localStorage.getItem('token');

    const config = { headers: { 'x-auth-token': token } };

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/applications', config);
            setApplications(res.data);
        } catch (err) {
            console.error(err);
            if(err.response?.status === 401) logout();
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        window.location.href = '/login';
    };

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/applications', formData, config);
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

    return (
        <div>
            <div className="header">
                <h2>My Job Applications</h2>
                <button onClick={logout} className="btn btn-danger">Logout</button>
            </div>

            <div className="card">
                <h3>Add New Application</h3>
                <form onSubmit={onSubmit} style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                    <div className="input-group" style={{ marginBottom: 0 }}>
                        <label>Company</label>
                        <input type="text" name="companyName" value={formData.companyName} onChange={onChange} required />
                    </div>
                    <div className="input-group" style={{ marginBottom: 0 }}>
                        <label>Role</label>
                        <input type="text" name="role" value={formData.role} onChange={onChange} required />
                    </div>
                    <div className="input-group" style={{ marginBottom: 0 }}>
                        <label>Status</label>
                        <select name="status" value={formData.status} onChange={onChange}>
                            <option value="Applied">Applied</option>
                            <option value="Interviewing">Interviewing</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Offered">Offered</option>
                        </select>
                    </div>
                    <button type="submit" className="btn">Add</button>
                </form>
            </div>

            <div className="grid">
                {applications.map(app => (
                    <div key={app._id} className="card" style={{ marginBottom: '0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: '0 0 10px 0' }}>{app.companyName}</h3>
                            <span className={`status-badge status-${app.status}`}>{app.status}</span>
                        </div>
                        <p style={{ margin: '0 0 15px 0', color: '#666' }}>{app.role}</p>
                        
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                             <select 
                                value={app.status} 
                                onChange={(e) => updateStatus(app._id, app, e.target.value)}
                                style={{ padding: '5px', borderRadius: '4px' }}
                             >
                                <option value="Applied">Applied</option>
                                <option value="Interviewing">Interviewing</option>
                                <option value="Rejected">Rejected</option>
                                <option value="Offered">Offered</option>
                            </select>
                            <button onClick={() => deleteApp(app._id)} className="btn btn-danger" style={{ padding: '5px 10px' }}>Delete</button>
                        </div>
                    </div>
                ))}
            </div>
            {applications.length === 0 && <p>No applications yet. Add one above!</p>}
        </div>
    );
};
export default Dashboard;
