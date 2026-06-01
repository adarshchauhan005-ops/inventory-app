import { useState, useEffect } from 'react';
import { Package, Users, ShoppingCart, DollarSign, AlertTriangle, Clock } from 'lucide-react';
import { getStats, getProducts, getOrders } from '../api/client';

const STAT_CARDS = [
  { key: 'total_products', label: 'Total Products', icon: Package, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
  { key: 'total_customers', label: 'Customers', icon: Users, color: '#06b6d4', bg: 'rgba(6,182,212,0.1)' },
  { key: 'total_orders', label: 'Total Orders', icon: ShoppingCart, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  { key: 'total_revenue', label: 'Total Revenue', icon: DollarSign, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', prefix: '$' },
  { key: 'low_stock_products', label: 'Low Stock', icon: AlertTriangle, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
  { key: 'pending_orders', label: 'Pending Orders', icon: Clock, color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getStats(), getOrders(), getProducts()]).then(([s, o, p]) => {
      setStats(s);
      setRecentOrders(o.slice(-5).reverse());
      setLowStockProducts(p.filter(x => x.stock < 10));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Dashboard</h2>
          <p className="page-subtitle">Overview of your inventory & orders</p>
        </div>
      </div>

      <div className="stats-grid">
        {STAT_CARDS.map(({ key, label, icon: Icon, color, bg, prefix }) => (
          <div className="stat-card" key={key}>
            <div className="icon" style={{ background: bg }}>
              <Icon size={20} color={color} />
            </div>
            <div className="value">{prefix || ''}{stats?.[key] ?? 0}</div>
            <div className="label">{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent Orders */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Orders</span>
          </div>
          {recentOrders.length === 0 ? (
            <div className="empty"><p>No orders yet</p></div>
          ) : (
            <table>
              <thead>
                <tr><th>Order #</th><th>Customer</th><th>Amount</th><th>Status</th></tr>
              </thead>
              <tbody>
                {recentOrders.map(o => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 600 }}>#{o.id}</td>
                    <td style={{ color: 'var(--text2)' }}>{o.customer?.name || '—'}</td>
                    <td style={{ fontWeight: 600 }}>${o.total_amount.toFixed(2)}</td>
                    <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Low Stock */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Low Stock Alerts</span>
            <span style={{ fontSize: 12, color: 'var(--danger)' }}>Stock &lt; 10</span>
          </div>
          {lowStockProducts.length === 0 ? (
            <div className="empty"><p>All products well stocked ✓</p></div>
          ) : (
            <table>
              <thead>
                <tr><th>Product</th><th>SKU</th><th>Stock</th></tr>
              </thead>
              <tbody>
                {lowStockProducts.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td style={{ color: 'var(--text2)', fontSize: 12 }}>{p.sku}</td>
                    <td><span className="badge badge-low">{p.stock} left</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
