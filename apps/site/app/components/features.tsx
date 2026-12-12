export default function Features() {
  return (
    <section className="border-y border-[var(--color-border)] bg-[var(--color-code-bg)] py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mb-16">
          <h2 className="font-mono text-3xl font-bold tracking-tight text-[var(--color-text)]">
            <span className="text-[var(--color-accent)]">&gt;</span> System Capabilities
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-[var(--color-text-dim)]">
            Full control over your email testing infrastructure. No external dependencies.
          </p>
        </div>

        <div className="grid gap-px bg-[var(--color-border)] sm:grid-cols-2 lg:grid-cols-3">
          <FeatureCard
            command="catch_all()"
            title="Unlimited Inbox"
            description="Catches every single email sent from your local apps. No limits, no missing messages."
          />
          <FeatureCard
            command="render_preview()"
            title="Pixel Perfect"
            description="Preview HTML emails exactly as they appear in modern email clients."
          />
          <FeatureCard
            command="spam_check --deep"
            title="Spam Analysis"
            description="Integrated SpamAssassin report. Know if you're blacklisted before you deploy."
          />
          <FeatureCard
            command="link_validator()"
            title="Dead Link Checker"
            description="Automatically validates every link in your emails. Never send a 404 again."
          />
          <FeatureCard
            command="offline_mode = true"
            title="100% Offline"
            description="Works without internet. Your data never leaves your machine."
          />
          <FeatureCard
            command="dark_mode --force"
            title="Dark Mode"
            description="Because you're a developer and light mode hurts."
          />
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ command, title, description }: { command: string, title: string, description: string }) {
  return (
    <div className="group relative bg-[var(--color-bg)] p-8 transition hover:bg-[var(--color-code-bg)]">
      <div className="font-mono text-xs text-[var(--color-accent)] mb-4">{command}</div>
      <h3 className="text-xl font-bold text-[var(--color-text)] mb-3">{title}</h3>
      <p className="text-[var(--color-text-dim)] leading-relaxed">{description}</p>
    </div>
  );
}
