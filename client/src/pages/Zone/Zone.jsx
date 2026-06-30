import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { get } from '../../utils/api';
import FollowButton from '../../components/FollowButton/FollowButton';
import './Zone.css';

const ZONE_CONFIG = {
  '6-12': { name: '6-12 岁 · 小学数学', color: 'var(--accent-green)', bg: '#ecfdf5', badge: 'badge-age-6-12', card: 'card-accent-green' },
  '13-18': { name: '13-18 岁 · 中学数学', color: 'var(--accent)', bg: '#eff6ff', badge: 'badge-age-13-18', card: 'card-accent-blue' },
  '18-22': { name: '18-22 岁 · 大学数学', color: 'var(--accent-purple)', bg: '#f5f3ff', badge: 'badge-age-18-22', card: 'card-accent-purple' },
  '22+': { name: '22 岁以上 · 专业数学', color: 'var(--accent-orange)', bg: '#fffbeb', badge: 'badge-age-22', card: 'card-accent-orange' },
};

export default function Zone() {
  const { ageGroup } = useParams();
  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const limit = 20;

  const zone = ZONE_CONFIG[ageGroup] || { name: '分区', color: 'var(--accent)', badge: 'badge-blue', card: '' };

  useEffect(() => {
    setLoading(true);
    setPage(1);
    get(`/posts?ageGroup=${ageGroup}&page=1&limit=${limit}`)
      .then(data => { setPosts(data.posts); setTotal(data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [ageGroup]);

  const loadPage = async (p) => {
    setLoading(true);
    const data = await get(`/posts?ageGroup=${ageGroup}&page=${p}&limit=${limit}`);
    setPosts(data.posts);
    setTotal(data.total);
    setPage(p);
    setLoading(false);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="page zone-page">
      <div className="zone-header" style={{ borderBottomColor: zone.color }}>
        <h1 style={{ color: zone.color }}>{zone.name}</h1>
        <Link to={`/create-post?ageGroup=${ageGroup}`} className="btn btn-primary">发布新帖</Link>
      </div>

      {loading ? (
        <p className="loading">加载中...</p>
      ) : posts.length === 0 ? (
        <p className="loading">该分区暂无帖子</p>
      ) : (
        <>
          <div className="zone-post-list">
            {posts.map(post => (
              <Link to={`/posts/${post.id}`} key={post.id} className={`zone-post-card card ${zone.card}`}>
                <div className="zone-post-header">
                  <h3 className="zone-post-title">{post.title}</h3>
                  <div className="zone-post-stats">
                    <span className="stat stat-like">❤ {post.likesCount || 0}</span>
                    <span className="stat stat-comment">💬 {post.commentCount || 0}</span>
                  </div>
                </div>

                <div className="zone-post-author">
                  <span className={`badge ${zone.badge}`}>{post.ageGroup}</span>
                  <Link to={`/profile/${post.author.id}`} className="author-name" onClick={e => e.stopPropagation()}>{post.author.username}</Link>
                  <FollowButton userId={post.author.id} initialFollowed={post.isFollowing} />
                </div>

                {post.contentSnippet && (
                  <p className="zone-post-snippet">{post.contentSnippet}</p>
                )}

                {post.topComment && (
                  <div className="zone-post-top-comment">
                    <span className="top-comment-label">👍 热门回复</span>
                    <p className="top-comment-text">"{post.topComment.contentSnippet}"</p>
                    <span className="top-comment-author">— {post.topComment.author.username} · {post.topComment.likesCount} 赞</span>
                  </div>
                )}
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button disabled={page <= 1} onClick={() => loadPage(page - 1)} className="btn btn-secondary">上一页</button>
              <span className="page-info">{page} / {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => loadPage(page + 1)} className="btn btn-secondary">下一页</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
