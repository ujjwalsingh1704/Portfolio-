import { useEffect, useMemo, useRef, useState } from 'react';

const owner = 'ujjwalsingh1704';
const repo = 'Portfolio-';
const marker = '<!-- portfolio-event -->';
const api = `https://api.github.com/repos/${owner}/${repo}/issues`;

const featuredEvents = [{
  number: 'paytm-mumbai',
  name: 'Paytm Mumbai Ideathon Finalist',
  caption: 'A look back at my experience as a finalist at the Paytm Ideathon in Mumbai.',
  photos: [
    { src: '/events/paytm-audience.jpg', alt: 'Audience during a session at the ideathon' },
    { src: '/events/paytm-venue.jpg', alt: 'Paytm office entrance' },
    { src: '/events/paytm-portrait.jpg', alt: 'Photo from the event wearing an attendee badge' },
  ],
}, {
  number: 'enigma-nmit',
  name: 'Enigma Automation Finalist Pitch',
  caption: 'Presenting the Enigma Automation finalist pitch at NMIT, Bengaluru.',
  photos: [
    { src: '/events/enigma-pitch-1.png', alt: 'Finalist pitch on stage at NMIT' },
    { src: '/events/enigma-pitch-2.png', alt: 'Presenting the pitch at NMIT' },
  ],
}, {
  number: 'scaler-buildverse',
  name: 'Scaler BuildVerse Hackathon',
  caption: 'Highlights from the Scaler BuildVerse Hackathon, including our team, the event venue and a look at our HealthAI project.',
  photos: [
    { src: '/events/buildverse-team.png', alt: 'Team photo at Scaler BuildVerse' },
    { src: '/events/buildverse-badge.png', alt: 'Ujjwal Singh’s BuildVerse attendee badge' },
    { src: '/events/buildverse-venue.png', alt: 'Participants working at the hackathon venue' },
    { src: '/events/buildverse-healthai.png', alt: 'HealthAI project interface' },
  ],
}, {
  number: 'ace-nmims',
  name: 'ACE Hackathon — NMIMS Mumbai',
  caption: 'Highlights from ACE 2.0 at NMIMS Mumbai, held on 12–13 September 2025.',
  photos: [
    { src: '/events/ace-laptop.png', alt: 'Laptop at the ACE Hackathon venue' },
    { src: '/events/ace-participants.png', alt: 'Participants working during the hackathon' },
    { src: '/events/ace-venue.png', alt: 'Crowd at the event venue' },
    { src: '/events/ace-certificate.png', alt: 'ACE 2.0 certificate of participation for Ujjwal Singh' },
  ],
}];

function photosFrom(body) {
  const candidates = [
    ...Array.from(body.matchAll(/!\[[^\]]*\]\((https:\/\/[^\s)]+)[^)]*\)/gi), match => match[1]),
    ...Array.from(body.matchAll(/<img\b[^>]*\bsrc=["'](https:\/\/[^"']+)["']/gi), match => match[1]),
  ];
  const urls = new Set();
  for (const candidate of candidates) {
    try {
      const url = new URL(candidate);
      if (url.hostname === 'github.com' || url.hostname.endsWith('.githubusercontent.com')) urls.add(url.href);
    } catch { /* Ignore invalid image URLs. */ }
  }
  return [...urls].map(src => ({ src, alt: 'Event photo' }));
}

function eventFrom(issue) {
  const body = issue.body || '';
  const caption = (body.match(/##\s*Caption\s*\n([\s\S]*?)(?=\n##\s|$)/i)?.[1] || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/<img\b[^>]*>/gi, '').trim();
  return { number: issue.number, name: issue.title.replace(/^\[Event\]\s*/i, ''), caption, photos: photosFrom(body), date: issue.created_at };
}

function isEvent(issue) {
  return !issue.pull_request && issue.user?.login?.toLowerCase() === owner &&
    /^\[Event\]\s*\S/i.test(issue.title || '') && (issue.body || '').includes(marker);
}

function PublishEvent() {
  const [name, setName] = useState('');
  const [caption, setCaption] = useState('');
  const [open, setOpen] = useState(false);
  const url = useMemo(() => {
    const params = new URLSearchParams({
      title: `[Event] ${name.trim()}`,
      body: `${marker}\n\n## Caption\n${caption.trim()}\n\n## Photos\nDrag and drop your event photos here, then remove this line.`,
    });
    return `https://github.com/${owner}/${repo}/issues/new?${params}`;
  }, [name, caption]);
  return <div className="event-publish">
    <button className="pill light" type="button" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Close form' : 'Add an event +'}</button>
    {open && <form onSubmit={e => { e.preventDefault(); window.open(url, '_blank', 'noopener,noreferrer'); }}>
      <label>Event name<input value={name} onChange={e => setName(e.target.value)} required maxLength={100} placeholder="Hackathon or meetup name" /></label>
      <label>Caption<textarea value={caption} onChange={e => setCaption(e.target.value)} required maxLength={1500} rows={4} placeholder="What happened at the event?" /></label>
      <p>Continue to GitHub while signed in as the portfolio owner. Drag your photos into the Photos section and submit the issue to publish them.</p>
      <button className="pill light" type="submit">Continue to GitHub ↗</button>
    </form>}
  </div>;
}

function EventCard({ event }) {
  const photos = event.photos || (event.photo ? [{ src: event.photo, alt: event.name }] : []);
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  const move = (next) => {
    const el = track.current;
    if (!el) return;
    const position = Math.max(0, Math.min(photos.length - 1, next));
    el.scrollTo({
      left: position * el.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };
  const updateIndex = () => {
    const el = track.current;
    if (el?.clientWidth) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };
  return <article className="event-card">
    {photos.length ? <div className="event-carousel">
      <div className="event-carousel-track" ref={track} onScroll={updateIndex}
        tabIndex={photos.length > 1 ? 0 : undefined} role="region" aria-label={`${event.name} photos`}
        onKeyDown={e => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            move(index + (e.key === 'ArrowRight' ? 1 : -1));
          }
        }}>
        {photos.map((photo, i) => <div className="event-carousel-slide" key={photo.src}>
          <img src={photo.src} alt={photo.alt || `${event.name}, photo ${i + 1}`} loading="lazy" />
        </div>)}
      </div>
      {photos.length > 1 && <>
        <button className="event-carousel-prev" aria-label={`Previous photo of ${event.name}`}
          disabled={index === 0} onClick={() => move(index - 1)}>‹</button>
        <button className="event-carousel-next" aria-label={`Next photo of ${event.name}`}
          disabled={index >= photos.length - 1} onClick={() => move(index + 1)}>›</button>
        <span className="event-carousel-count" aria-live="polite">{index + 1} / {photos.length}</span>
      </>}
    </div> : <div className="event-placeholder">US</div>}
    <div className="event-card-body">
      <h2>{event.name}</h2><p>{event.caption}</p>
      <a href={`#event/${event.number}`}>Event details ↗</a>
    </div>
  </article>;
}

export default function Events({ route, standalone = false }) {
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('loading');
  const [retry, setRetry] = useState(0);
  const number = route.match(/^#event\/([a-z0-9-]+)$/)?.[1];
  const featured = featuredEvents.find(event => String(event.number) === number);
  useEffect(() => {
    if (featured || (number && !/^\d+$/.test(number))) {
      setEvents([]);
      setStatus('ready');
      return;
    }
    const controller = new AbortController();
    async function load() {
      setStatus('loading');
      try {
        const endpoint = number ? `${api}/${number}` : `${api}?state=all&creator=${owner}&per_page=100`;
        const response = await fetch(endpoint, { signal: controller.signal, headers: { Accept: 'application/vnd.github+json' } });
        if (!response.ok) throw new Error('Unable to load events');
        const data = await response.json();
        const issues = Array.isArray(data) ? data : [data];
        setEvents(issues.filter(isEvent).map(eventFrom));
        setStatus('ready');
      } catch (error) {
        if (error.name !== 'AbortError') setStatus('error');
      }
    }
    load();
    return () => controller.abort();
  }, [number, featured, retry]);
  const detail = featured || (number ? events.find(e => String(e.number) === number) : null);
  return <section id={number || standalone ? undefined : 'events'} className="events-page content-section">
    {number ? <><a className="pill" href="#events">← All events</a>
      {status === 'ready' && detail && <article className="event-detail">
        <span className="eyebrow">Event</span><h1>{detail.name}</h1>
        <p>{detail.caption}</p>
        {detail.photos ? <div className="event-photo-gallery">{detail.photos.map(photo =>
          <a href={photo.src} key={photo.src} target="_blank" rel="noreferrer">
            <img src={photo.src} alt={photo.alt} loading="lazy" />
          </a>
        )}</div> : detail.photo && <img src={detail.photo} alt={`${detail.name} event`} />}
      </article>}
      {status === 'ready' && !detail && <p>Event not found.</p>}
    </> : <><span className="eyebrow">Portfolio journal</span>{standalone ? <h1>Events</h1> : <h2 className="events-heading">Events</h2>}
      <p>Hackathons, meetups and moments along the way.</p><PublishEvent />
      {!standalone && <a className="pill section-link" href="#events-page">Open events page ↗</a>}
      <div className="event-grid">{[...featuredEvents, ...events].map(event =>
        <EventCard key={event.number} event={event} />)}</div>
    </>}
    {status === 'loading' && <p role="status">Loading events…</p>}
    {status === 'error' && <p role="status">Couldn’t load events. <button className="pill" onClick={() => setRetry(retry + 1)}>Try again</button></p>}
  </section>;
}
