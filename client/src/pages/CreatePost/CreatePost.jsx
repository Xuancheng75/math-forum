import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { post } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import Editor from '../../components/Editor/Editor';
import MarkdownRenderer from '../../components/MarkdownRenderer/MarkdownRenderer';
import './CreatePost.css';

const AGE_GROUPS = ['6-12', '13-18', '18-22', '22+'];

export default function CreatePost() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({ title: '', content: '', ageGroup: searchParams.get('ageGroup') || '18-22' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!user) { navigate('/login', { replace: true }); return null; }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      setError('标题和内容不能为空');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const data = await post('/posts', form);
      navigate(`/posts/${data.id}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="page create-post-page">
      <h1>发布新帖</h1>
      <form onSubmit={handleSubmit} className="create-form">
        <div className="form-group">
          <label>标题</label>
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="输入帖子标题" required />
        </div>
        <div className="form-group">
          <label>内容 (支持 Markdown + LaTeX)</label>
          <Editor value={form.content} onChange={v => setForm({ ...form, content: v })} placeholder="使用 $...$ 或 $$...$$ 插入 LaTeX 公式" minRows={12} />
        </div>
        <div className="form-group">
          <label>预览</label>
          <div className="card markdown-body preview-box">
            {form.content ? <MarkdownRenderer content={form.content} /> : <span className="text-secondary">暂无内容</span>}
          </div>
        </div>
        <div className="form-group">
          <label>年龄段分区</label>
          <select value={form.ageGroup} onChange={e => setForm({ ...form, ageGroup: e.target.value })}>
            {AGE_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        {error && <p className="error-msg">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? '发布中...' : '发布帖子'}
        </button>
      </form>
    </div>
  );
}
