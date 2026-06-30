import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { post } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import './FollowButton.css';

export default function FollowButton({ userId, initialFollowed, onToggle }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isFollowing, setIsFollowing] = useState(initialFollowed || false);
  const [loading, setLoading] = useState(false);

  if (!user || user.id === userId) return null;

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    setLoading(true);
    try {
      const data = await post(`/follow/${userId}`);
      setIsFollowing(data.isFollowing);
      if (onToggle) onToggle(data.isFollowing, data.followersCount);
    } catch {}
    setLoading(false);
  };

  return (
    <button
      className={`follow-btn ${isFollowing ? 'following' : ''}`}
      onClick={handleClick}
      disabled={loading}
    >
      {loading ? '...' : isFollowing ? '已关注' : '+ 关注'}
    </button>
  );
}
