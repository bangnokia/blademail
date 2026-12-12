const questions = [
  ['How do I upgrade from 1.x?', 'Save important emails before quitting the old app. Its temporary inbox cannot be transferred. Install the new version manually once. If prompted, enter your original license key in Preferences → About.'],
  ['Where are my emails stored?', 'Messages and attachments stay in a local SQLite database until deleted. It is not encrypted. Use test data. Remote images are blocked by default. External previews and link checks can contact other sites. The optional spam check sends the entire email to Postmark.'],
  ['How do updates work?', 'Blade Mail 2 checks GitHub for signed updates and asks before installing them. The installation must be writable. For DEB and RPM installations, use your package manager.'],
  ['Can I use one license on multiple computers?', 'Yes, on all your own computers. Each person needs their own license. Your Gumroad receipt contains your license key and a link to generate an invoice.'],
  ['Can I get a refund?', 'Yes. Email contact@blademail.app within 14 days of purchase.'],
];

export default function Faqs() {
  return <section id="faq" className="wrap section split">
    <div><span className="label">04 / FAQ</span><h2>Questions?</h2><a href="mailto:contact@blademail.app">Contact support ↗</a></div>
    <div>{questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
  </section>;
}
