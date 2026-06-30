import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { get, put } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import './Notifications.css';

export default function Notifications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login', { replace: true }); return; }
    get('/notifications')
      .then(data => setNotifications(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, navigate]);

  const handleRead = async (id) => {
    await put(`/notifications/${id}/read`);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  if (loading) return <div className="page"><p className="loading">加载中...</p></div>;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="page notifications-page">
      <h1>
        通知
        {unreadCount > 0 && <span className="unread-count">{unreadCount}</span>}
      </h1>
      {notifications.length === 0 ? (
        <p className="loading">暂无通知</p>
      ) : (
        <div className="notification-list">
          {notifications.map(n => (
            <div key={n.id} className={`notification-item card ${!n.isRead ? 'unread' : ''}`}>
              <div className="notif-dot" style={{ background: n.isRead ? 'var(--border)' : 'var(--accent)' }}></div>
              <div className="notif-content">
                {n.relatedPostId ? (
                  <Link to={`/posts/${n.relatedPostId}`}>{n.message}</Link>
                ) : (
                  <span>{n.message}</span>
                )}
                <span className="notif-time">{new Date(n.createdAt).toLocaleString('zh-CN')}</span>
              </div>
              {!n.isRead && (
                <button onClick={() => handleRead(n.id)} className="btn btn-success btn-sm">标为已读</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
