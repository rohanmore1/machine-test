import React, { useEffect, useState } from 'react'
import axios from '../api/axios'
import '../styles.css'

export default function TaskList({ currentUser, onDone }){
  const [tasks, setTasks] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 4, totalPages: 1 });

  // filters
  const [statusFilter, setStatusFilter] = useState('');
  const [assignedFilter, setAssignedFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // add/edit state
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newStatus, setNewStatus] = useState('in_progress');
  const [newAssignedId, setNewAssignedId] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editAssignedId, setEditAssignedId] = useState('');

  const [developers, setDevelopers] = useState([]);

  useEffect(()=>{ fetchAux(); }, []);
  // fetch tasks when any query param changes
  useEffect(()=>{ fetchTasks(); }, [page, statusFilter, assignedFilter, searchTerm]);

  async function fetchAux(){
    // load developers for selectors
    try{
      const uRes = await axios.get('/users?role=developer');
      setDevelopers(uRes.data || []);
    }catch(err){ console.warn('Could not load developers', err); }
  }

  async function fetchTasks(){
    setLoading(true);
    try{
      const res = await axios.get('/tasks', { params: { page, limit: meta.limit, status: statusFilter || undefined, assignedToId: assignedFilter || undefined, q: searchTerm || undefined } });
      setTasks(res.data.data || []);
      setMeta(res.data.meta || { total:0, page:1, limit:4, totalPages:1 });
      setError('');
    }catch(err){ setError('Failed to load tasks'); }
    setLoading(false);
  }

  async function addTask(e){
    e.preventDefault();
    if(!newTitle.trim()) return setError('Title required');
    try{
      const body = { title: newTitle.trim(), description: newDescription };
      if(newStatus) body.status = newStatus;
      if(newAssignedId) body.assignedToId = Number(newAssignedId); else body.assignedToId = null;
      await axios.post('/tasks', body);
      // clear form
      setNewTitle(''); setNewDescription(''); setNewAssignedId(''); setNewStatus('in_progress'); setError('');
      // reload tasks and go to last page (approximate using previous meta)
      await fetchTasks();
      const last = Math.max(1, Math.ceil((meta.total + 1) / meta.limit));
      setPage(last);
      onDone && onDone();
    }catch(err){ setError(err?.response?.data?.message || 'Failed to create task'); }
  }

  function startEdit(t){
    setEditingId(t.id);
    setEditTitle(t.title || '');
    setEditDescription(t.description || '');
    setEditStatus(t.status || 'in_progress');
    setEditAssignedId(t.assignedTo?.id || '');
  }

  async function saveEdit(id){
    if(!editTitle.trim()) return setError('Title required');
    try{
      const body = { title: editTitle.trim(), description: editDescription };
      if(editStatus) body.status = editStatus;
      if(editAssignedId) body.assignedToId = Number(editAssignedId); else body.assignedToId = null;
      await axios.put(`/tasks/${id}`, body);
      setEditingId(null); setEditTitle(''); setEditDescription(''); setEditAssignedId(''); setError('');
      fetchTasks();
      onDone && onDone();
    }catch(err){ setError(err?.response?.data?.message || 'Failed to update task'); }
  }

  async function deleteTask(id){
    if(!window.confirm('Delete this task?')) return;
    try{
      await axios.delete(`/tasks/${id}`);
      // reload page (server will provide proper paging)
      await fetchTasks();
      onDone && onDone();
    }catch(err){ setError('Failed to delete task'); }
  }

  async function changeStatus(id, status){
    try{
      await axios.patch(`/tasks/${id}/status`, { status });
      fetchTasks();
      onDone && onDone();
    }catch(err){ setError('Failed to update status'); }
  }

  return (
    <div className="todo-card">
      {/* Removed the TO DO List title */}

      {/* Search + Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center' }}>
        <input className="todo-input" placeholder="Search tasks..." value={searchTerm} onChange={e=>{ setSearchTerm(e.target.value); setPage(1); }} />
        <div style={{ width: 8 }} />
        <select value={statusFilter} onChange={e=>{ setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All status</option>
            <option value="to_do">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <select value={assignedFilter} onChange={e=>{ setAssignedFilter(e.target.value); setPage(1); }}>
          <option value="">All developers</option>
          {developers.map(d=> <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>

      {(currentUser && (currentUser.role === 'manager' || currentUser.role === 'admin')) && (
        <form className="todo-add" onSubmit={addTask}>
          <input className="todo-input" placeholder="Enter a task" value={newTitle} onChange={e=>setNewTitle(e.target.value)} />
          <textarea className="todo-input" placeholder="Description (optional)" value={newDescription} onChange={e=>setNewDescription(e.target.value)} />
          <select value={newStatus} onChange={e=>setNewStatus(e.target.value)}>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
            <select value={newAssignedId} onChange={e=>setNewAssignedId(e.target.value)}>
            <option value="">-- Assign to (optional) --</option>
            {developers.map(d=> <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          
          <button className="btn primary" type="submit">Add Task</button>
        </form>
      )}

      {error && <div className="error">{error}</div>}
      {loading ? <div>Loading...</div> : (
        <div>
          <div className="task-list">
            {tasks.map(t => (
              <div className="task-item" key={t.id}>
                <div className="task-main">
                  {editingId === t.id ? (
                    <div style={{ flex: 1 }}>
                      <input className="todo-input" value={editTitle} onChange={e=>setEditTitle(e.target.value)} />
                      <textarea className="todo-input" value={editDescription} onChange={e=>setEditDescription(e.target.value)} />
                      <select value={editStatus} onChange={e=>setEditStatus(e.target.value)}>
                        <option value="in_progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>
                      <select value={editAssignedId} onChange={e=>setEditAssignedId(e.target.value)}>
                        <option value="">-- Assign to (optional) --</option>
                        {developers.map(d=> <option key={d.id} value={d.id}>{d.name}</option>)}
                      </select>
                    </div>
                  ) : (
                    <div style={{ flex: 1 }}>
                      <div className="task-name">{t.title}</div>
                      <div className="task-meta">{t.description || ''}</div>
                      <div className="task-meta small">{t.assignedTo ? t.assignedTo.name : 'unassigned'}</div>
                    </div>
                  )}
                </div>

                <div className="task-actions">
                  {editingId === t.id ? (
                    <>
                      <button className="btn" onClick={()=>saveEdit(t.id)}>Save</button>
                      <button className="btn" onClick={()=>setEditingId(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      {(currentUser && (currentUser.role === 'manager' || currentUser.role === 'admin')) && (
                        <>
                          <button className="btn" onClick={()=>startEdit(t)}>Edit</button>
                          <button className="btn danger" onClick={()=>deleteTask(t.id)}>Delete</button>
                        </>
                      )}
                      {currentUser && currentUser.role === 'developer' && currentUser.id === t.assignedTo?.id && (
                        <select className="status-select" defaultValue={t.status} onChange={e=>changeStatus(t.id, e.target.value)}>
                          <option value="in_progress">In Progress</option>
                          <option value="done">Done</option>
                        </select>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* pagination controls (server-driven) */}
          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center' }}>
            <div className="pagination">
              <button className="page-btn" onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={meta.page===1}>Prev</button>
              {Array.from({length: meta.totalPages}, (_,i)=> i+1).map(pn => (
                <button key={pn} className={`page-btn ${pn===meta.page? 'active':''}`} onClick={()=>setPage(pn)}>{pn}</button>
              ))}
              <button className="page-btn" onClick={()=>setPage(p=>Math.min(meta.totalPages,p+1))} disabled={meta.page===meta.totalPages}>Next</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
