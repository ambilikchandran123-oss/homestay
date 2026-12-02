import { ChevronDown } from "lucide-react";
import type { SeoFaqItem } from "@/lib/seo-pages";

interface FaqAccordionSectionProps {
  heading: string;
  headingId: string;
  eyebrow?: string;
  faqs: SeoFaqItem[];
  backgroundClassName?: string;
}

export function FaqAccordionSection({
  heading,
  headingId,
  eyebrow = "Frequently Asked Questions",
  faqs,
  backgroundClassName = "bg-white",
}: FaqAccordionSectionProps) {
  if (faqs.length === 0) return null;

  return (
    <section
      aria-labelledby={headingId}
      className={`border-t border-[#153C50]/10 py-14 sm:py-20 ${backgroundClassName}`}
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <span className="h-px w-8 bg-[#C9A24A]" aria-hidden="true" />
            <span className="text-xs font-bold tracking-[0.2em] text-[#8A6A1F] uppercase">
              {eyebrow}
            </span>
          </div>
          <h2
            id={headingId}
            className="font-serif text-3xl font-semibold leading-tight text-[#153C50] sm:text-4xl"
          >
            {heading}
          </h2>
        </div>

        {/* Non-exclusive native <details> keeps all Q&As crawlable and Find-in-page searchable */}
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <details
              key={faq.question}
              open={idx === 0}
              className="seo-faq-item rounded-2xl border border-[#153C50]/12 bg-[#F7F4EC]/75 transition-colors open:bg-white open:shadow-sm"
            >
              <summary className="flex min-h-13 cursor-pointer items-center gap-3 px-4 py-4 text-left text-sm font-semibold text-[#153C50] sm:px-5 sm:text-base">
                <ChevronDown
                  className="seo-faq-chevron h-4 w-4 shrink-0 text-[#8A6A1F]"
                  aria-hidden="true"
                />
                <span>{faq.question}</span>
              </summary>
              <div className="px-4 pb-4 pl-11 text-sm leading-relaxed text-[#123E50]/85 sm:px-5 sm:pb-5 sm:pl-12">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
