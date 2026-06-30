import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <span>&copy; {new Date().getFullYear()} 大学数学交流论坛</span>
        <span className="footer-links">
          <a href="https://katex.org" target="_blank" rel="noopener noreferrer">KaTeX</a>
          <a href="https://react.dev" target="_blank" rel="noopener noreferrer">React</a>
        </span>
      </div>
    </footer>
  );
}
