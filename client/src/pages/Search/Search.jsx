import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { get } from '../../utils/api';
import MarkdownRenderer from '../../components/MarkdownRenderer/MarkdownRenderer';
import './Search.css';

export default function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!query.trim()) { setResults(null); return; }
    setLoading(true);
    setError('');
    get(`/search?q=${encodeURIComponent(query)}`)
      .then(data => setResults(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [query]);

  return (
    <div className="page search-page">
      <h1>搜索结果：{query}</h1>

      {loading && <p className="loading">搜索中...</p>}
      {error && <p className="error-msg">{error}</p>}

      {results && (
        <>
          {results.posts.length > 0 && (
            <section className="search-section">
              <h2>帖子 ({results.postTotal})</h2>
              <div className="post-list">
                {results.posts.map(post => (
                  <Link to={`/posts/${post.id}`} key={post.id} className="post-item">
                    <span className="badge">{post.ageGroup}</span>
                    <span className="post-title">{post.title}</span>
                    <span className="post-meta">
                      {post.author.username} · {post._count.comments} 回复
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.resources.length > 0 && (
            <section className="search-section">
              <h2>资料 ({results.resourceTotal})</h2>
              <div className="resource-grid">
                {results.resources.map(r => (
                  <div key={r.id} className="resource-card card">
                    <div className="resource-header">
                      <span className="badge">{r.type === 'file' ? '文件' : r.type === 'link' ? '链接' : 'Wiki'}</span>
                      <span className="badge">{r.ageGroup}</span>
                    </div>
                    <h3>{r.title}</h3>
                    {r.type === 'wiki' && r.content && (
                      <div className="markdown-body resource-preview">
                        <MarkdownRenderer content={r.content.slice(0, 200)} />
                      </div>
                    )}
                    <div className="resource-meta">
                      <span>{r.author.username}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {results.posts.length === 0 && results.resources.length === 0 && (
            <p className="loading">未找到相关内容</p>
          )}
        </>
      )}
    </div>
  );
}
