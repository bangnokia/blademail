type Faq = {
  question: string,
  answer: string,
}
const faqs: Faq[] = [
  {
    question: "Do I need to renew every year?",
    answer: "No. Blade Mail is a one-time purchase and you keep your license forever.",
  },
  {
    question: "Can I get a refund after purchase?",
    answer: "Yes, you can get a refund within 14 days after purchase. Please contact us at contact@blademail.app",
  },
  {
    question: "Can I use Blade Mail on many machines?",
    answer: "Yes, you can use Blade Mail on unlimited machines. But not allowed to share the license with others.",
  },
  {
    question: "Where can I download my invoices?",
    answer: "You can generate invoice in the email sent after successfully purchase, which included license key."
  }
]

export default function Faqs() {
  return (
    <section className="mx-auto max-w-[1280px] px-4 pb-24 pt-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[920px] sm:text-center">
        <p className="font-['Geist_Mono',ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,'Liberation_Mono','Courier_New',monospace] text-[0.88rem] uppercase tracking-[0.03em] text-[var(--color-forge)]">
          FAQs
        </p>
        <h2 id="faqs" className="mt-3 text-[2.25rem] font-extrabold leading-[1.11] tracking-[-1.8px] text-[var(--color-white)] sm:text-[3.75rem] sm:leading-[1] sm:tracking-[-3px]">
          Frequently asked questions
        </h2>
      </div>
      <div className="mx-auto mt-12 max-w-[920px]">
        <dl className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          {faqs.map((faq, index) => (
            <div key={index} className="rounded-[8px] border border-[rgba(255,251,237,0.24)] bg-[var(--color-sand-dark-5)] p-6 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
              <dt className="text-[1.25rem] font-medium leading-[1.4] text-[var(--color-white)]">{faq.question}</dt>
              <dd className="mt-3 text-[1rem] leading-[1.5] text-[var(--color-sand-dark-11)]">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
