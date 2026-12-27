import { AboutScene } from './Scene';

const milestones = [
  { date: '2025', title: 'UI/UX Designer & Design Head', place: 'Google Developer Club · NMIT, Bengaluru' },
  { date: '2025', title: 'Full Stack & Automation Engineer', place: 'Building full stack applications and automating workflows' },
  { date: '2026', title: 'AI Engineer & Product Developer', place: 'Building AI-powered tools and developing digital products' },
];

export default function Journey() {
  return <section className="journey-page">
    <div className="journey-art" aria-hidden="true">
      <div className="journey-moon" />
      <div className="journey-symbols"><span>{'{ }'}</span><span>✦</span><span>{'</>'}</span><span>∑</span></div>
      <div className="journey-character"><AboutScene /></div>
    </div>
    <div className="journey-content">
      <span className="eyebrow">Ujjwal Singh</span><h1>My journey</h1>
      <ol className="milestones">{milestones.map(item => <li key={item.title}>
        <span className="milestone-date">{item.date}</span>
        <div>{item.link ? <a href={item.link}>{item.title} ↗</a> : <strong>{item.title}</strong>}<small>{item.place}</small></div>
      </li>)}</ol>
    </div>
  </section>;
}
