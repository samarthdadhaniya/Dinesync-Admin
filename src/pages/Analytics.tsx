import { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { REVENUE_WEEKLY, REVENUE_MONTHLY, TOP_ITEMS, CATEGORY_REVENUE } from '../data/mockData';

const fmtCurrency = (n: number) => '₹' + n.toLocaleString('en-IN');

export default function Analytics() {
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const data = period === 'weekly' ? REVENUE_WEEKLY : REVENUE_MONTHLY;
  const totalRev = data.reduce((s, r) => s + r.revenue, 0);
  const totalOrders = data.reduce((s, r) => s + r.orders, 0);
  const avgOrder = Math.round(totalRev / totalOrders);

  return (
    <div className="animate-fade-up">
      {/* Top stats */}
      <div className="flex gap-3" style={{ marginBottom: 24, flexWrap: 'wrap' }}>
        <div className="card" style={{ padding: '16px 22px', flex: 1, minWidth: 160 }}>
          <p className="kpi-title">Total Revenue</p>
          <p style={{ fontSize: 24, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>
            {fmtCurrency(totalRev)}
          </p>
          <p style={{ fontSize: 11, color: 'var(--success)', fontWeight: 600, marginTop: 4 }}>▲ 14.3% growth</p>
        </div>
        <div className="card" style={{ padding: '16px 22px', flex: 1, minWidth: 160 }}>
          <p className="kpi-title">Total Orders</p>
          <p style={{ fontSize: 24, fontWeight: 800 }}>{totalOrders.toLocaleString()}</p>
          <p style={{ fontSize: 11, color: 'var(--success)', fontWeight: 600, marginTop: 4 }}>▲ 8.7% growth</p>
        </div>
        <div className="card" style={{ padding: '16px 22px', flex: 1, minWidth: 160 }}>
          <p className="kpi-title">Avg. Order Value</p>
          <p style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary)' }}>{fmtCurrency(avgOrder)}</p>
        </div>
        <div className="card" style={{ padding: '16px 22px', flex: 1, minWidth: 160 }}>
          <p className="kpi-title">Peak Day</p>
          <p style={{ fontSize: 24, fontWeight: 800 }}>{
            data.reduce((max, d) => d.revenue > max.revenue ? d : max, data[0]).label
          }</p>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Highest revenue</p>
        </div>
      </div>

      {/* Revenue chart */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="flex justify-between items-center" style={{ marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <p className="card-label">Revenue Overview</p>
            <p className="card-value-big">{fmtCurrency(totalRev)}</p>
          </div>
          <div className="flex gap-2">
            <button className={`btn btn-sm ${period === 'weekly' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setPeriod('weekly')}>Weekly</button>
            <button className={`btn btn-sm ${period === 'monthly' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setPeriod('monthly')}>Monthly</button>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false}
              tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v: number) => [fmtCurrency(v), 'Revenue']}
              contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 12 }} />
            <Area type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={2.5}
              fill="url(#areaGrad)" dot={false} activeDot={{ r: 5, fill: 'var(--primary)' }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Orders bar chart */}
        <div className="card">
          <p className="card-label" style={{ marginBottom: 16 }}>Orders Volume</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data} margin={{ top: 0, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 12 }} />
              <Bar dataKey="orders" fill="var(--accent)" radius={[4, 4, 0, 0]} barSize={period === 'weekly' ? 28 : 18} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category donut */}
        <div className="card">
          <p className="card-label" style={{ marginBottom: 12 }}>Revenue by Category</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={CATEGORY_REVENUE} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                dataKey="value" paddingAngle={3}>
                {CATEGORY_REVENUE.map((e, i) => (
                  <Cell key={i} fill={e.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v}%`, 'Share']}
                contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 12 }} />
              <Legend iconType="circle" iconSize={8}
                formatter={(v) => <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top items */}
      <div className="card">
        <p className="card-label" style={{ marginBottom: 14 }}>Top Performing Items</p>
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th><th>Item</th><th>Orders</th><th>Revenue</th><th>Share</th>
            </tr>
          </thead>
          <tbody>
            {TOP_ITEMS.map((item, i) => {
              const maxRev = TOP_ITEMS[0].revenue;
              const pct = Math.round((item.revenue / TOP_ITEMS.reduce((s, x) => s + x.revenue, 0)) * 100);
              return (
                <tr key={i}>
                  <td style={{ fontWeight: 700, color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span style={{ fontSize: 20 }}>{item.emoji}</span>
                      <span style={{ fontWeight: 600 }}>{item.name}</span>
                    </div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{item.orders}</td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{fmtCurrency(item.revenue)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 60, height: 5, background: 'var(--border-light)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: 'var(--primary)', borderRadius: 'var(--radius-full)' }} />
                      </div>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{pct}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
