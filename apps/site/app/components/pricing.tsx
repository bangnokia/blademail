export default function Pricing() {
  return (
    <section className="mx-auto max-w-[1280px] px-4 pt-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[920px] sm:text-center">
        <p className="font-['Geist_Mono',ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,'Liberation_Mono','Courier_New',monospace] text-[0.88rem] uppercase tracking-[0.03em] text-[var(--color-forge)]">
          Pricing
        </p>
        <h2 id="pricing" className="mt-3 text-[2.25rem] font-extrabold leading-[1.11] tracking-[-1.8px] text-[var(--color-white)] sm:text-[3.75rem] sm:leading-[1] sm:tracking-[-3px]">
          One-time payment, complete toolkit
        </h2>
      </div>
      <div className="mx-auto mt-12 max-w-[920px]">
        <div className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-sand-dark-5)] shadow-2xl">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 h-32 w-32 rounded-full bg-[var(--color-forge)] opacity-10 blur-2xl"></div>

          <div className="relative border-b border-[var(--color-border)] p-8 sm:p-12">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-[1.75rem] font-semibold leading-[1.2] text-[var(--color-white)]">Personal License</h2>
                <p className="mt-2 text-[1.125rem] text-[var(--color-sand-dark-11)]">
                  All features included. One-time payment.
                </p>
              </div>
              <div className="text-right">
                <p className="flex items-baseline justify-end gap-2">
                  <span className="text-[3.5rem] font-bold tracking-tight text-[var(--color-white)]">$12</span>
                  <span className="text-[1rem] font-medium text-[var(--color-sand-dark-11)]">one-time</span>
                </p>
              </div>
            </div>

            <a
              href="https://bangnokia.gumroad.com/l/blade-mail"
              className="mt-8 block w-full rounded-xl bg-[var(--color-forge)] px-6 py-4 text-center text-[1rem] font-bold text-white shadow-lg shadow-[rgba(15,118,110,0.24)] transition hover:bg-[var(--color-text)] hover:translate-y-[-1px] sm:w-auto sm:min-w-[240px]"
            >
              Get Blade Mail
            </a>
            <p className="mt-3 text-[0.875rem] text-[var(--color-sand-dark-11)] sm:text-left text-center">
              14-day money-back guarantee. No questions asked.
            </p>
          </div>

          <div className="bg-[var(--color-code-bg)] p-8 sm:p-12">
            <h3 className="font-['Geist_Mono',ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,'Liberation_Mono','Courier_New',monospace] text-[0.88rem] uppercase leading-[1.43] tracking-[0.05em] text-[var(--color-sand-dark-11)]">
              Everything you need
            </h3>
            <ul className="mt-8 grid gap-x-8 gap-y-5 md:grid-cols-2">
              <FeatureItem>Simple email preview</FeatureItem>
              <FeatureItem>Catching all local emails</FeatureItem>
              <FeatureItem>Dead links checker</FeatureItem>
              <FeatureItem>Spam score report</FeatureItem>
              <FeatureItem>Commercial use</FeatureItem>
              <FeatureItem>Active on unlimited computers</FeatureItem>
              <FeatureItem>Priority email support</FeatureItem>
              <FeatureItem>Preview email in the browser</FeatureItem>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[rgba(24,182,155,0.1)]">
        <svg className="h-4 w-4 text-[var(--color-forge)]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      </div>
      <span className="text-[1rem] font-medium text-[var(--color-sand-light-7)]">{children}</span>
    </li>
  );
}
