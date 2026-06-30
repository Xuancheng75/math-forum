import { useState, useEffect } from 'react';
import { get, post, del, uploadFile } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import MarkdownRenderer from '../../components/MarkdownRenderer/MarkdownRenderer';
import './Resources.css';

const AGE_GROUPS = ['6-12', '13-18', '18-22', '22+'];
const TYPES = [
  { key: '', label: '全部' },
  { key: 'file', label: '文件' },
  { key: 'link', label: '链接' },
  { key: 'wiki', label: 'Wiki' },
];
const TYPE_BADGE = { file: 'badge-blue', link: 'badge-green', wiki: 'badge-purple' };
const AGE_BADGE = { '6-12': 'badge-age-6-12', '13-18': 'badge-age-13-18', '18-22': 'badge-age-18-22', '22+': 'badge-age-22' };

export default function Resources() {
  const { user } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ ageGroup: '', type: '' });
  const [showUpload, setShowUpload] = useState(false);
  const [uploadForm, setUploadForm] = useState({ title: '', type: 'link', content: '', url: '', ageGroup: '18-22' });
  const [uploadFile_data, setUploadFile_data] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.ageGroup) params.set('ageGroup', filters.ageGroup);
    if (filters.type) params.set('type', filters.type);
    get(`/resources?${params.toString()}`)
      .then(data => setResources(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters]);

  const handleDelete = async (id) => {
    if (!confirm('确定要删除这条资料吗？')) return;
    try {
      await del(`/resources/${id}`);
      setResources(prev => prev.filter(r => r.id !== id));
    } catch {}
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploadError('');
    setUploading(true);

    if (uploadForm.type === 'file') {
      if (!uploadFile_data) { setUploadError('请选择文件'); setUploading(false); return; }
      const fd = new FormData();
      fd.append('file', uploadFile_data);
      fd.append('title', uploadForm.title || uploadFile_data.name);
      fd.append('ageGroup', uploadForm.ageGroup);
      try {
        const data = await uploadFile('/resources/upload', fd);
        setResources(prev => [data, ...prev]);
        setShowUpload(false);
        resetForm();
      } catch (err) {
        setUploadError(err.message);
      }
    } else {
      if (!uploadForm.title.trim()) { setUploadError('请输入标题'); setUploading(false); return; }
      if (uploadForm.type === 'link' && !uploadForm.url.trim()) { setUploadError('请输入链接地址'); setUploading(false); return; }
      try {
        const data = await post('/resources', uploadForm);
        setResources(prev => [data, ...prev]);
        setShowUpload(false);
        resetForm();
      } catch (err) {
        setUploadError(err.message);
      }
    }
    setUploading(false);
  };

  const resetForm = () => {
    setUploadForm({ title: '', type: 'link', content: '', url: '', ageGroup: '18-22' });
    setUploadFile_data(null);
    setUploadError('');
  };

  return (
    <div className="page resources-page">
      <div className="resources-header">
        <h1>资料库</h1>
        {user && <button className="btn btn-primary" onClick={() => setShowUpload(true)}>+ 上传资料</button>}
      </div>

      <div className="resource-filters">
        <select value={filters.ageGroup} onChange={e => setFilters({ ...filters, ageGroup: e.target.value })}>
          <option value="">全部年龄段</option>
          {AGE_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        <select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
          {TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
        </select>
      </div>

      {loading ? (
        <p className="loading">加载中...</p>
      ) : resources.length === 0 ? (
        <p className="loading">暂无资料</p>
      ) : (
        <div className="resource-grid">
          {resources.map(r => (
            <div key={r.id} className="resource-card card">
              <div className="resource-header">
                <span className={`badge ${TYPE_BADGE[r.type] || 'badge-blue'}`}>
                  {r.type === 'file' ? '📄 文件' : r.type === 'link' ? '🔗 链接' : '📝 Wiki'}
                </span>
                <span className={`badge ${AGE_BADGE[r.ageGroup] || 'badge-blue'}`}>{r.ageGroup}</span>
                {user && (r.authorId === user.id || user.role === 'admin') && (
                  <button onClick={() => handleDelete(r.id)} className="btn btn-danger btn-sm" style={{ marginLeft: 'auto', padding: '2px 8px', fontSize: '0.75rem' }}>删除</button>
                )}
              </div>
              <h3>{r.title}</h3>
              {r.type === 'link' && r.url && (
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="resource-link">访问链接 →</a>
              )}
              {r.type === 'file' && (
                <a href={`/uploads/${r.filePath}`} target="_blank" rel="noopener noreferrer" className="resource-link">下载文件 →</a>
              )}
              {r.type === 'wiki' && r.content && (
                <div className="markdown-body resource-preview">
                  <MarkdownRenderer content={r.content.slice(0, 300)} />
                  {r.content.length > 300 && <span className="text-secondary">...</span>}
                </div>
              )}
              <div className="resource-meta">
                <span className="resource-author">{r.author.username}</span>
                <span>{new Date(r.createdAt).toLocaleDateString('zh-CN')}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showUpload && (
        <div className="modal-overlay" onClick={() => { setShowUpload(false); resetForm(); }}>
          <div className="modal upload-modal" onClick={e => e.stopPropagation()}>
            <h3>上传资料</h3>
            <form onSubmit={handleUpload}>
              <div className="form-group">
                <label>类型</label>
                <select value={uploadForm.type} onChange={e => setUploadForm({ ...uploadForm, type: e.target.value })}>
                  <option value="link">外部链接</option>
                  <option value="file">文件上传</option>
                  <option value="wiki">Wiki 文章</option>
                </select>
              </div>

              {uploadForm.type === 'file' ? (
                <div className="form-group">
                  <label>选择文件（PDF、图片、压缩包，最大 10MB）</label>
                  <input type="file" onChange={e => setUploadFile_data(e.target.files[0])} />
                </div>
              ) : (
                <div className="form-group">
                  <label>标题</label>
                  <input value={uploadForm.title} onChange={e => setUploadForm({ ...uploadForm, title: e.target.value })} placeholder="输入标题" />
                </div>
              )}

              {uploadForm.type === 'link' && (
                <div className="form-group">
                  <label>链接地址</label>
                  <input value={uploadForm.url} onChange={e => setUploadForm({ ...uploadForm, url: e.target.value })} placeholder="https://..." />
                </div>
              )}

              {uploadForm.type === 'wiki' && (
                <div className="form-group">
                  <label>内容 (Markdown + LaTeX)</label>
                  <textarea value={uploadForm.content} onChange={e => setUploadForm({ ...uploadForm, content: e.target.value })} rows={6} />
                </div>
              )}

              <div className="form-group">
                <label>适用年龄段</label>
                <select value={uploadForm.ageGroup} onChange={e => setUploadForm({ ...uploadForm, ageGroup: e.target.value })}>
                  {AGE_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              {uploadError && <p className="error-msg">{uploadError}</p>}
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowUpload(false); resetForm(); }}>取消</button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>{uploading ? '上传中...' : '提交'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
