import React, { useEffect, useState } from 'react'
import axios from '../api/axios'
import '../styles.css'

export default function Users(){
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('developer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(()=>{ fetchUsers(); }, [role]);

  async function fetchUsers(){
    try{
      const res = await axios.get('/users', { params: { role } });
      setUsers(res.data || []);
    }catch(err){ setUsers([]); }
  }

  async function createUser(e){
    e.preventDefault();
    if(!name || !email || !password) return setError('All fields required');
    try{
      await axios.post('/auth/create-user', { name, email, password, role });
      setName(''); setEmail(''); setPassword(''); setError('');
      fetchUsers();
    }catch(err){ setError(err?.response?.data?.message || 'Failed'); }
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Users</h1>

      <div style={{ display: 'flex', gap: 24 }}>
        <div style={{ flex: 1 }}>
          <h3>Filter</h3>
          <select value={role} onChange={e=>setRole(e.target.value)}>
            <option value="developer">Developer</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
            <option value="">All</option>
          </select>

          <h3 style={{ marginTop: 12 }}>Users</h3>
          <ul>
            {users.map(u=> (
              <li key={u.id}>{u.name} — {u.email} — {u.role}</li>
            ))}
          </ul>
        </div>

        <div style={{ width: 360 }}>
          <h3>Create User</h3>
          <form onSubmit={createUser}>
            <div><input className="todo-input" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} /></div>
            <div><input className="todo-input" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} /></div>
            <div><input className="todo-input" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} /></div>
            <div style={{ marginTop: 8 }}>
              <select value={role} onChange={e=>setRole(e.target.value)}>
                <option value="developer">Developer</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div style={{ marginTop: 8 }}>
              <button className="btn primary" type="submit">Create</button>
            </div>
            {error && <div className="error">{error}</div>}
          </form>
        </div>
      </div>
    </div>
  )
}
