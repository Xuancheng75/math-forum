import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { get, put } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import './Admin.css';

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login', { replace: true }); return; }
    if (user.role !== 'admin') { navigate('/', { replace: true }); return; }
    get('/admin/users').then(data => setUsers(data)).catch(() => {}).finally(() => setLoading(false));
  }, [user, navigate]);

  const handleBan = async (id) => {
    if (!confirm('确定封禁该用户？')) return;
    await put(`/admin/users/${id}/ban`);
    setUsers(prev => prev.map(u => u.id === id ? { ...u, role: 'banned' } : u));
  };

  if (loading) return <div className="page"><p className="loading">加载中...</p></div>;

  return (
    <div className="page admin-page">
      <h1>管理后台</h1>
      <section>
        <h2>用户管理</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>用户名</th>
              <th>邮箱</th>
              <th>年龄段</th>
              <th>角色</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td><span className="badge">{u.ageGroup}</span></td>
                <td>{u.role}</td>
                <td>
                  {u.role !== 'admin' && u.role !== 'banned' && (
                    <button onClick={() => handleBan(u.id)} className="btn btn-danger" style={{ padding: '2px 10px', fontSize: '0.8rem' }}>封禁</button>
                  )}
                  {u.role === 'banned' && <span className="text-secondary">已封禁</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
