import { useState } from "react";

import type { downloads } from '~/release.server';
type Release = ReturnType<typeof downloads>;

export enum PlatformType {
  Macos = "macos",
  Windows = "win64",
  Linux = "linux",
  Debian = "debian",
  Rpm = "rpm",
}

export default function Hero({ release }: { release: Release }) {
  const [platform, setPlatform] = useState<PlatformType>(PlatformType.Macos);
  const downloadUrl = release.platforms?.[platform] ?? release.page;

  return (
    <section className="pt-24 pb-12 sm:pt-32 sm:pb-16 lg:pb-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:gap-16">
          <div className="flex-1 space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 border border-[var(--color-border)] bg-[var(--color-code-bg)] px-3 py-0.5 text-sm font-mono text-[var(--color-accent)]">
                <span className="animate-pulse">●</span>
                <span>{release.version ? `LATEST RELEASE v${release.version}` : 'DESKTOP APP'}</span>
              </div>
              <h1 className="font-mono text-4xl font-bold tracking-tight text-[var(--color-text)] sm:text-6xl lg:text-7xl">
                Stop renting<br />
                your dev tools.
              </h1>
              <p className="max-w-xl text-lg leading-relaxed text-[var(--color-text-dim)] sm:text-xl">
                Blade Mail is the local-first email testing app that runs on <span className="text-[var(--color-text)] underline decoration-[var(--color-accent)] underline-offset-4">your machine</span>. Local inbox. No monthly fees.
              </p>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {release.platforms && <div className="relative min-w-[160px]">
                <select
                  className="w-full appearance-none rounded-none border border-[var(--color-border)] bg-[var(--color-code-bg)] px-4 py-3 font-mono text-sm text-[var(--color-text)] outline-none transition focus:border-[var(--color-accent)]"
                  id="platform" aria-label="Download platform"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as PlatformType)}
                >
                  <option value={PlatformType.Macos}>macOS Universal</option>
                  <option value={PlatformType.Windows}>Windows x64</option>
                  <option value={PlatformType.Linux}>Linux x64 · tar.gz</option>
                  <option value={PlatformType.Debian}>Linux x64 · DEB</option>
                  <option value={PlatformType.Rpm}>Linux x64 · RPM</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-[var(--color-text-dim)]">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>}

              <a
                href={downloadUrl}
                className="group flex items-center justify-center gap-2 rounded-none bg-[var(--color-accent)] px-6 py-3 font-mono text-sm font-bold text-white transition hover:bg-[var(--color-text)]"
              >
                <span>{release.platforms ? `./download --${platform}` : 'View downloads'}</span>
                <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>
            </div>

            {release.platforms && <div className="max-w-xl space-y-2 text-sm text-[var(--color-text-dim)]">
              <p>Upgrading from 1.x? Save important messages, quit Blade Mail and install 2.x manually once. Your existing license is valid. If prompted, enter it in Preferences → About.</p>
              {platform === PlatformType.Macos && <p>This universal DMG is ad-hoc signed, not notarized by Apple. Verify the checksum before opening. See <a className="underline" href="https://support.apple.com/102445">Apple’s guidance</a> if macOS blocks it.</p>}
              {platform === PlatformType.Windows && <p>The Windows installer is not publisher-signed. Verify the checksum before running it.</p>}
              {platform === PlatformType.Linux && <p>Download install.sh from the release page alongside the archive, verify both and run <code>sh install.sh</code> for a per-user install.</p>}
              {(platform === PlatformType.Debian || platform === PlatformType.Rpm) && <p>Update system packages through your package manager.</p>}
              <a className="inline-block underline" href={release.page}>Installation notes and SHA256SUMS</a>
            </div>}

            <div className="flex items-center gap-6 text-sm text-[var(--color-text-dim)] font-mono">
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4 text-[var(--color-accent)]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                One-time payment
              </span>
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4 text-[var(--color-accent)]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Own it forever
              </span>
            </div>
          </div>

          <div className="w-full flex-1 lg:max-w-[600px]">
            <div className="terminal-card overflow-hidden shadow-2xl">
              <div className="terminal-header bg-[var(--color-code-bg)]">
                <div className="flex gap-2">
                  <div className="dot bg-[#ff5f56]"></div>
                  <div className="dot bg-[#ffbd2e]"></div>
                  <div className="dot bg-[#27c93f]"></div>
                </div>
                <div className="ml-4 font-mono text-xs text-[var(--color-text-dim)]">user@machine: ~/blade-mail</div>
              </div>
              <div className="relative">
                <img
                  src="/images/blade-mail-screenshot.png"
                  alt="Blade Mail Screenshot"
                  className="w-full opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-code-bg)] via-transparent to-transparent opacity-20"></div>
              </div>
              <div className="border-t border-[var(--color-border)] bg-[var(--color-code-bg)] p-4 font-mono text-xs sm:text-sm">
                <div className="flex gap-2">
                  <span className="text-[var(--color-accent)]">➜</span>
                  <span className="text-[var(--color-text)]">blade-mail --status</span>
                </div>
                <div className="mt-2 space-y-1 text-[var(--color-text-dim)]">
                  <p>✔ SMTP Server running on :1025</p>
                  <p>✔ IMAP Server running on :1143</p>
                  <p>✔ Web Interface running on :8025</p>
                  <p className="text-[var(--color-text)]">Ready to catch emails...</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
