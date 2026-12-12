import { useEffect, useState } from 'react';
import type { downloads } from '~/release.server';

const formats = {
  macos: 'macOS · Universal DMG', win64: 'Windows · x64 EXE', linux: 'Linux · x64 tar.gz',
  debian: 'Linux · x64 DEB', rpm: 'Linux · x64 RPM',
};
type Platform = keyof typeof formats;

export default function Hero({ release }: { release: ReturnType<typeof downloads> }) {
  const [platform, setPlatform] = useState<Platform>('macos');
  useEffect(() => {
    if (/Win/.test(navigator.platform)) setPlatform('win64');
    if (/Linux/.test(navigator.platform)) setPlatform('linux');
  }, []);
  return <>
    <header className="wrap mast">
      <a href="/" className="brand"><img src="/images/logo.png" width="34" height="34" alt="" />Blade Mail</a>
      <nav><a href="#workflow">How it works</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a></nav>
      <a className="buy" href="https://bangnokia.gumroad.com/l/blade-mail">Get a license ↗</a>
    </header>
    <section className="wrap hero" id="download">
      <a className="label" href={release.page}><i />{release.version ? `Blade Mail ${release.version}` : 'Desktop app'} · Release notes ↗</a>
      <h1>Test your emails.<br /><em>Keep them local.</em></h1>
      <p>Point your app at <code>127.0.0.1:1025</code>. Preview every test email in a desktop inbox instead of sending it to a customer.</p>
      <div className="actions">
        {release.platforms && <select aria-label="Download platform" value={platform} onChange={e => setPlatform(e.target.value as Platform)}>
          {Object.entries(formats).map(([key, title]) => <option value={key} key={key}>{title}</option>)}
        </select>}
        <a className="button" href={release.platforms?.[platform] ?? release.page}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>
          {release.platforms ? 'Download' : 'View downloads'}
        </a>
      </div>
      {release.platforms && <div className="notice">
        {platform === 'macos' ? <>Not notarized by Apple. <a href="https://support.apple.com/102445">Gatekeeper help</a></> : platform === 'win64' ? 'Unsigned Windows installer.' : platform === 'linux' ? 'Verify install.sh and the archive, then run sh install.sh.' : 'Update via your package manager.'}
        {' · '}<a href={release.page}>Checksums & installation</a>
      </div>}
      <figure className="showcase">
        <a href="/images/inbox.webp" aria-label="Open full-size Blade Mail preview"><img src="/images/inbox.webp" alt="Blade Mail inbox with nine local emails and a verification code preview" width="1100" height="680" /></a>
        <figcaption><span>01 / Inbox</span><span>Local SMTP · 127.0.0.1:1025</span></figcaption>
      </figure>
    </section>
  </>;
}
