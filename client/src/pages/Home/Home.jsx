import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { get } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import './Home.css';

const ZONES = [
  { key: '6-12', label: '6-12 岁', desc: '小学数学、趣味数学', color: '#10b981', bg: '#ecfdf5', badge: 'badge-age-6-12' },
  { key: '13-18', label: '13-18 岁', desc: '中学数学、竞赛入门', color: '#3b82f6', bg: '#eff6ff', badge: 'badge-age-13-18' },
  { key: '18-22', label: '18-22 岁', desc: '大学数学、高等数学', color: '#8b5cf6', bg: '#f5f3ff', badge: 'badge-age-18-22' },
  { key: '22+', label: '22 岁以上', desc: '专业数学、深入研究', color: '#f59e0b', bg: '#fffbeb', badge: 'badge-age-22' },
];

const ZONE_COLORS = {
  '6-12': { badge: 'badge-age-6-12', card: 'card-accent-green' },
  '13-18': { badge: 'badge-age-13-18', card: 'card-accent-blue' },
  '18-22': { badge: 'badge-age-18-22', card: 'card-accent-purple' },
  '22+': { badge: 'badge-age-22', card: 'card-accent-orange' },
};

export default function Home() {
  const { user } = useAuth();
  const [latest, setLatest] = useState([]);

  useEffect(() => {
    if (!user) return;
    get(`/posts?ageGroup=${user.ageGroup}&limit=8`).then(data => setLatest(data.posts)).catch(() => {});
  }, [user]);

  return (
    <div className="page home">
      <section className="home-hero">
        <h1>
          <span className="hero-gradient">数学交流论坛</span>
        </h1>
        <p className="home-subtitle">面向所有年龄段数学爱好者的交流平台</p>
        <div className="hero-decoration">
          <span className="deco-dot dot-green"></span>
          <span className="deco-dot dot-blue"></span>
          <span className="deco-dot dot-purple"></span>
          <span className="deco-dot dot-orange"></span>
        </div>
        {!user && (
          <p className="home-guest-hint">
            <Link to="/login">登录</Link> 或 <Link to="/register">注册</Link> 后可查看符合你年龄分区的最新帖子
          </p>
        )}
      </section>

      <section className="home-zones">
        <h2 className="section-title">选择你的分区</h2>
        <div className="zone-grid">
          {ZONES.map(zone => (
            <Link
              to={`/zone/${zone.key}`}
              key={zone.key}
              className="zone-card"
              style={{ '--zone-color': zone.color, '--zone-bg': zone.bg }}
            >
              <div className="zone-card-icon" style={{ background: zone.color }}>
                {zone.key === '6-12' ? '🔢' : zone.key === '13-18' ? '📐' : zone.key === '18-22' ? '∑' : '∞'}
              </div>
              <div className="zone-card-body">
                <h3 style={{ color: zone.color }}>{zone.label}</h3>
                <p>{zone.desc}</p>
                <span className={`badge ${zone.badge}`}>进入交流区 →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {user && (
        <section className="home-latest">
          <h2 className="section-title">
            最新动态
            <span className="section-subtitle">{user.ageGroup} 分区</span>
          </h2>
          {latest.length === 0 ? (
            <p className="text-secondary">该分区暂无帖子</p>
          ) : (
            <div className="post-list">
              {latest.map(post => (
                <Link to={`/posts/${post.id}`} key={post.id} className={`post-item ${ZONE_COLORS[post.ageGroup]?.card || ''}`}>
                  <span className={`badge ${ZONE_COLORS[post.ageGroup]?.badge || 'badge-blue'}`}>{post.ageGroup}</span>
                  <span className="post-title">{post.title}</span>
                  <span className="post-meta">
                    <span className="post-author-name">{post.author.username}</span>
                    <span className="post-reply-count">{post.commentCount || 0} 回复</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
