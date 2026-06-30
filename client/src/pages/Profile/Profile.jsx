import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { get } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import FollowButton from '../../components/FollowButton/FollowButton';
import './Profile.css';

export default function Profile() {
  const { userId } = useParams();
  const { user: me } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showFollowing, setShowFollowing] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [listLoading, setListLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    get(`/users/${userId}/profile`)
      .then(data => setProfile(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userId]);

  const loadFollowers = async () => {
    setShowFollowers(true);
    setListLoading(true);
    const data = await get(`/users/${userId}/followers`);
    setFollowers(data);
    setListLoading(false);
  };

  const loadFollowing = async () => {
    setShowFollowing(true);
    setListLoading(true);
    const data = await get(`/users/${userId}/following`);
    setFollowing(data);
    setListLoading(false);
  };

  const handleFollowToggle = (isFollowing, followersCount) => {
    setProfile({ ...profile, isFollowing, followersCount });
  };

  if (loading) return <div className="page"><p className="loading">加载中...</p></div>;
  if (!profile) return <div className="page"><p className="loading">用户不存在</p></div>;

  return (
    <div className="page profile-page">
      <div className="profile-card card">
        <div className="profile-info">
          <div className="profile-avatar" style={{
            background: profile.user.ageGroup === '6-12' ? 'var(--accent-green)' :
                        profile.user.ageGroup === '13-18' ? 'var(--accent)' :
                        profile.user.ageGroup === '18-22' ? 'var(--accent-purple)' :
                        'var(--accent-orange)'
          }}>
            {profile.user.username[0].toUpperCase()}
          </div>
          <div className="profile-detail">
            <div className="profile-name-row">
              <h1>{profile.user.username}</h1>
              <span className={`badge badge-age-${profile.user.ageGroup === '22+' ? '22' : profile.user.ageGroup}`}>
                {profile.user.ageGroup}
              </span>
              {me && me.id !== profile.user.id && (
                <FollowButton
                  userId={profile.user.id}
                  initialFollowed={profile.isFollowing}
                  onToggle={handleFollowToggle}
                />
              )}
            </div>
            <p className="profile-joined">加入于 {new Date(profile.user.createdAt).toLocaleDateString('zh-CN')}</p>
            <div className="profile-stats">
              <button className="stat-btn" onClick={loadFollowers}>
                <strong>{profile.followersCount}</strong> 粉丝
              </button>
              <button className="stat-btn" onClick={loadFollowing}>
                <strong>{profile.followingCount}</strong> 关注
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="profile-posts">
        <h2>帖子 ({profile.posts.length})</h2>
        {profile.posts.length === 0 ? (
          <p className="loading">暂无帖子</p>
        ) : (
          <div className="profile-post-list">
            {profile.posts.map(p => (
              <Link to={`/posts/${p.id}`} key={p.id} className="profile-post-item card">
                <div className="profile-post-header">
                  <h3>{p.title}</h3>
                  <span className={`badge badge-age-${p.ageGroup === '22+' ? '22' : p.ageGroup}`}>{p.ageGroup}</span>
                </div>
                {p.contentSnippet && <p className="profile-post-snippet">{p.contentSnippet}</p>}
                <div className="profile-post-meta">
                  <span>❤ {p.likesCount}</span>
                  <span>💬 {p.commentCount}</span>
                  <span>{new Date(p.createdAt).toLocaleDateString('zh-CN')}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {showFollowers && (
        <div className="modal-overlay" onClick={() => setShowFollowers(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>粉丝</h3>
            {listLoading ? <p className="loading">加载中...</p> : followers.length === 0 ? (
              <p className="loading">暂无粉丝</p>
            ) : (
              <div className="user-list">
                {followers.map(u => (
                  <Link key={u.id} to={`/profile/${u.id}`} className="user-list-item" onClick={() => setShowFollowers(false)}>
                    <span className="user-list-avatar">{u.username[0].toUpperCase()}</span>
                    <span className="user-list-name">{u.username}</span>
                    <span className={`badge badge-age-${u.ageGroup === '22+' ? '22' : u.ageGroup}`}>{u.ageGroup}</span>
                  </Link>
                ))}
              </div>
            )}
            <button className="btn btn-secondary" onClick={() => setShowFollowers(false)} style={{ marginTop: 12, width: '100%' }}>关闭</button>
          </div>
        </div>
      )}

      {showFollowing && (
        <div className="modal-overlay" onClick={() => setShowFollowing(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>关注</h3>
            {listLoading ? <p className="loading">加载中...</p> : following.length === 0 ? (
              <p className="loading">暂未关注任何人</p>
            ) : (
              <div className="user-list">
                {following.map(u => (
                  <Link key={u.id} to={`/profile/${u.id}`} className="user-list-item" onClick={() => setShowFollowing(false)}>
                    <span className="user-list-avatar">{u.username[0].toUpperCase()}</span>
                    <span className="user-list-name">{u.username}</span>
                    <span className={`badge badge-age-${u.ageGroup === '22+' ? '22' : u.ageGroup}`}>{u.ageGroup}</span>
                  </Link>
                ))}
              </div>
            )}
            <button className="btn btn-secondary" onClick={() => setShowFollowing(false)} style={{ marginTop: 12, width: '100%' }}>关闭</button>
          </div>
        </div>
      )}
    </div>
  );
}
