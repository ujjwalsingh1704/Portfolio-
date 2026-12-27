import { useEffect, useState } from 'react';

const email = 'maharishisingh1703@gmail.com';
const linkedin = 'https://www.linkedin.com/in/ujjwal-singh-956153281/';
const github = 'https://github.com/ujjwalsingh1704';

export default function ContactLinks() {
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(''), 3500);
    return () => window.clearTimeout(timer);
  }, [status]);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus('Email copied');
    } catch {
      setStatus('Select the displayed email address to copy it.');
    }
  }
  return <div className="contact-options">
    <div className="contact-links">
      <a className="pill light" href={`mailto:${email}`}>Email me ↗</a>
      <a className="pill" href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
      <a className="pill" href={github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
    </div>
    <div className="email-detail"><a href={`mailto:${email}`}>{email}</a><button type="button" onClick={copyEmail}>Copy email</button></div>
    <span className="copy-status" role="status">{status}</span>
  </div>;
}
