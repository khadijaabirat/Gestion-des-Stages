import Link from 'next/link';

export default function Brand() {
  return <Link className="brand" href="/" aria-label="NexusIntern, accueil">
    <svg width="38" height="38" viewBox="0 0 40 40" fill="none" aria-hidden>
      <path d="M6 35V10Q6 4 11 9L29 31Q34 36 34 30V18" stroke="currentColor" strokeWidth="8" strokeLinejoin="round"/>
      <circle cx="34" cy="7" r="5.3" fill="#fa692d"/>
    </svg>
    <span>Nexus<b>Intern</b></span>
  </Link>;
}
