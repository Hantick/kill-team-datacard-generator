import { Anchor } from '@mantine/core';
import { FAQ, GUIDE, SUPPORT_PHRASE, SUPPORT_URL } from './copy';

/** FAQ stays in the page, closed until someone opens it under the header. */
export function FaqSection() {
  return (
    <details className="seo-faq-toggle">
      <summary className="seo-guide-title">{GUIDE.faqTitle}</summary>
      <dl className="seo-faq">
        {FAQ.map(({ question, answer }) => (
          <div key={question}>
            <dt>{question}</dt>
            <dd><FaqAnswer answer={answer} /></dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function FaqAnswer({ answer }: { answer: string }) {
  if (!answer.includes(SUPPORT_PHRASE)) return answer;
  const [before, after] = answer.split(SUPPORT_PHRASE);
  return (
    <>
      {before}
      <Anchor href={SUPPORT_URL} target="_blank" rel="noreferrer">{SUPPORT_PHRASE}</Anchor>
      {after}
    </>
  );
}
