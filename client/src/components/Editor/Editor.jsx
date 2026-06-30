import { useRef } from 'react';
import './Editor.css';

const TOOLS = [
  { label: 'B', title: '加粗', insert: '**$**' },
  { label: 'I', title: '斜体', insert: '*$*', style: { fontStyle: 'italic' } },
  { label: 'H2', title: '标题', insert: '## $' },
  { label: '链接', title: '插入链接', insert: '[$](url)' },
  { label: '图片', title: '插入图片', insert: '![]($)' },
  { label: '代码', title: '代码块', insert: '```\n$\n```' },
  { label: '列表', title: '无序列表', insert: '- $' },
  { label: '公式', title: 'LaTeX 行内公式', insert: '$$$' },
  { label: '公式块', title: 'LaTeX 公式块', insert: '$$\n$\n$$' },
];

export default function Editor({ value, onChange, placeholder, minRows = 12 }) {
  const textareaRef = useRef(null);

  const insert = (template) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = value.substring(start, end) || '';
    const before = value.substring(0, start);
    const after = value.substring(end);
    const insertion = template.replace('$', selected);
    const newValue = before + insertion + after;
    onChange(newValue);
    requestAnimationFrame(() => {
      ta.focus();
      const cursorPos = start + insertion.indexOf(selected === '' ? '$' : selected) + (selected || insertion.indexOf('$') >= 0 ? 0 : 0);
      ta.setSelectionRange(cursorPos, cursorPos);
    });
  };

  return (
    <div className="editor-wrapper">
      <div className="editor-toolbar">
        {TOOLS.map((tool, i) => (
          <button
            key={i}
            type="button"
            className="editor-tool-btn"
            title={tool.title}
            style={tool.style}
            onClick={() => insert(tool.insert)}
          >
            {tool.label}
          </button>
        ))}
      </div>
      <textarea
        ref={textareaRef}
        className="editor-textarea"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        rows={minRows}
      />
    </div>
  );
}
