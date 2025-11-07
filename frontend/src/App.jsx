import React, { useState, useEffect } from 'react';
import './styles.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function App() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [token, setToken] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => { fetchAccounts(); }, []);

  async function fetchAccounts() {
    try {
      const res = await fetch(`${API}/accounts`);
      const data = await res.json();
      setAccounts(data);
    } catch (err) {
      console.error(err);
      setMessage('Failed to load accounts');
    }
  }

  async function register(e) {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch(`${API}/accounts/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (res.status === 201) {
        setMessage('Registered successfully!');
      } else {
        const err = await res.json();
        setMessage(err.message || 'Registration failed');
      }
    } catch (err) {
      console.error(err);
      setMessage('Registration error');
    }
    setForm({ name: '', email: '', password: '' });
    fetchAccounts();
  }

  async function login(e) {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch(`${API}/accounts/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: form.email, password: form.password }) });
      const data = await res.json();
      if (data.token) {
        setToken(data.token);
        setMessage('Logged in');
      } else {
        setMessage(data.message || 'Login failed');
      }
    } catch (err) {
      console.error(err);
      setMessage('Login error');
    }
  }

  async function deleteAccount(id) {
    if (!token) return setMessage('Login as that user first');
    try {
      const res = await fetch(`${API}/accounts/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setMessage('Account deleted');
      else {
        const err = await res.json();
        setMessage(err.message || 'Delete failed');
      }
    } catch (err) {
      console.error(err);
      setMessage('Delete error');
    }
    fetchAccounts();
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Banking Demo</h1>
      </header>

      <main className="container">
        <section className="card auth">
          <h2>Register</h2>
          <form onSubmit={register} className="form-row">
            <input className="input" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <input className="input" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            <input className="input" placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            <button className="btn primary" type="submit">Register</button>
          </form>

          <h2>Login</h2>
          <form onSubmit={login} className="form-row">
            <input className="input" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            <input className="input" placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            <button className="btn" type="submit">Login</button>
          </form>

          <div className="token">Token: <span>{token ? token.slice(0, 36) + '...' : 'Not logged in'}</span></div>
        </section>

        <section className="card accounts">
          <div className="card-header">
            <h2>All accounts</h2>
            <div>
              <button className="btn" onClick={fetchAccounts}>Refresh</button>
            </div>
          </div>

          {message && <div className="message">{message}</div>}

          <ul className="accounts-list">
            {accounts.map(a => (
              <li key={a._id} className="account-item">
                <div>
                  <div className="account-name">{a.name}</div>
                  <div className="account-meta">{a.email} • Balance: <strong>₹{a.balance}</strong></div>
                </div>
                <div>
                  <button className="btn danger" onClick={() => deleteAccount(a._id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
