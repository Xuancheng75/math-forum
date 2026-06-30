import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { get, post as apiPost, del } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import MarkdownRenderer from '../../components/MarkdownRenderer/MarkdownRenderer';
import Editor from '../../components/Editor/Editor';
import FollowButton from '../../components/FollowButton/FollowButton';
import './PostDetail.css';

const AGE_BADGE = {
  '6-12': 'badge-age-6-12',
  '13-18': 'badge-age-13-18',
  '18-22': 'badge-age-18-22',
  '22+': 'badge-age-22',
};

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    get(`/posts/${id}`)
      .then(data => setPost(data))
      .catch(() => navigate('/', { replace: true }))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    if (!user) { navigate('/login'); return; }
    setError('');
    try {
      const comment = await apiPost(`/comments/${id}`, { content: reply });
      const newComment = {
        ...comment,
        likesCount: 0,
        likedByMe: false,
        author: { id: user.id, username: user.username, ageGroup: user.ageGroup }
      };
      setPost({ ...post, comments: [...post.comments, newComment] });
      setReply('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeletePost = async () => {
    if (!confirm('确定要删除这篇帖子吗？此操作不可撤销。')) return;
    setDeleting(true);
    try {
      await del(`/posts/${id}`);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!confirm('确定要删除这条评论吗？')) return;
    try {
      await del(`/comments/${commentId}`);
      setPost({ ...post, comments: post.comments.filter(c => c.id !== commentId) });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLikePost = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      const data = await apiPost(`/likes/posts/${id}`);
      setPost({ ...post, likedByMe: data.liked, likesCount: data.likesCount });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLikeComment = async (commentId) => {
    if (!user) { navigate('/login'); return; }
    try {
      const data = await apiPost(`/likes/comments/${commentId}`);
      setPost({
        ...post,
        comments: post.comments.map(c =>
          c.id === commentId ? { ...c, likedByMe: data.liked, likesCount: data.likesCount } : c
        )
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const canDeletePost = user && (post?.authorId === user.id || user.role === 'admin');
  const canDeleteComment = (comment) => user && (comment.authorId === user.id || user.role === 'admin');

  if (loading) return <div className="page"><p className="loading">加载中...</p></div>;
  if (!post) return null;

  return (
    <div className="page post-detail-page">
      <article className={`post-content card card-accent-${post.ageGroup === '6-12' ? 'green' : post.ageGroup === '13-18' ? 'blue' : post.ageGroup === '18-22' ? 'purple' : 'orange'}`}>
        <h1>{post.title}</h1>
        <div className="post-meta-bar">
          <span className={`badge ${AGE_BADGE[post.ageGroup] || 'badge-blue'}`}>{post.ageGroup}</span>
          <Link to={`/profile/${post.author.id}`} className="post-author">{post.author.username}</Link>
          <FollowButton userId={post.author.id} initialFollowed={post.isFollowing} />
          <span className="post-time">{new Date(post.createdAt).toLocaleString('zh-CN')}</span>
          {canDeletePost && (
            <button onClick={handleDeletePost} className="btn btn-danger btn-sm" disabled={deleting} style={{ marginLeft: 'auto' }}>
              {deleting ? '删除中...' : '删除帖子'}
            </button>
          )}
        </div>

        <div className="post-like-bar">
          <button
            className={`like-btn ${post.likedByMe ? 'liked' : ''}`}
            onClick={handleLikePost}
            title={post.likedByMe ? '取消点赞' : '点赞'}
          >
            <span className="like-icon">{post.likedByMe ? '❤️' : '🤍'}</span>
            <span className="like-count">{post.likesCount || 0}</span>
          </button>
        </div>

        <div className="markdown-body">
          <MarkdownRenderer content={post.content} />
        </div>
      </article>

      {error && <p className="error-msg" style={{ marginBottom: 16 }}>{error}</p>}

      <section className="comments-section">
        <h2>
          回复
          <span className="comment-count">{post.comments.length}</span>
        </h2>

        {post.comments.length === 0 ? (
          <p className="loading">暂无回复，来第一个回复吧</p>
        ) : (
          <div className="comments-list">
            {post.comments.map(c => (
              <div key={c.id} className={`comment-item card card-accent-${c.author.ageGroup === '6-12' ? 'green' : c.author.ageGroup === '13-18' ? 'blue' : c.author.ageGroup === '18-22' ? 'purple' : 'orange'}`}>
                <div className="comment-meta">
                  <strong className="comment-author" style={{
                    color: c.author.ageGroup === '6-12' ? 'var(--accent-green)' :
                           c.author.ageGroup === '13-18' ? 'var(--accent)' :
                           c.author.ageGroup === '18-22' ? 'var(--accent-purple)' :
                           'var(--accent-orange)'
                  }}>{c.author.username}</strong>
                  <span className={`badge ${AGE_BADGE[c.author.ageGroup] || 'badge-blue'}`}>{c.author.ageGroup}</span>
                  <span className="time">{new Date(c.createdAt).toLocaleString('zh-CN')}</span>
                  <button
                    className={`like-btn comment-like-btn ${c.likedByMe ? 'liked' : ''}`}
                    onClick={() => handleLikeComment(c.id)}
                    title={c.likedByMe ? '取消点赞' : '点赞'}
                  >
                    <span className="like-icon">{c.likedByMe ? '❤️' : '🤍'}</span>
                    <span className="like-count">{c.likesCount || 0}</span>
                  </button>
                  {canDeleteComment(c) && (
                    <button onClick={() => handleDeleteComment(c.id)} className="btn btn-danger btn-sm" style={{ padding: '2px 10px', fontSize: '0.8rem' }}>
                      删除
                    </button>
                  )}
                </div>
                <div className="markdown-body">
                  <MarkdownRenderer content={c.content} />
                </div>
              </div>
            ))}
          </div>
        )}

        {user ? (
          <form onSubmit={handleReply} className="reply-form">
            <div className="form-group">
              <label>回复 (支持 Markdown + LaTeX)</label>
              <Editor value={reply} onChange={setReply} placeholder="输入回复内容..." minRows={4} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: 8 }}>发布回复</button>
          </form>
        ) : (
          <p className="login-to-reply" onClick={() => navigate('/login')}>登录后可以回复</p>
        )}
      </section>
    </div>
  );
}
