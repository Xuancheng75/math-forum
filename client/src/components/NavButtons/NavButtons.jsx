import { useNavigate } from 'react-router-dom';
import './NavButtons.css';

export default function NavButtons() {
  const navigate = useNavigate();

  return (
    <div className="nav-buttons">
      <button className="nav-btn" title="后退" onClick={() => navigate(-1)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
      </button>
      <button className="nav-btn" title="前进" onClick={() => navigate(1)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 6 15 12 9 18"></polyline>
        </svg>
      </button>
    </div>
  );
}
