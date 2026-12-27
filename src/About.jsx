import { useEffect, useRef, useState } from 'react';
import { AboutScene } from './Scene';
import ContactLinks from './ContactLinks';

function CodeName() {
  const canvas = useRef(null);
  useEffect(() => {
    const el = canvas.current;
    const draw = () => {
      if (!el) return;
      const width = el.clientWidth;
      if (!width) return;
      const height = Math.round(width * .26);
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      el.width = width * ratio; el.height = height * ratio;
      const mask = document.createElement('canvas');
      mask.width = width; mask.height = height;
      const m = mask.getContext('2d', { willReadFrequently: true });
      m.fillStyle = '#fff'; m.textAlign = 'center'; m.textBaseline = 'middle';
      m.font = `900 ${height * .86}px monospace`;
      const measured = m.measureText('UJJWAL').width;
      m.save(); m.translate(width / 2, height / 2); m.scale(Math.min(1.35, width * .94 / measured), 1);
      m.fillText('UJJWAL', 0, 0); m.restore();
      const pixels = m.getImageData(0, 0, width, height).data;
      const ctx = el.getContext('2d'); ctx.scale(ratio, ratio);
      const glyphs = '{}[]()<>=+01;:/*';
      const colors = ['#79d9ed', '#b39bff', '#f6a6cc', '#f4c778', '#8de3c1'];
      const step = Math.max(7, width / 85);
      ctx.font = `${step * 1.15}px monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let y = 4, row = 0; y < height; y += step, row++) {
        for (let x = 4, col = 0; x < width; x += step, col++) {
          if (pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 100) {
            const n = (row * 31 + col * 17 + row * col * 3) % 997;
            ctx.fillStyle = colors[n % colors.length];
            ctx.globalAlpha = .58 + (n % 40) / 100;
            ctx.fillText(glyphs[n % glyphs.length], x, y);
          }
        }
      }
    };
    const observer = new ResizeObserver(draw); observer.observe(el); draw();
    return () => observer.disconnect();
  }, []);
  return <canvas className="code-name" ref={canvas} aria-label="Ujjwal" role="img" />;
}

export default function About() {
  const section = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .01 });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  return <section id="about" className="about-stage" ref={section}>
    <div className="about-visual" aria-hidden="true">
      <CodeName />
      {visible && <div className="about-character"><AboutScene /></div>}
    </div>
    <div className="about-card">
      <h2>About me</h2>
      <p className="about-tagline">I build full stack applications and AI-powered tools.</p>
      <p className="about-intro">I’m Ujjwal Singh, an aspiring software engineer with an entrepreneurial mindset. I enjoy simplifying complex problems, optimizing workflows and building digital products that make everyday tasks easier.</p>
      <div className="about-row" id="experience"><span>Experience</span><div><strong>Kogniti Minds Private Limited</strong><small>Full Stack Web Developer Intern · May–June 2025</small></div></div>
      <div className="about-row"><span>Studying</span><div><strong>Nitte Meenakshi Institute of Technology</strong><small>B.E. Electronics and Communication · Expected 2027</small></div></div>
      <div className="about-row" id="skills"><span>Skills</span><div className="about-skills">{['Java', 'Python', 'JavaScript', 'SQL', 'Spring Boot', 'React', 'Next.js', 'Node.js', 'PostgreSQL', 'MongoDB', 'Docker', 'Kubernetes'].map(s => <span key={s}>{s}</span>)}</div></div>
      <div className="about-row"><span>Highlights</span><div><strong>Paytm AI Ideathon finalist</strong><small>Code Conspiracy Hackathon first place · 100+ LeetCode problems</small></div></div>
      <div className="about-actions"><ContactLinks /></div>
    </div>
  </section>;
}
