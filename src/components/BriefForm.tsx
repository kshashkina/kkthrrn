import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { burst, HELLO } from '../scripts/burst';

const TYPES = ['Landing page', 'Website', 'Web app', 'Redesign', 'Not sure yet'];
const FEATS = ['Online ordering', 'Bookings', 'Online shop', 'Payments', 'Several languages', 'Animations', 'Blog', 'Editable menu or prices'];
const BUDGETS = ['Under $1,000', '$1,000–3,000', '$3,000+', 'Not sure yet'];
const EMAIL = 'kate.shashkina.ks@gmail.com';
// Set PUBLIC_FORMSPREE_ID to receive briefs without opening the visitor's mail app.
const FORMSPREE = import.meta.env.PUBLIC_FORMSPREE_ID as string | undefined;

type Status = 'idle' | 'sending' | 'sent' | 'mail' | 'error';

/** An inline input that grows with its text, so the sentence reads naturally. */
export function Fill({ name, label, placeholder, value, onChange, type = 'text', autoComplete, invalid }: {
  name: string; label: string; placeholder: string; value: string; onChange: (v: string) => void;
  type?: string; autoComplete?: string; invalid?: boolean;
}) {
  return (
    <span className={`fill ${value ? 'has-value' : ''} ${invalid ? 'is-invalid' : ''}`} data-v={value || placeholder}>
      <input name={name} type={type} aria-label={label} placeholder={placeholder} value={value} autoComplete={autoComplete}
        aria-invalid={invalid || undefined} onChange={(e) => onChange(e.target.value)} size={1} />
    </span>
  );
}

export function Row({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <div className="brief-row">
      <p className="brief-n"><span>({n})</span> {title}</p>
      <div className="brief-field">{children}</div>
    </div>
  );
}

export function Chips({ legend, options, value, onToggle, multi }: {
  legend: string; options: string[]; value: string[]; onToggle: (v: string) => void; multi?: boolean;
}) {
  return (
    <fieldset className="chips-set">
      <legend className="sr-only">{legend}</legend>
      <div className="chip-row">
        {options.map((o) => (
          <button key={o} type="button" className={`chip ${multi ? 'chip-multi' : ''}`} aria-pressed={value.includes(o)} onClick={() => onToggle(o)}>
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** The screen that replaces a form once it's sent. */
export function Done({ title, name, text, steps, sticker = 'Received' }: {
  title: string; name: string; text: ReactNode; steps: string[]; sticker?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    const r = el.getBoundingClientRect();
    const move = r.top < 80 || r.top > innerHeight * 0.6;
    if (move) el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    // Words fly out of the title once it has settled on screen.
    const t = setTimeout(() => burst(el.querySelector('.brief-done-title'), HELLO, { count: 18 }), move ? 650 : 150);
    return () => clearTimeout(t);
  }, []);
  const first = name.trim().split(/\s+/)[0];
  const words = `${title}, ${first}`.split(' ');
  return (
    <div className="brief brief-done" role="status" tabIndex={-1} ref={ref}>
      <p className="done-sticker"><span>✦</span> {sticker}</p>
      <p className="brief-done-title" aria-label={`${title}, ${first}.`}>
        {words.map((w, i) => <span key={i} className="done-w" style={{ animationDelay: `${120 + i * 90}ms` }}>{w}{i < words.length - 1 ? '\u00a0' : ''}</span>)}
        <span className="done-w accent" style={{ animationDelay: `${120 + words.length * 90}ms` }}>.</span>
      </p>
      <p className="done-text">{text}</p>
      <ol className="done-steps">
        {steps.map((s, i) => <li key={i} style={{ animationDelay: `${500 + i * 120}ms` }}><span>({String(i + 1).padStart(2, '0')})</span> {s}</li>)}
      </ol>
      <a className="link-strong" href="/">Back to the site ↗</a>
    </div>
  );
}

export default function BriefForm() {
  const [name, setName] = useState('');
  const [project, setProject] = useState('');
  const [email, setEmail] = useState('');
  const [types, setTypes] = useState<string[]>([]);
  const [feats, setFeats] = useState<string[]>([]);
  const [budget, setBudget] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<'' | 'name' | 'email'>('');

  const toggle = (list: string[], set: (v: string[]) => void) => (v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const message = String(new FormData(e.currentTarget).get('message') ?? '').trim();
    const bad = !name.trim() ? 'name' : !/^\S+@\S+\.\S+$/.test(email.trim()) ? 'email' : '';
    setError(bad);
    if (bad) {
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${bad}"]`)?.focus();
      return;
    }
    const body = [
      `Hi Kateryna! My name is ${name} and I'm working on ${project || '—'}. You can reach me at ${email}.`,
      '',
      `I need: ${types.join(', ') || '—'}`,
      `It should have: ${feats.join(', ') || '—'}`,
      `Budget: ${budget || '—'}`,
      '',
      message,
    ].join('\n');

    if (FORMSPREE) {
      setStatus('sending');
      try {
        const res = await fetch(`https://formspree.io/f/${FORMSPREE}`, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, project: project || '—', needs: types.join(', ') || '—', features: feats.join(', ') || '—', budget: budget || '—', message: message || '—', _replyto: email, _subject: `New brief from ${name}${project ? ` — ${project}` : ''}` }),
        });
        setStatus(res.ok ? 'sent' : 'error');
      } catch {
        setStatus('error');
      }
      return;
    }
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Project brief — ${project || name}`)}&body=${encodeURIComponent(body)}`;
    setStatus('mail');
  }

  if (status === 'sent') {
    return <Done title="Thank you" name={name} text="Your brief is with me. Here's what happens next:"
      steps={['I read it today.', 'Within a day you get first ideas and a fixed price by email.', 'If it feels right, we start — no calls needed.']} />;
  }

  return (
    <form className="brief" onSubmit={submit} noValidate>
      <Row n="01" title="Hello">
        <p className="madlib">
          Hi Kateryna! My name is <Fill name="name" label="Your name" placeholder="your name" value={name} onChange={setName} autoComplete="name" invalid={error === 'name'} />{' '}
          and I'm working on <Fill name="project" label="Business or project" placeholder="my business or project" value={project} onChange={setProject} />.
          You can reach me at <Fill name="email" type="email" label="Your email" placeholder="your@email.com" value={email} onChange={setEmail} autoComplete="email" invalid={error === 'email'} />.
        </p>
      </Row>
      <Row n="02" title="I need a…">
        <Chips legend="I need a" options={TYPES} value={types} onToggle={toggle(types, setTypes)} />
      </Row>
      <Row n="03" title="It should have…">
        <Chips legend="It should have" options={FEATS} value={feats} onToggle={toggle(feats, setFeats)} multi />
      </Row>
      <Row n="04" title="Budget">
        <Chips legend="Budget" options={BUDGETS} value={budget ? [budget] : []} onToggle={(v) => setBudget(budget === v ? '' : v)} />
      </Row>
      <Row n="05" title="In your own words">
        <label className="open-q">
          <span className="sr-only">Tell me in your own words</span>
          <textarea name="message" rows={4} placeholder="Your idea, sites you like, a deadline — anything that helps." />
        </label>
      </Row>
      <div className="brief-send">
        <button type="submit" className="btn btn-accent btn-xl" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send brief'} <span aria-hidden="true">↗</span>
        </button>
        <p aria-live="polite">
          {error === 'name' ? <span className="err">Please add your name in the first line.</span>
            : error === 'email' ? <span className="err">Please add an email so I can reply.</span>
            : status === 'mail' ? <>Your email app should open with the brief filled in. If it didn't, write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</>
            : status === 'error' ? <>Something went wrong. Please write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</>
            : 'I reply by email within a day with ideas and a price. No calls needed.'}
        </p>
      </div>
    </form>
  );
}
