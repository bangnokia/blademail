import { useState } from 'react';

const examples = {
  Laravel: 'MAIL_MAILER=smtp\nMAIL_HOST=127.0.0.1\nMAIL_PORT=1025\nMAIL_USERNAME=null\nMAIL_PASSWORD=null\nMAIL_ENCRYPTION=null',
  Nodemailer: `const smtp = nodemailer.createTransport({\n  host: '127.0.0.1',\n  port: 1025,\n  secure: false,\n});`,
  Django: `EMAIL_BACKEND = (\n    'django.core.mail.backends.smtp.EmailBackend'\n)\nEMAIL_HOST = '127.0.0.1'\nEMAIL_PORT = 1025\nEMAIL_USE_TLS = False`,
};

export default function Features() {
  const [stack, setStack] = useState<keyof typeof examples>('Laravel');
  const [status, setStatus] = useState('Copy');
  async function copy() {
    try {
      await navigator.clipboard.writeText(examples[stack]);
      setStatus('Copied!');
    } catch { setStatus('Select text to copy'); }
  }
  return <section id="workflow" className="wrap section">
    <div className="split">
      <div><span className="label">02 / Setup</span><h2>Send your first<br />test email.</h2>
        <p>Open Blade Mail. Replace the SMTP settings in your local development environment, restart your app, then trigger a password reset.</p>
      </div>
      <div className="snippet">
        <div>{(Object.keys(examples) as (keyof typeof examples)[]).map(name => <button key={name} aria-pressed={name === stack} onClick={() => { setStack(name); setStatus('Copy'); }}>{name}</button>)}</div>
        <pre>{examples[stack]}</pre>
        <button onClick={copy} aria-live="polite">{status}</button>
      </div>
    </div>
    <div className="steps">
      <article><span className="label">01 — Capture</span><h3>Separate your projects</h3><p>Set the X-Blade-Project header to filter messages from different apps in one local inbox.</p></article>
      <article><span className="label">02 — Preview</span><h3>Check the small screen</h3><p>Compare desktop and mobile layouts side by side. Adjust the width to find where a line breaks.</p></article>
      <article><span className="label">03 — Inspect</span><h3>Follow the sign-in flow</h3><p>Copy a verification code or open a magic link. Inspect raw source, headers and attachments when something looks wrong.</p></article>
    </div>
  </section>;
}
