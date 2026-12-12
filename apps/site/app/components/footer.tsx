export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[rgba(255,255,255,0.05)] bg-[rgba(255,255,255,0.02)]">
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          <div className="flex items-center gap-2">
            <img className="h-8 w-8 rounded-full border border-[rgba(255,255,255,0.1)]" src="/images/logo.png" alt="Blade Mail" />
            <span className="font-semibold text-[var(--color-white)]">Blade Mail</span>
          </div>

          <nav className="flex flex-wrap justify-center gap-x-8 gap-y-2" aria-label="Footer">
            <a href="https://daudau.cc/about" target="_blank" rel="noreferrer" className="text-[0.94rem] font-medium text-[var(--color-sand-dark-11)] transition hover:text-[var(--color-forge)]">
              About
            </a>
            <a href="#" className="text-[0.94rem] font-medium text-[var(--color-sand-dark-11)] transition hover:text-[var(--color-forge)]">
              Blog
            </a>
            <a href="mailto:contact@blademail.app" className="text-[0.94rem] font-medium text-[var(--color-sand-dark-11)] transition hover:text-[var(--color-forge)]">
              Contact
            </a>
          </nav>

          <div className="flex justify-center">
            <a href="https://twitter.com/bangnokia" target="_blank" rel="noreferrer" title="Visit our Twitter" className="text-[var(--color-sand-dark-11)] transition hover:text-[var(--color-forge)]">
              <span className="sr-only">Twitter</span>
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
              </svg>
            </a>
          </div>
        </div>

        <div className="mt-12 border-t border-[rgba(255,255,255,0.05)] pt-8">
          <p className="text-center text-[0.875rem] text-[var(--color-sand-light-10)]">
            &copy; {new Date().getFullYear()} Blade Mail. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
