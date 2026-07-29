import React, { useState, useEffect } from 'react';
import './Admin.css';
import axios from 'axios';
import { FaClipboardList, FaPlusCircle, FaSpinner, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

const STATUS_OPTIONS = ["Yangi", "Tayyorlanmoqda", "Yetkazilmoqda", "Yetkazib berildi", "Bekor qilindi"];

const statusClass = (status) => {
  switch (status) {
    case "Yangi": return "status-new";
    case "Tayyorlanmoqda": return "status-preparing";
    case "Yetkazilmoqda": return "status-delivering";
    case "Yetkazib berildi": return "status-delivered";
    case "Bekor qilindi": return "status-cancelled";
    default: return "status-new";
  }
};

export default function AdminPanel({ setStatus }) {
  const [tab, setTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [panel, setPanel] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [modal, setModal] = useState(false);
  const [product, setProduct] = useState({ img: "", name: '', description: '', price: '', category: '', count: 1 });
  const [edit, setEdit] = useState(false);
  const [editProduct, setEditProduct] = useState({ img: "", name: '', description: '', price: '', category: '', count: 1 });
  const [passwords, setPasswords] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const [newPassword, setNewPassword] = useState(false);

  const fetchProducts = () => {
    fetch('https://6979a1b7cc9c576a8e173761.mockapi.io/shopphone')
      .then(res => res.json())
      .then(data => setPanel(data));
  };

  const fetchUsers = () => {
    fetch('https://6979a1b7cc9c576a8e173761.mockapi.io/Products')
      .then(res => res.json())
      .then(data => setUsers(data));
  };

  // Orderlarni localStorage'dan o'qish
  const fetchOrders = () => {
    const saved = localStorage.getItem("orders");
    setOrders(saved ? JSON.parse(saved) : []);
  };

  useEffect(() => {
    fetchProducts();
    fetchUsers();
    fetchOrders();
  }, []);

  // Orders tabga o'tilganda ham yangilanib tursin
  useEffect(() => {
    if (tab === 'orders') {
      fetchOrders();
    }
  }, [tab]);

  // Status yangilash (localStorage'da ham saqlanadi)
  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) => {
      const updated = prev.map((o) =>
        o.id === orderId ? { ...o, status: newStatus } : o
      );
      localStorage.setItem("orders", JSON.stringify(updated));
      return updated;
    });
  };

  // Orderni o'chirish
  const deleteOrder = (orderId) => {
    const confirmDelete = confirm("Bu buyurtmani o'chirmoqchimisiz?");
    if (!confirmDelete) return;
    setOrders((prev) => {
      const updated = prev.filter((o) => o.id !== orderId);
      localStorage.setItem("orders", JSON.stringify(updated));
      return updated;
    });
  };

  const orderStats = {
    total: orders.length,
    new: orders.filter((o) => o.status === "Yangi").length,
    processing: orders.filter((o) => o.status === "Tayyorlanmoqda" || o.status === "Yetkazilmoqda").length,
    delivered: orders.filter((o) => o.status === "Yetkazib berildi").length,
    cancelled: orders.filter((o) => o.status === "Bekor qilindi").length,
  };

  const addProductSubmit = (e) => {
    e.preventDefault();
    axios.post('https://6979a1b7cc9c576a8e173761.mockapi.io/shopphone', product)
      .then(() => {
        setModal(false);
        setProduct({ img: "", name: '', description: '', price: '', category: '', count: 1 });
        fetchProducts();
      });
  };

  const updateProductSubmit = (e) => {
    e.preventDefault();
    axios.put(`https://6979a1b7cc9c576a8e173761.mockapi.io/shopphone/${editProduct.id}`, editProduct)
      .then(() => {
        setEdit(false);
        fetchProducts();
      });
  };

  const deleteProduct = (id) => {
    let confirmDelete = confirm('Are you sure you want to delete this product?');
    if (confirmDelete) {
      axios.delete(`https://6979a1b7cc9c576a8e173761.mockapi.io/shopphone/${id}`)
        .then(() => {
          fetchProducts();
        });
    }
  };

  // mahsulot sonini (stock) tez +/- bilan o'zgartirish
  const updateCount = (item, delta) => {
    const newCount = Math.max(0, (item.count || 0) + delta);
    // optimistic UI update (sahifa qayta yuklanmasdan darrov ko'rinadi)
    setPanel((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, count: newCount } : p))
    );
    axios
      .put(`https://6979a1b7cc9c576a8e173761.mockapi.io/shopphone/${item.id}`, {
        ...item,
        count: newCount,
      })
      .catch(() => fetchProducts()); // xato bo'lsa, haqiqiy holatga qaytaramiz
  };

  const changePassword = (e) => {
    e.preventDefault();
    axios.put(`https://6979a1b7cc9c576a8e173761.mockapi.io/Products/${passwords.id}`, passwords)
      .then(() => {
        alert("Password updated successfully!");
      });
  };

  return (
    <div className="admin-container">
      <div className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <h2 className="logo">Admin Panel</h2>
        <h2 className={tab === 'dashboard' ? 'active' : ''} onClick={() => { setTab('dashboard'); setSidebarOpen(false); }}>Dashboard</h2>
        <h2 className={tab === 'product' ? 'active' : ''} onClick={() => { setTab('product'); setSidebarOpen(false); }}>Products</h2>
        <h2 className={tab === 'users' ? 'active' : ''} onClick={() => { setTab('users'); setSidebarOpen(false); }}>Users</h2>
        <h2 className={tab === 'settings' ? 'active' : ''} onClick={() => { setTab('settings'); setSidebarOpen(false); }}>Settings</h2>
        <h2 className={tab === 'orders' ? 'active' : ''} onClick={() => { setTab('orders'); setSidebarOpen(false); }}>Orders</h2>
      </div>

      <div className="content">
        {/* BURGER TOGGLE - faqat mobil ekranda ko'rinadi (CSS orqali) */}
        <div
          className={`burger-btn ${sidebarOpen ? "active" : ""}`}
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          <div className="burger-line line1"></div>
          <div className="burger-line line2"></div>
          <div className="burger-line line3"></div>
        </div>

        {tab === 'dashboard' && <h1>📊 Dashboard</h1>}

        {/* ORDERS BO'LIMI */}
        {tab === 'orders' && (
          <div className="orders-section">
            <h1>📝 Buyurtmalar</h1>
         
            <div className="order-stats">
              <div className="stat-card total">
                <div className="stat-icon"><FaClipboardList /></div>
                <div className="stat-text">
                  <span className="stat-num">{orderStats.total}</span>
                  <span className="stat-label">Jami</span>
                </div>
              </div>
              <div className="stat-card new">
                <div className="stat-icon"><FaPlusCircle /></div>
                <div className="stat-text">
                  <span className="stat-num">{orderStats.new}</span>
                  <span className="stat-label">Yangi</span>
                </div>
              </div>
              <div className="stat-card preparing">
                <div className="stat-icon"><FaSpinner /></div>
                <div className="stat-text">
                  <span className="stat-num">{orderStats.processing}</span>
                  <span className="stat-label">Jarayonda</span>
                </div>
              </div>
              <div className="stat-card delivered">
                <div className="stat-icon"><FaCheckCircle /></div>
                <div className="stat-text">
                  <span className="stat-num">{orderStats.delivered}</span>
                  <span className="stat-label">Yetkazilgan</span>
                </div>
              </div>
              <div className="stat-card cancelled">
                <div className="stat-icon"><FaTimesCircle /></div>
                <div className="stat-text">
                  <span className="stat-num">{orderStats.cancelled}</span>
                  <span className="stat-label">Bekor qilingan</span>
                </div>
              </div>
            </div>

            {orders.length === 0 ? (
              <div className="empty-orders">
                <p>🛒 Hozircha buyurtmalar yo'q</p>
              </div>
            ) : (
              <div className="order-cards">
                {orders.slice().reverse().map((order) => (
                  <div className="order-card" key={order.id}>
                    <img src={order.image} alt={order.name} className="order-img" />

                    <div className="order-info">
                      <h3>{order.name}</h3>
                      <p className="order-meta">Soni: <b>{order.quantity}</b> • Narx: <b>${order.price}</b></p>
                      <p className="order-meta">To'lov turi: <b>{order.paymentMethod}</b></p>
                      <p className="order-date">{order.date}</p>
                    </div>

                    <div className="order-right">
                      <p className="order-total">${order.total}</p>
                      <select
                        className={`status-select ${statusClass(order.status)}`}
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <button className="delete-btn order-delete" onClick={() => deleteOrder(order.id)}>O'chirish</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'users' && (
          <div>
            <h1>👥 Users List</h1>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.name}</td>
                    <td>{item.email}</td>
                    <td>
                      <button className="reset-btn">Reset Password</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'product' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h1>📦 Products</h1>
              <button className="add-btn" onClick={() => setModal(true)}>Add Product</button>
            </div>
            <table>
              <thead>
                <tr className='header admin'>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Price</th>
                  <th>Stock (Soni)</th>
                  <th>Edit</th>
                  <th>Delete</th>
                </tr>
              </thead>
              <tbody>
                {panel.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.name}</td>
                    <td>{item.description}</td>
                    <td>{item.price}$</td>
                    <td>
                      <div className="stock-control">
                        <button
                          className="stock-btn minus"
                          onClick={() => updateCount(item, -1)}
                        >
                          −
                        </button>
                        <span className={`stock-badge ${(item.count || 0) === 0 ? "zero" : ""}`}>
                          {item.count || 0} ta
                        </span>
                        <button
                          className="stock-btn plus"
                          onClick={() => updateCount(item, 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>
                      <button className="edit-btn" onClick={() => {
                        setEdit(true);
                        setEditProduct(item);
                      }}>Edit</button>
                    </td>
                    <td>
                      <button className="delete-btn" onClick={() => deleteProduct(item.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'settings' && (
          <div className="settings">
            <h2>Change Admin Password</h2>
            <form onSubmit={changePassword}>
              <input type="password" placeholder="New password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
              <input type="password" placeholder="Confirm new password" value={passwords.confirmPassword} onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} />
              <button type="submit" onClick={() => setNewPassword(true)}>Update Password</button>
            </form>
          </div>
        )}
      </div>

      {/* MODAL: ADD PRODUCT */}
      {modal && (
        <div className="modal-overlay-admin">
          <div className="modal-box">
            <h2>Add Product</h2>
            <form onSubmit={addProductSubmit}>
              <input type="text" placeholder="Image URL" value={product.img} onChange={(e) => setProduct({ ...product, img: e.target.value })} required />
              <input type="text" placeholder="Product Name" value={product.name} onChange={(e) => setProduct({ ...product, name: e.target.value })} required />
              <input type="text" placeholder="Description" value={product.description} onChange={(e) => setProduct({ ...product, description: e.target.value })} required />
              <input type="number" placeholder="Price" value={product.price} onChange={(e) => setProduct({ ...product, price: e.target.value })} required />
              <input type="text" placeholder="Category" value={product.category} onChange={(e) => setProduct({ ...product, category: e.target.value })} required />
              <input type="number" placeholder="Product Count (Soni)" value={product.count} onChange={(e) => setProduct({ ...product, count: parseInt(e.target.value) || 0 })} required />
              <div className="modal-buttons">
                <button type="submit" className="save-btn">Save</button>
                <button type="button" className="close-btn" onClick={() => setModal(false)}>Close</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT PRODUCT */}
      {edit && (
        <div className="modal-overlay-admin">
          <div className="modal-box">
            <h2>Edit Product</h2>
            <form onSubmit={updateProductSubmit}>
              <input type="text" placeholder="Image URL" value={editProduct.img} onChange={(e) => setEditProduct({ ...editProduct, img: e.target.value })} />
              <input type="text" placeholder="Product Name" value={editProduct.name} onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })} />
              <input type="text" placeholder="Description" value={editProduct.description} onChange={(e) => setEditProduct({ ...editProduct, description: e.target.value })} />
              <input type="number" placeholder="Price" value={editProduct.price} onChange={(e) => setEditProduct({ ...editProduct, price: e.target.value })} />
              <input type="text" placeholder="Category" value={editProduct.category} onChange={(e) => setEditProduct({ ...editProduct, category: e.target.value })} />
              <input type="number" placeholder="Product Count (Soni)" value={editProduct.count} onChange={(e) => setEditProduct({ ...editProduct, count: parseInt(e.target.value) || 0 })} />
              <div className="modal-buttons">
                <button type="submit" className="save-btn">Update</button>
                <button type="button" className="close-btn" onClick={() => setEdit(false)}>Close</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}