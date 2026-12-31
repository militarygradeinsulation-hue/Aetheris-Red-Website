import { useState } from 'react';
import { Award, GraduationCap, ShieldCheck } from 'lucide-react';

type Credential = { issuer: string; title: string; kind: 'degree' | 'credential' | 'training' | 'recognition' | 'service' };

// Founder-provided LinkedIn licenses/certifications; duplicate entries are
// consolidated. Degree names follow the academic records. No credential IDs,
// expiration dates, or private diploma images are published.
export const credentials: Credential[] = [
  { issuer: 'Liberty University', title: 'M.S. Marketing · Digital Marketing & Advertising', kind: 'degree' },
  { issuer: 'Anderson University', title: 'B.A. History · Complementary Major: Psychology', kind: 'degree' },
  { issuer: 'IBM', title: 'AI Engineering Professional Certificate', kind: 'credential' },
  { issuer: 'Harvard University', title: 'AI with Python', kind: 'credential' },
  { issuer: 'Google', title: 'Analytics Individual Qualification', kind: 'credential' },
  { issuer: 'HubSpot Academy', title: 'Inbound Marketing', kind: 'credential' },
  { issuer: 'Semrush', title: 'AI-Powered Marketer', kind: 'credential' },
  { issuer: 'Content Marketing Institute', title: 'Content Marketing', kind: 'credential' },
  { issuer: 'edX', title: 'AI Business Development Certificate I', kind: 'credential' },
  { issuer: 'edX', title: 'AI Business Development Certificate II', kind: 'credential' },
  { issuer: 'IBM', title: 'MQ Developer Essentials', kind: 'credential' },
  { issuer: 'IBM', title: 'Istio and IBM Cloud Kubernetes Service', kind: 'credential' },
  { issuer: 'Lovable', title: 'Official Lovable Expert & Partner', kind: 'recognition' },
  { issuer: 'CITI Program', title: 'Biomedical & Health Science Researchers', kind: 'training' },
  { issuer: 'Analytics Vidhya', title: 'Gemini 3: The AI That Thinks, Sees and Creates', kind: 'training' },
  { issuer: 'Analytics Vidhya', title: 'Ace a Data Scientist Interview in 2025', kind: 'training' },
  { issuer: 'Analytics Vidhya', title: 'Building Intelligent Chatbots using AI', kind: 'training' },
  { issuer: 'Analytics Vidhya', title: 'Analyzing and Visualizing Data with Microsoft Power BI', kind: 'training' },
  { issuer: 'Analytics Vidhya', title: 'Time Series Forecasting using Python', kind: 'training' },
  { issuer: 'Analytics Vidhya', title: 'Vibe Coding in Windsurf', kind: 'training' },
  { issuer: 'Google Digital Academy · Skillshop', title: 'Marketing & Analytics', kind: 'credential' },
  { issuer: 'Semrush', title: 'Vibe Coding', kind: 'credential' },
  { issuer: 'Google', title: 'Gemini 3 · AI Synthesis', kind: 'credential' },
  { issuer: 'Liberty University', title: 'Write & Cite Training Module and Competency Exam (APA)', kind: 'training' },
  { issuer: 'Liberty University', title: 'Academic Leveling Course', kind: 'training' },
  { issuer: 'Lovable', title: '5 Diamond · Top 10% Developer', kind: 'recognition' },
  { issuer: 'Gamma', title: 'Software Top 10% Ranked', kind: 'recognition' },
  { issuer: 'Aetheris Technology', title: 'Forensics Operator · Internal Credential', kind: 'credential' },
  { issuer: 'NASM', title: 'Certified Personal Trainer', kind: 'credential' },
  { issuer: 'United States Marine Corps', title: 'Military Service · Retired', kind: 'service' },
];

// Native brand artwork when available; otherwise a compact custom issuer tile.
const marks = import.meta.glob('../assets/credentials/*.{svg,png}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const issuerMark: Record<string, { key: string; initials: string }> = {
  'Liberty University': {key:'liberty',initials:'LU'},
  'Anderson University': {key:'anderson',initials:'AU'},
  'IBM': {key:'ibm',initials:'IBM'},
  'Harvard University': {key:'harvard',initials:'HU'},
  'Google': {key:'google',initials:'G'},
  'HubSpot Academy': {key:'hubspot',initials:'HS'},
  'Semrush': {key:'semrush',initials:'S'},
  'Content Marketing Institute': {key:'cmi',initials:'CMI'},
  'edX': {key:'edx',initials:'edX'},
  'Lovable': {key:'lovable',initials:'L'},
  'CITI Program': {key:'citi',initials:'CITI'},
  'Analytics Vidhya': {key:'analytics-vidhya',initials:'AV'},
  'Google Digital Academy · Skillshop': {key:'google',initials:'G'},
  'Gamma': {key:'gamma',initials:'Γ'},
  'Aetheris Technology': {key:'aetheris',initials:'AE'},
  'NASM': {key:'nasm',initials:'NASM'},
  'United States Marine Corps': {key:'usmc',initials:'USMC'},
};
function CredentialCard({ entry }: { entry: Credential }) {
  const brand=issuerMark[entry.issuer];
  const key=entry.title === 'Analytics Individual Qualification' ? 'googleanalytics' : brand?.key;
  const mark = marks['../assets/credentials/'+key+'.svg'] || marks['../assets/credentials/'+key+'.png'];
  const Icon = entry.kind === 'degree' ? GraduationCap : entry.kind === 'service' ? ShieldCheck : Award;
  return (
    <li className="ae-credential-card">
      <span className="ae-credential-thumb" aria-hidden="true">
        {mark ? <img src={mark} alt="" width={26} height={26} decoding="async" /> :
          <><Icon strokeWidth={1.6} className="ae-credential-tile-icon" /><span>{brand?.initials ?? entry.issuer.slice(0,3)}</span></>}
      </span>
      <div className="ae-credential-copy">
        <div className="ae-credential-issuer">{entry.issuer}</div>
        <div className="ae-credential-title">{entry.title}</div>
      </div>
    </li>
  );
}

export function CredentialMarquee() {
  const [paused, setPaused] = useState(false);
  return (
    <section id="methodology-credentials" className="ae-credentials" aria-labelledby="methodology-credentials-heading">
      <div className="ae-credentials-header">
        <h2 id="methodology-credentials-heading">Methodology Backed By:</h2>
        <button type="button" className="ae-credentials-pause" aria-pressed={paused}
          onClick={() => setPaused(value => !value)}>
          {paused ? 'Resume scroll' : 'Pause scroll'}
        </button>
      </div>
      <div className={'ae-credentials-rows' + (paused ? ' is-paused' : '')}>
        <div className="ae-credential-window">
          <div className="ae-credential-track">
            {[0, 1].map(copy => (
              <ul className="ae-credential-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
                {credentials.map(entry => <CredentialCard key={entry.issuer + entry.title} entry={entry} />)}
              </ul>
            ))}
          </div>
        </div>
      </div>
      <p className="ae-credentials-note">Founder’s education, credentials, training, recognition and service. Issuer marks do not imply endorsement.</p>
    </section>
  );
}
