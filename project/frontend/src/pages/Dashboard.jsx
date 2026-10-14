import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import { fetchReports, fetchStats, updateReportStatus, deleteReport, assetUrl } from '../api.js';
import {
  mockReports,
  monthlyReports as mockMonthly,
  severityDistribution as mockSeverity,
  reportsByLocation as mockByLocation,
  dashboardStats as mockStats
} from '../data/mockData.js';

const statusColor = {
  Pending: 'text-caution bg-caution/10',
  'Under Review': 'text-lane bg-lane/10',
  Fixed: 'text-signal bg-signal/10'
};
const severityColors = { Small: '#3A8F6D', Medium: '#F4B324', Severe: '#C33C3C' };

export default function Dashboard() {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(mockStats);
  const [monthly, setMonthly] = useState(mockMonthly);
  const [severity, setSeverity] = useState(mockSeverity);
  const [byLocation, setByLocation] = useState(mockByLocation);
  const [usingSampleData, setUsingSampleData] = useState(false);

  const load = async () => {
    try {
      const [reportData, statData] = await Promise.all([fetchReports(), fetchStats()]);
      if (reportData.length === 0) {
        setReports(mockReports);
        setUsingSampleData(true);
        return;
      }
      setReports(
        reportData.map((r) => ({
          id: r.id,
          image: assetUrl(r.image_path),
          location: r.location,
          date: r.created_at?.slice(0, 10),
          status: r.status
        }))
      );
      setStats({
        total: statData.total,
        pending: statData.pending,
        underReview: statData.under_review,
        fixed: statData.fixed
      });
      setMonthly(statData.by_month.map((m) => ({ month: m.month, reports: m.reports })));
      setSeverity(
        Object.entries(statData.by_severity).map(([name, value]) => ({
          name,
          value,
          color: severityColors[name] || '#1B1B1D'
        }))
      );
      setByLocation(statData.by_location);
    } catch {
      setReports(mockReports);
      setUsingSampleData(true);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markFixed = async (id) => {
    if (usingSampleData) {
      setReports((rs) => rs.map((r) => (r.id === id ? { ...r, status: 'Fixed' } : r)));
      return;
    }
    await updateReportStatus(id, 'Fixed');
    load();
  };

  const remove = async (id) => {
    if (usingSampleData) {
      setReports((rs) => rs.filter((r) => r.id !== id));
      return;
    }
    await deleteReport(id);
    load();
  };

  const cards = [
    { label: 'Total Reports', value: stats.total, color: 'text-asphalt' },
    { label: 'Pending', value: stats.pending, color: 'text-caution' },
    { label: 'Under Review', value: stats.underReview ?? stats.under_review, color: 'text-lane' },
    { label: 'Fixed', value: stats.fixed, color: 'text-signal' }
  ];

  return (
    <div className="bg-concrete min-h-screen">
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-10">
        <span className="mono-tag text-hazard text-sm tracking-widest uppercase">
          Admin
        </span>
        <h1 className="font-display text-4xl uppercase text-asphalt mt-3 mb-2">
          Report dashboard
        </h1>
        {usingSampleData && (
          <p className="mono-tag text-xs text-hazard mb-6 uppercase tracking-wide">
            Showing sample data — connect the backend to see live reports
          </p>
        )}

        {/* CARDS */}
        <div className="grid sm:grid-cols-4 gap-5 mb-14 mt-6">
          {cards.map((c) => (
            <div key={c.label} className="torn-corner bg-white border border-asphalt/10 p-6">
              <div className={`font-display text-4xl mono-tag ${c.color}`}>{c.value}</div>
              <div className="text-xs uppercase tracking-wide text-asphalt/50 mt-2">
                {c.label}
              </div>
            </div>
          ))}
        </div>

        {/* CHARTS */}
        <div className="grid lg:grid-cols-3 gap-6 mb-14">
          <div className="torn-corner bg-white border border-asphalt/10 p-6 lg:col-span-2">
            <h3 className="font-display uppercase text-sm tracking-wider text-asphalt/60 mb-4">
              Reports per month
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthly}>
                <CartesianGrid stroke="#1B1B1D10" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#1B1B1D60" />
                <YAxis tick={{ fontSize: 12 }} stroke="#1B1B1D60" />
                <Tooltip />
                <Line type="monotone" dataKey="reports" stroke="#E8572C" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="torn-corner bg-white border border-asphalt/10 p-6">
            <h3 className="font-display uppercase text-sm tracking-wider text-asphalt/60 mb-4">
              Severity distribution
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={severity}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                >
                  {severity.map((s) => (
                    <Cell key={s.name} fill={s.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-2">
              {severity.map((s) => (
                <div key={s.name} className="flex items-center gap-1.5 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.name}
                </div>
              ))}
            </div>
          </div>

          <div className="torn-corner bg-white border border-asphalt/10 p-6 lg:col-span-3">
            <h3 className="font-display uppercase text-sm tracking-wider text-asphalt/60 mb-4">
              Reports by location
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={byLocation}>
                <CartesianGrid stroke="#1B1B1D10" />
                <XAxis dataKey="location" tick={{ fontSize: 11 }} stroke="#1B1B1D60" />
                <YAxis tick={{ fontSize: 12 }} stroke="#1B1B1D60" />
                <Tooltip />
                <Bar dataKey="reports" fill="#F4B324" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* TABLE */}
        <div className="torn-corner bg-white border border-asphalt/10 overflow-hidden">
          <h3 className="font-display uppercase text-sm tracking-wider text-asphalt/60 px-6 pt-6">
            Recent reports
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full mt-4 text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-asphalt/50 border-b border-asphalt/10">
                  <th className="px-6 py-3">Image</th>
                  <th className="px-6 py-3">Location</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.id} className="border-b border-asphalt/5 last:border-0">
                    <td className="px-6 py-3">
                      <img src={r.image} alt={r.location} className="w-14 h-10 object-cover rounded-sm" />
                    </td>
                    <td className="px-6 py-3">{r.location}</td>
                    <td className="px-6 py-3 mono-tag text-asphalt/60">{r.date}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2.5 py-1 rounded-sm text-xs font-medium ${statusColor[r.status]}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex gap-3 text-xs font-display uppercase tracking-wide">
                        <button className="text-asphalt/60 hover:text-asphalt focus-ring">View</button>
                        {r.status !== 'Fixed' && (
                          <button
                            onClick={() => markFixed(r.id)}
                            className="text-signal hover:text-signal/80 focus-ring"
                          >
                            Mark Fixed
                          </button>
                        )}
                        <button
                          onClick={() => remove(r.id)}
                          className="text-caution hover:text-caution/80 focus-ring"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
