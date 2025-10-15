import React, { useReducer, useRef, useMemo, useCallback, useState } from 'react';

function tasksReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return [...state, { id: Date.now().toString(), text: action.payload.text, completed: false }];
    case 'TOGGLE':
      return state.map(t => (t.id === action.payload.id ? { ...t, completed: !t.completed } : t));
    case 'DELETE':
      return state.filter(t => t.id !== action.payload.id);
    default:
      return state;
  }
}

const TaskItem = React.memo(({ task, onToggle, onDelete }) => {
  console.log('Rendering TaskItem', task.id);
  return (
    <li style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee' }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
        <input type="checkbox" checked={task.completed} onChange={() => onToggle(task.id)} />
        <span style={{ textDecoration: task.completed ? 'line-through' : 'none' }}>{task.text}</span>
      </label>
      <button onClick={() => onDelete(task.id)} style={{ marginLeft: 10, background: 'transparent', border: 'none', color: '#c00', cursor: 'pointer' }}>Delete</button>
    </li>
  );
});

const TaskList = React.memo(({ tasks, onToggle, onDelete }) => {
  console.log('Rendering TaskList');
  if (tasks.length === 0) return <p style={{ padding: '1rem 0' }}>No tasks</p>;
  return (
    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
      {tasks.map(t => (
        <TaskItem key={t.id} task={t} onToggle={onToggle} onDelete={onDelete} />
      ))}
    </ul>
  );
});

export default function App() {
  const initialTasks = [
    { id: '1', text: 'Learn React hooks', completed: false },
    { id: '2', text: 'Buy groceries', completed: true }
  ];

  const [tasks, dispatch] = useReducer(tasksReducer, initialTasks);
  const [filter, setFilter] = useState('all');
  const inputRef = useRef(null);

  const handleAdd = useCallback((text) => {
    if (!text || !text.trim()) return;
    dispatch({ type: 'ADD', payload: { text: text.trim() } });
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.focus();
    }
  }, [dispatch]);

  const handleToggle = useCallback((id) => {
    dispatch({ type: 'TOGGLE', payload: { id } });
  }, [dispatch]);

  const handleDelete = useCallback((id) => {
    dispatch({ type: 'DELETE', payload: { id } });
  }, [dispatch]);

  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'active':
        return tasks.filter(t => !t.completed);
      case 'completed':
        return tasks.filter(t => t.completed);
      default:
        return tasks;
    }
  }, [tasks, filter]);

  return (
    <div style={styles.app}>
      <h1 style={styles.title}>Task Manager</h1>

      <form onSubmit={(e) => { e.preventDefault(); handleAdd(inputRef.current?.value); }} style={{ display: 'flex', gap: 8 }}>
        <input ref={inputRef} placeholder="Add a new task" style={styles.input} />
        <button type="submit" style={styles.addBtn}>Add</button>
      </form>

      <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
        <button onClick={() => setFilter('all')} style={{ ...styles.filterBtn, ...(filter === 'all' ? styles.activeFilter : {}) }}>All</button>
        <button onClick={() => setFilter('active')} style={{ ...styles.filterBtn, ...(filter === 'active' ? styles.activeFilter : {}) }}>Active</button>
        <button onClick={() => setFilter('completed')} style={{ ...styles.filterBtn, ...(filter === 'completed' ? styles.activeFilter : {}) }}>Completed</button>
      </div>

      <div style={{ marginTop: 20 }}>
        <TaskList tasks={filteredTasks} onToggle={handleToggle} onDelete={handleDelete} />
      </div>

      <div style={{ marginTop: 12, color: '#555' }}>
        <strong>{tasks.length}</strong> total • <strong>{tasks.filter(t => !t.completed).length}</strong> active • <strong>{tasks.filter(t => t.completed).length}</strong> completed
      </div>

      <div style={{ marginTop: 8, fontSize: 12, color: '#888' }}>
        Open the browser console to see render logs (use React.memo + useCallback + useMemo effect).
      </div>
    </div>
  );
}

const styles = {
  app: {
    maxWidth: 600,
    margin: '40px auto',
    padding: 20,
    fontFamily: 'Inter, Roboto, Arial, sans-serif',
    border: '1px solid #eee',
    borderRadius: 8,
    boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
  },
  title: { margin: 0, marginBottom: 12, fontSize: 24 },
  input: { flex: 1, padding: '8px 10px', fontSize: 16, border: '1px solid #ccc', borderRadius: 6 },
  addBtn: { padding: '8px 12px', fontSize: 16, borderRadius: 6, border: 'none', background: '#0366d6', color: '#fff', cursor: 'pointer' },
  filterBtn: { padding: '6px 10px', borderRadius: 6, border: '1px solid #ddd', background: '#fff', cursor: 'pointer' },
  activeFilter: { background: '#0366d6', color: '#fff', borderColor: '#0366d6' }
};
