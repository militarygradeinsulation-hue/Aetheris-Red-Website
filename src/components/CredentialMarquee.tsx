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

const kinds = {
  degree: 'Degree', credential: 'Credential', training: 'Training', recognition: 'Recognition', service: 'Service'
};

function CredentialCard({ entry }: { entry: Credential }) {
  const Icon = entry.kind === 'degree' ? GraduationCap : entry.kind === 'service' ? ShieldCheck : Award;
  return (
    <li className="ae-credential-card">
      <Icon aria-hidden="true" className="ae-credential-icon" strokeWidth={1.5} />
      <div className="ae-credential-copy">
        <div className="ae-credential-issuer">{entry.issuer}</div>
        <div className="ae-credential-title">{entry.title}</div>
        <div className="ae-credential-kind">{kinds[entry.kind]}</div>
      </div>
    </li>
  );
}

export function CredentialMarquee() {
  const [paused, setPaused] = useState(false);
  const rows = [credentials.filter((_, i) => i % 2 === 0), credentials.filter((_, i) => i % 2 === 1)];
  return (
    <section id="methodology-credentials" className="ae-credentials" aria-labelledby="methodology-credentials-heading">
      <div className="ae-credentials-header">
        <div>
          <div className="ae-credentials-kicker">Founder’s education & experience</div>
          <h2 id="methodology-credentials-heading">Methodology Backed By:</h2>
        </div>
        <button type="button" className="ae-credentials-pause" aria-pressed={paused}
          onClick={() => setPaused(value => !value)}>
          {paused ? 'Resume scroll' : 'Pause scroll'}
        </button>
      </div>
      <div className={'ae-credentials-rows' + (paused ? ' is-paused' : '')}>
        {rows.map((row, index) => (
          <div className="ae-credential-window" key={index}>
            <div className={'ae-credential-track' + (index === 1 ? ' is-reverse' : '')}>
              {[0, 1].map(copy => (
                <ul className="ae-credential-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
                  {row.map(entry => <CredentialCard key={entry.issuer + entry.title} entry={entry} />)}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="ae-credentials-note">
        Joseph Toney’s degrees, credentials, training, recognition and military service. Listed organizations are not represented as endorsing Aetheris or its methodology.
      </p>
    </section>
  );
}
