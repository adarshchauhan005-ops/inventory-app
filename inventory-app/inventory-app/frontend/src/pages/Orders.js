import { useState, useEffect } from 'react';
import { Plus, Trash2, Search, ShoppingCart, X, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { getOrders, createOrder, updateOrderStatus, deleteOrder, getCustomers, getProducts } from '../api/client';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [detailModal, setDetailModal] = useState(null);
  const [form, setForm] = useState({ customer_id: '', notes: '', items: [] });
  const [saving, setSaving] = useState(false);

  const load = () => Promise.all([getOrders(), getCustomers(), getProducts()])
    .then(([o, c, p]) => { setOrders(o); setCustomers(c); setProducts(p); })
    .catch(() => toast.error('Failed to load'))
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm({ customer_id: '', notes: '', items: [] }); setModal(true); };
  const closeModal = () => { setModal(false); };

  const addItem = () => setForm(f => ({...f, items: [...f.items, { product_id: '', quantity: 1 }]}));
  const removeItem = (i) => setForm(f => ({...f, items: f.items.filter((_, idx) => idx !== i)}));
  const updateItem = (i, field, val) => setForm(f => ({...f, items: f.items.map((item, idx) => idx === i ? {...item, [field]: val} : item)}));

  const calcTotal = () => form.items.reduce((sum, item) => {
    const p = products.find(x => x.id === parseInt(item.product_id));
    return sum + (p ? p.price * (item.quantity || 0) : 0);
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.items.length === 0) { toast.error('Add at least one item'); return; }
    setSaving(true);
    try {
      await createOrder({
        customer_id: parseInt(form.customer_id),
        notes: form.notes || null,
        items: form.items.map(i => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity) }))
      });
      toast.success('Order created!');
      closeModal();
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error creating order');
    } finally { setSaving(false); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      toast.success('Status updated');
      load();
      if (detailModal?.id === id) setDetailModal(prev => ({...prev, status}));
    } catch { toast.error('Failed to update status'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this order? Stock will be restored.')) return;
    try { await deleteOrder(id); toast.success('Order deleted'); load(); setDetailModal(null); }
    catch { toast.error('Failed to delete'); }
  };

  const filtered = orders.filter(o =>
    String(o.id).includes(search) ||
    (o.customer?.name || '').toLowerCase().includes(search.toLowerCase()) ||
    o.status.includes(search.toLowerCase())
  );

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Orders</h2>
          <p className="page-subtitle">{orders.length} total orders</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> New Order</button>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">All Orders</span>
          <div className="search-bar" style={{ width: 260 }}>
            <Search size={15} color="var(--text3)" />
            <input placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty"><ShoppingCart size={40} /><p>No orders found</p></div>
        ) : (
          <table>
            <thead>
              <tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(o => (
                <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => setDetailModal(o)}>
                  <td style={{ fontWeight: 700 }}>#{o.id}</td>
                  <td style={{ fontWeight: 500 }}>{o.customer?.name || '—'}</td>
                  <td style={{ color: 'var(--text2)' }}>{o.items?.length || 0} item(s)</td>
                  <td style={{ fontWeight: 600 }}>${o.total_amount.toFixed(2)}</td>
                  <td onClick={e => e.stopPropagation()}>
                    <select
                      className="form-select"
                      style={{ padding: '4px 8px', fontSize: 12 }}
                      value={o.status}
                      onChange={e => handleStatusChange(o.id, e.target.value)}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td style={{ color: 'var(--text3)', fontSize: 12 }}>{new Date(o.created_at).toLocaleDateString()}</td>
                  <td onClick={e => e.stopPropagation()}>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o.id)}><Trash2 size={13} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Order Modal */}
      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">New Order</span>
              <button className="btn btn-ghost btn-sm" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Customer *</label>
                  <select className="form-select" required value={form.customer_id} onChange={e => setForm(f => ({...f, customer_id: e.target.value}))}>
                    <option value="">Select a customer...</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.email})</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <label className="form-label" style={{ margin: 0 }}>Order Items *</label>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={addItem}><Plus size={13} /> Add Item</button>
                  </div>

                  {form.items.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '20px', background: 'var(--bg)', borderRadius: 8, color: 'var(--text3)', fontSize: 13 }}>
                      No items added yet. Click "Add Item" to start.
                    </div>
                  )}

                  {form.items.map((item, i) => {
                    const prod = products.find(p => p.id === parseInt(item.product_id));
                    return (
                      <div key={i} className="order-item-row" style={{ background: 'var(--bg)', padding: '10px', borderRadius: 8, marginBottom: 6 }}>
                        <div className="form-group" style={{ margin: 0 }}>
                          <select className="form-select" required value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)}>
                            <option value="">Select product...</option>
                            {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock}) — ${p.price}</option>)}
                          </select>
                        </div>
                        <div className="form-group" style={{ margin: 0 }}>
                          <input
                            className="form-input"
                            type="number"
                            min={1}
                            max={prod?.stock || 9999}
                            required
                            value={item.quantity}
                            onChange={e => updateItem(i, 'quantity', e.target.value)}
                          />
                        </div>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => removeItem(i)}><X size={13} /></button>
                      </div>
                    );
                  })}

                  {form.items.length > 0 && (
                    <div style={{ textAlign: 'right', fontWeight: 700, fontSize: 16, color: 'var(--accent)', padding: '8px 0' }}>
                      Total: ${calcTotal().toFixed(2)}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea className="form-textarea" value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} placeholder="Optional order notes..." />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Placing…' : 'Place Order'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {detailModal && (
        <div className="modal-overlay" onClick={() => setDetailModal(null)}>
          <div className="modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Order #{detailModal.id}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setDetailModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>CUSTOMER</div>
                  <div style={{ fontWeight: 600 }}>{detailModal.customer?.name}</div>
                  <div style={{ fontSize: 13, color: 'var(--accent2)' }}>{detailModal.customer?.email}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>STATUS</div>
                  <span className={`badge badge-${detailModal.status}`}>{detailModal.status}</span>
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Items</div>
                {detailModal.items?.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{item.product?.name || `Product #${item.product_id}`}</div>
                      <div style={{ fontSize: 12, color: 'var(--text2)' }}>Qty: {item.quantity} × ${item.unit_price.toFixed(2)}</div>
                    </div>
                    <div style={{ fontWeight: 700 }}>${(item.quantity * item.unit_price).toFixed(2)}</div>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontWeight: 700, fontSize: 16 }}>
                  <span>Total</span>
                  <span style={{ color: 'var(--accent)' }}>${detailModal.total_amount.toFixed(2)}</span>
                </div>
              </div>

              {detailModal.notes && (
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>NOTES</div>
                  <p style={{ color: 'var(--text2)', fontSize: 14 }}>{detailModal.notes}</p>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-danger" onClick={() => handleDelete(detailModal.id)}><Trash2 size={14} /> Delete Order</button>
              <button className="btn btn-ghost" onClick={() => setDetailModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
