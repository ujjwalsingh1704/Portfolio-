import { useEffect, useRef, useState } from 'react';
import { projects } from './projects';
import ProjectArt from './ProjectArt';
import Scene from './Scene';
import About from './About';
import ContactLinks from './ContactLinks';
import Events from './Events';
import Journey from './Journey';
import './portfolio.css';

const sections = [['About', 'about'], ['The work', 'work'], ['Skills', 'skills'], ['Journey', 'journey'], ['Events', 'events'], ['Contact', 'contact']];

function SoundControl() {
  const [on, setOn] = useState(false);
  const audio = useRef(null);
  useEffect(() => () => { audio.current?.close(); }, []);
  async function toggle() {
    if (on) {
      await audio.current?.suspend();
      setOn(false);
      return;
    }
    try {
      if (!audio.current) {
        const ctx = new AudioContext();
        const volume = ctx.createGain();
        volume.gain.value = 0.018;
        volume.connect(ctx.destination);
        [110, 164.81, 220].forEach((frequency, i) => {
          const oscillator = ctx.createOscillator();
          oscillator.type = 'sine';
          oscillator.frequency.value = frequency;
          const gain = ctx.createGain();
          gain.gain.value = 0.4 / (i + 1);
          oscillator.connect(gain).connect(volume);
          oscillator.start();
        });
        audio.current = ctx;
      }
      await audio.current.resume();
      setOn(true);
    } catch { setOn(false); }
  }
  return <button className="quiet-button" onClick={toggle} aria-pressed={on}>Sound {on ? 'on' : 'off'}</button>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const closeMenus = () => { setOpen(false); setAll(false); };
  useEffect(() => {
    const close = (event) => { if (event.key === 'Escape') { setOpen(false); setAll(false); } };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);
  return <header className="site-header">
    <a className="monogram" href="#home" aria-label="Ujjwal Singh, home" onClick={closeMenus}><span>US</span><b>Ujjwal Singh</b></a>
    <nav className="desktop-nav" aria-label="Main navigation">
      {sections.map(([label, id]) => <a key={id} href={'#' + id} onClick={closeMenus}>{label}</a>)}
      <button className="quiet-button" aria-expanded={all} onClick={() => setAll(!all)}>All projects</button>
    </nav>
    <div className="header-actions"><SoundControl />
      <button className="quiet-button mobile-menu-toggle" aria-expanded={open} aria-controls="site-menu" onClick={() => { setOpen(!open); setAll(false); }}>{open ? 'Close' : 'Menu'}</button>
    </div>
    {open && <nav id="site-menu" className="menu-panel" aria-label="Main navigation">
      {sections.map(([label, id], i) => <a key={id} href={'#' + id} onClick={closeMenus}><small>0{i + 1}</small>{label}<span>↗</span></a>)}
      <button className="quiet-button" onClick={() => { setOpen(false); setAll(true); }}>All projects</button>
    </nav>}
    {all && <nav className="menu-panel project-menu" aria-label="All projects">
      <button className="quiet-button" onClick={closeMenus}>Close ×</button>
      {projects.map((project, i) => <a key={project.repo} href={'#project-' + i} onClick={closeMenus}><small>0{i + 1}</small>{project.title}<span>↗</span></a>)}
    </nav>}
  </header>;
}

function Hero() {
  const journey = useRef(null);
  const progress = useRef(0);
  const [sceneVisible, setSceneVisible] = useState(true);
  const [featured, setFeatured] = useState(-1);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSceneVisible(entry.isIntersecting));
    observer.observe(journey.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = journey.current;
      if (!el) return;
      const distance = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.max(0, Math.min(1, -el.getBoundingClientRect().top / distance));
      progress.current = p;
      const stops = [.08, .216, .432, .649, .878];
      setFeatured(stops.reduce((current, stop, index) => p >= stop ? index : current, -1));
      el.style.setProperty('--journey', String(p));
      el.dataset.travelling = p > .08 ? 'true' : 'false';
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.cancelAnimationFrame(frame);
    };
  }, []);
  return <section id="home" className="journey" ref={journey}><div className="hero">
    <div className="hero-scene" aria-hidden="true">{sceneVisible && <Scene progress={progress} />}</div>
    <div className="hero-shade" />
    <div className="hero-copy">
      <h1>I build ideas,<br /><em>then bring them to life.</em></h1>
      <p className="hero-name">Ujjwal Singh</p>
      <p className="hero-role">Software engineer <span>/</span> Full stack developer</p>
      <a className="pill light" href="#work">See the work <span>↗</span></a>
    </div>
    {featured >= 0 && <div className="journey-caption" key={projects[featured].repo}>
      <p className="eyebrow">{featured + 1} of {projects.length}</p>
      <p className="caption-stack">{projects[featured].stack}</p>
      <h2>{projects[featured].title}</h2>
      <p className="caption-bio">{projects[featured].description}</p>
      <a className="pill light" href={`https://github.com/ujjwalsingh1704/${projects[featured].repo}`} target="_blank" rel="noreferrer">Code ↗</a>
      <a className="pill" href={'#project-' + featured}>Project details ↓</a>
    </div>}
    <a className="scroll-cue" href="#work"><span>Scroll down</span><b>⌄</b></a>
    <div className="journey-progress" aria-hidden="true"><span>Exploring projects</span><i><b /></i></div>
  </div></section>;
}

function Work() {
  return <section id="work" className="work-section">
    <div className="section-intro"><span className="eyebrow">01 / Selected work</span><h2>Projects</h2></div>
    {projects.map((project, i) => <article className="project-stage" id={'project-' + i} key={project.repo}>
      <div className="project-visual"><ProjectArt index={i} /></div>
      <div className="project-copy">
        <p className="eyebrow">{String(i + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</p>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <p className="project-stack">{project.stack}</p>
        <a className="pill" href={`https://github.com/ujjwalsingh1704/${project.repo}`} target="_blank" rel="noreferrer">View code <span>↗</span></a>
      </div>
    </article>)}
  </section>;
}

function Contact() {
  return <footer id="contact" className="content-section contact-section">
    <span className="eyebrow">03 / Contact</span><h2>Let’s talk.</h2>
    <p>Have a project or opportunity in mind?</p>
    <ContactLinks />
    <div className="footer-line"><span>© Ujjwal Singh · <a href="https://sketchfab.com/3d-models/tenhun-falling-spaceman-fanart-9fd80b6a259f41fd99e6f56eee686dc5" target="_blank" rel="noreferrer">Astronaut by wallmasterr, CC BY 4.0</a></span><a href="#home">Back to top ↑</a></div>
  </footer>;
}

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash);
  const isPageRoute = hash => hash === '#journey-page' || hash === '#events-page' || /^#event\/[a-z0-9-]+$/.test(hash);
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (isPageRoute(route)) window.scrollTo({ top: 0, behavior: 'instant' });
      else if (route) document.getElementById(route.slice(1))?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, [route]);
  return <><Header /><main>{route === '#journey-page' ? <Journey standalone /> : route === '#events-page' ? <Events route="#events" standalone /> : isPageRoute(route) ? <Events route={route} standalone /> : <><Hero /><Work /><About /><Journey /><Events route="#events" /></>}</main><Contact /></>;
}
