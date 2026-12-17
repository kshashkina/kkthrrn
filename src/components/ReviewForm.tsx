import { useRef, useState, type FormEvent } from 'react';
import { Fill, Row, Chips, Done } from './BriefForm';
import { burst, THANKS } from '../scripts/burst';

const EMAIL = 'kate.shashkina.ks@gmail.com';
const FORMSPREE = import.meta.env.PUBLIC_FORMSPREE_ID as string | undefined;
const SHOW_AS = ['Full name and business', 'First name and business', 'Business name only'];
const RATING_WORDS = ['', 'Not great', 'Okay', 'Good', 'Very good', 'Loved it'];

type Status = 'idle' | 'sending' | 'sent' | 'mail' | 'error';

/** Five big stars. Keyboard: Tab to a star, Enter/Space to pick. */
function Stars({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <fieldset className="chips-set">
      <legend className="sr-only">Your rating</legend>
      <div className="stars" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" className={`star ${n <= shown ? 'is-on' : ''}`} aria-pressed={n === value}
            aria-label={`${n} out of 5`} onMouseEnter={() => setHover(n)} onFocus={() => setHover(n)} onBlur={() => setHover(0)} onClick={() => onChange(n)}>
            ★
          </button>
        ))}
        <span className="stars-word" aria-live="polite">{RATING_WORDS[shown]}</span>
      </div>
    </fieldset>
  );
}

export default function ReviewForm() {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [business, setBusiness] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(5);
  const [showAs, setShowAs] = useState(SHOW_AS[0]);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<'' | 'name' | 'business' | 'after' | 'working' | 'consent'>('');
  const boxRef = useRef<HTMLSpanElement>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? '').trim();
    const before = get('before'), after = get('after'), working = get('working'), site = get('site');
    const bad = !name.trim() ? 'name' : !business.trim() ? 'business' : !after ? 'after' : !working ? 'working' : !consent ? 'consent' : '';
    setError(bad);
    if (bad) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${bad}"]`)?.focus();
      return;
    }
    const fields = {
      name, role: role || '—', business, city: city || '—', website: site || '—', email: email || '—',
      rating: `${rating} / 5`, before: before || '—', after, working_together: working,
      show_as: showAs, consent: 'Yes — may be published on kkthrrn.space',
    };
    if (FORMSPREE) {
      setStatus('sending');
      try {
        const res = await fetch(`https://formspree.io/f/${FORMSPREE}`, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...fields, ...(email ? { _replyto: email } : {}), _subject: `New review from ${name} — ${business}` }),
        });
        setStatus(res.ok ? 'sent' : 'error');
      } catch {
        setStatus('error');
      }
      return;
    }
    const body = Object.entries(fields).map(([k, v]) => `${k.replace('_', ' ')}: ${v}`).join('\n\n');
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Review — ${business}`)}&body=${encodeURIComponent(body)}`;
    setStatus('mail');
  }

  if (status === 'sent') {
    return <Done title="Thank you" name={name} sticker="Review received" text="It really means a lot. Here's what happens next:"
      steps={['I read it and pick a short quote.', 'I send it to you to check — nothing goes live without your OK.', 'It appears on kkthrrn.space, and I send you the link.']} />;
  }

  return (
    <form className="brief" onSubmit={submit} noValidate>
      <Row n="01" title="Who you are">
        <p className="madlib">
          I'm <Fill name="name" label="Your name" placeholder="your name" value={name} onChange={setName} autoComplete="name" invalid={error === 'name'} />,{' '}
          <Fill name="role" label="Your role" placeholder="your role" value={role} onChange={setRole} autoComplete="organization-title" /> at{' '}
          <Fill name="business" label="Business name" placeholder="business name" value={business} onChange={setBusiness} autoComplete="organization" invalid={error === 'business'} />{' '}
          in <Fill name="city" label="City" placeholder="city" value={city} onChange={setCity} autoComplete="address-level2" />.
          You can reach me at <Fill name="email" type="email" label="Your email (not published)" placeholder="your@email.com" value={email} onChange={setEmail} autoComplete="email" />.
        </p>
      </Row>
      <Row n="02" title="Your rating">
        <Stars value={rating} onChange={setRating} />
      </Row>
      <Row n="03" title="Before">
        <label className="open-q">
          <span className="review-q">What was it like before the new site?</span>
          <textarea name="before" rows={3} placeholder="How did people find you or order? What took too much time?" />
        </label>
      </Row>
      <Row n="04" title="The result">
        <label className="open-q">
          <span className="review-q">How do you feel about your new site? <span className="accent">*</span></span>
          <textarea name="after" rows={4} aria-invalid={error === 'after' || undefined} placeholder="What do you like most? What will it make easier for you and your customers?" />
        </label>
      </Row>
      <Row n="05" title="Working together">
        <label className="open-q">
          <span className="review-q">What was it like to work with me? <span className="accent">*</span></span>
          <textarea name="working" rows={3} aria-invalid={error === 'working' || undefined} placeholder="Communication, speed, anything you'd tell a friend." />
        </label>
        <label className="review-site">
          <span className="review-q">Your website</span>
          <input name="site" type="url" inputMode="url" placeholder="https://" autoComplete="url" />
        </label>
      </Row>
      <Row n="06" title="On the site">
        <Chips legend="Show my review as" options={SHOW_AS} value={[showAs]} onToggle={setShowAs} />
        <label className={`consent ${error === 'consent' ? 'is-invalid' : ''}`}>
          <input type="checkbox" name="consent" className="sr-only" checked={consent}
            onChange={(e) => { setConsent(e.target.checked); if (e.target.checked) burst(boxRef.current, THANKS, { count: 12, spread: 0.85, duration: 2600, stagger: 70 }); }} />
          <span className="tick" ref={boxRef} aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
          <span>You can publish this review on kkthrrn.space. I may lightly shorten it — you'll see it before it goes live.</span>
        </label>
      </Row>
      <div className="brief-send">
        <button type="submit" className="btn btn-accent btn-xl" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send review'} <span aria-hidden="true">↗</span>
        </button>
        <p aria-live="polite">
          {error === 'name' ? <span className="err">Please add your name in the first line.</span>
            : error === 'business' ? <span className="err">Please add your business name in the first line.</span>
            : error === 'after' ? <span className="err">Please tell me how you feel about the site — that's the heart of the review.</span>
            : error === 'working' ? <span className="err">Please add a few words about working together.</span>
            : error === 'consent' ? <span className="err">Please tick the box so I can publish it.</span>
            : status === 'mail' ? <>Your email app should open with the review filled in. If it didn't, write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</>
            : status === 'error' ? <>Something went wrong. Please write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</>
            : 'Takes about three minutes. Your email is only for me and never shown.'}
        </p>
      </div>
    </form>
  );
}
