import { useEffect, useRef, useState } from 'react';
import { JourneyScene } from './Scene';

const milestones = [
  { date: '2025', title: 'UI/UX Designer & Design Head', place: 'Google Developer Club · NMIT, Bengaluru' },
  { date: '2025', title: 'Full Stack & Automation Engineer', place: 'Building full stack applications and automating workflows' },
  { date: '2026', title: 'AI Engineer & Product Developer', place: 'Building AI-powered tools and developing digital products' },
];

export default function Journey({ standalone = false }) {
  const section = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);
  return <section id={standalone ? undefined : "journey"} className="journey-page" ref={section}>
    <div className="journey-art" aria-hidden="true">
      <div className="journey-moon" />
      <div className="journey-symbols"><span>{'{ }'}</span><span>✦</span><span>{'</>'}</span><span>∑</span></div>
      <div className="journey-character">{visible && <JourneyScene />}</div>
    </div>
    <div className="journey-content">
      <span className="eyebrow">Ujjwal Singh</span>{standalone ? <h1>My journey</h1> : <h2>My journey</h2>}
      <ol className="milestones">{milestones.map(item => <li key={item.title}>
        <span className="milestone-date">{item.date}</span>
        <div>{item.link ? <a href={item.link}>{item.title} ↗</a> : <strong>{item.title}</strong>}<small>{item.place}</small></div>
      </li>)}</ol>
      {!standalone && <a className="pill section-link" href="#journey-page">Open journey page ↗</a>}
    </div>
  </section>;
}
