import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const StatsChart = ({ applications }) => {
    const stats = {
        Applied: 0,
        Interviewing: 0,
        Offered: 0,
        Rejected: 0
    };

    applications.forEach(app => {
        if (stats[app.status] !== undefined) {
            stats[app.status]++;
        }
    });

    const data = [
        { name: 'Applied', value: stats.Applied, color: '#818cf8' },
        { name: 'Interviewing', value: stats.Interviewing, color: '#fbbf24' },
        { name: 'Offered', value: stats.Offered, color: '#4ade80' },
        { name: 'Rejected', value: stats.Rejected, color: '#f87171' },
    ];

    return (
        <div className="chart-container">
            <div className="chart-card">
                <h3 style={{ color: 'white', marginTop: 0, marginBottom: '20px' }}>Application Status</h3>
                <div style={{ height: '250px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={90}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} style={{ filter: `drop-shadow(0px 0px 8px ${entry.color})` }} />
                                ))}
                            </Pie>
                            <Tooltip 
                                contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
                                itemStyle={{ color: 'white' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
            <div className="chart-card">
                <h3 style={{ color: 'white', marginTop: 0, marginBottom: '20px' }}>Pipeline Overview</h3>
                <div style={{ height: '250px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip 
                                contentStyle={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                            />
                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default StatsChart;
