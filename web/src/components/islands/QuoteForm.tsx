/**
 * Contact / quote form island.
 *
 * A fork of design-system/components/forms/QuoteForm.jsx (same markup, same CSS,
 * same validation) with the parts the mirror can't do, because it calls onSubmit
 * synchronously and shows "Message sent" no matter what happens:
 *   - a real async POST, with a sending state;
 *   - an error panel that KEEPS what the visitor typed and offers the phone numbers;
 *   - server-side field errors shown on the fields;
 *   - a honeypot + fill-time field for the endpoint's spam checks (cms/mu-plugins/ac-core/leads.php).
 *
 * If QuoteForm.jsx changes in Claude Design, port the visual change here by hand.
 */
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';

const CSS = `
.ac-qf{position:relative;background:var(--color-surface);border:1px solid var(--color-border-strong);box-shadow:var(--shadow-lg);padding:clamp(1.5rem,4vw,var(--space-3xl));}
.ac-qf::before{content:"";position:absolute;top:0;left:0;width:10px;height:10px;background:var(--color-accent);}
.ac-qf__eyebrow{font-size:var(--text-xs);letter-spacing:var(--tracking-wide);text-transform:uppercase;font-weight:600;color:var(--color-text-muted);margin:0 0 var(--space-sm);}
.ac-qf__h{font-size:var(--text-2xl);margin:0 0 var(--space-md);}
.ac-qf__intro{color:var(--color-text-soft);margin:0 0 var(--space-xl);}
.ac-qf__fields{display:grid;gap:var(--space-lg);grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr));}
.ac-qf__fields .ac-qf__wide{grid-column:1/-1;}
.ac-qf__f{display:flex;flex-direction:column;gap:var(--space-2xs);}
.ac-qf__f label{font-size:var(--text-sm);font-weight:600;}
.ac-qf__f input,.ac-qf__f textarea{font:inherit;width:100%;padding:.85em 1em;border:1px solid var(--color-border-strong);border-radius:var(--radius-input);background:var(--color-surface);color:var(--color-text);box-shadow:var(--shadow-sm);}
.ac-qf__f textarea{min-height:9rem;resize:vertical;}
.ac-qf__f input::placeholder,.ac-qf__f textarea::placeholder{color:var(--color-text-muted);}
.ac-qf__f input:focus-visible,.ac-qf__f textarea:focus-visible{outline:2px solid var(--focus-color);outline-offset:1px;}
.ac-qf__f [aria-invalid="true"]{border-color:var(--color-error);border-width:2px;}
.ac-qf__note{font-size:var(--text-xs);color:var(--color-text-muted);}
.ac-qf__err{font-size:var(--text-xs);color:var(--color-error);font-weight:600;}
.ac-qf__foot{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-md) var(--space-lg);margin-top:var(--space-xl);padding-top:var(--space-lg);border-top:1px solid var(--color-border);}
.ac-qf__submit{font:inherit;font-weight:600;cursor:pointer;background:var(--cta-bg);color:var(--cta-text);border:1px solid var(--color-border-strong);border-radius:var(--radius-none);box-shadow:var(--shadow-sm);padding:.95em 1.9em;min-height:44px;transition:background var(--dur) var(--ease-standard),color var(--dur) var(--ease-standard),box-shadow var(--dur) var(--ease-standard);}
.ac-qf__submit:hover{background:var(--cta-bg-hover);color:var(--cta-text-hover);box-shadow:var(--shadow-md);}
.ac-qf__summary{font-size:var(--text-sm);color:var(--color-error);font-weight:600;}
.ac-qf__ok{position:relative;background:var(--color-surface);border:1px solid var(--color-border-strong);box-shadow:var(--shadow-lg);padding:clamp(1.5rem,4vw,var(--space-3xl));display:flex;flex-direction:column;align-items:flex-start;gap:var(--space-md);}
.ac-qf__ok::before{content:"";position:absolute;top:0;left:0;width:10px;height:10px;background:var(--color-accent);}
.ac-qf__tick{width:2.5rem;height:2.5rem;border:1px solid var(--color-border-strong);background:var(--color-accent);color:var(--neutral-900);display:grid;place-items:center;font-size:1.25rem;box-shadow:var(--shadow-sm);}
.ac-qf__ok h3{font-family:var(--font-display);font-weight:var(--weight-display);font-size:var(--text-2xl);margin:0;}
.ac-qf__ok p{margin:0;color:var(--color-text-soft);}
.ac-qf__again{font:inherit;font-size:var(--text-sm);font-weight:600;cursor:pointer;background:none;border:0;border-bottom:1px solid currentColor;color:var(--link);padding:0;}
.ac-qf__again:hover{color:var(--link-hover);}

.ac-qf__hp{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden;}
.ac-qf__fail{margin:var(--space-lg) 0 0;padding:var(--space-md) var(--space-lg);border:1px solid var(--color-error);border-left-width:6px;color:var(--color-text);font-size:var(--text-sm);}
.ac-qf__fail a{color:var(--link);font-weight:600;}
.ac-qf__submit[disabled]{cursor:progress;opacity:.7;}
`;

type Key = 'name' | 'email' | 'phone' | 'message';
type Values = Record<Key, string>;
type Errors = Partial<Record<Key, string>>;

const EMPTY: Values = { name: '', email: '', phone: '', message: '' };

function validate(values: Values): Errors {
  const e: Errors = {};
  if (!values.name.trim()) e.name = 'Tell us who we’re quoting.';
  if (!values.email.trim()) e.email = 'We need an email to send the quote.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) e.email = 'Enter a valid email address.';
  if (values.phone.trim() && values.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a 10-digit phone number.';
  if (!values.message.trim()) e.message = 'Tell us how we can help.';
  return e;
}

export interface QuoteFormProps {
  endpoint: string;
  /** Region slug of the page the form is on, if any. `?region=` in the URL overrides it. */
  region?: string;
  /** Shown if sending fails: the visitor can always just call. */
  phones?: { name: string; phone: string; tel: string }[];
  eyebrow?: string;
  heading?: string;
  intro?: string;
  submitLabel?: string;
  successHeading?: string;
  successText?: string;
}

export function QuoteForm({
  endpoint,
  region,
  phones = [],
  eyebrow = 'Get in touch',
  heading = 'Tell us what you need',
  intro = 'We respond within 24 hours.',
  submitLabel = 'Send message',
  successHeading = 'Message sent',
  successText = 'We’ll be in touch within 24 hours. Need us sooner? Call us.',
}: QuoteFormProps) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const openedAt = useRef(Date.now());

  const set = (k: Key) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...values, [k]: e.target.value };
    setValues(next);
    if (touched[k]) setErrors(validate(next));
  };
  const blur = (k: Key) => () => {
    setTouched({ ...touched, [k]: true });
    setErrors(validate(values));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    const found = validate(values);
    setErrors(found);
    setTouched({ name: true, email: true, phone: true, message: true });
    if (Object.keys(found).length) return;

    setSending(true);
    setFailure(null);
    try {
      const fromUrl = new URLSearchParams(location.search).get('region') ?? '';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          region: fromUrl || region || '',
          page: location.href,
          t: Date.now() - openedAt.current,
          website: honeypot.current?.value ?? '',
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: Record<string, string> };
      if (res.ok && json.ok) {
        setSent(true);
      } else if (json.errors) {
        const { form, ...fields } = json.errors;
        setErrors(fields as Errors);
        setFailure(form ?? null);
      } else {
        setFailure('We couldn’t send that just now.');
      }
    } catch {
      setFailure('We couldn’t send that just now.');
    } finally {
      setSending(false);
    }
  }

  const field = (k: Key, label: string, type: string, placeholder: string, required: boolean, autoComplete: string) => {
    const common = {
      id: `qf-${k}`,
      name: k,
      placeholder,
      value: values[k],
      onChange: set(k),
      onBlur: blur(k),
      autoComplete,
      'aria-invalid': !!errors[k],
      'aria-describedby': errors[k] ? `qf-${k}-err` : undefined,
    };
    return (
      <div className={`ac-qf__f${k === 'message' ? ' ac-qf__wide' : ''}`}>
        <label htmlFor={`qf-${k}`}>
          {label}
          {required && ' *'}
        </label>
        {k === 'message' ? <textarea {...common} /> : <input type={type} {...common} />}
        {errors[k] && (
          <span className="ac-qf__err" id={`qf-${k}-err`}>
            {errors[k]}
          </span>
        )}
      </div>
    );
  };

  if (sent) {
    return (
      <>
        <style>{CSS}</style>
        <div className="ac-qf__ok" role="status">
          <span className="ac-qf__tick" aria-hidden="true">
            ✓
          </span>
          <h3>{successHeading}</h3>
          <p>{successText}</p>
          {phones.length > 0 && (
            <p>
              {phones.map((p, i) => (
                <span key={p.tel}>
                  {i > 0 && ' · '}
                  <a href={`tel:${p.tel}`}>{p.name} {p.phone}</a>
                </span>
              ))}
            </p>
          )}
          <button
            className="ac-qf__again"
            type="button"
            onClick={() => {
              setValues(EMPTY);
              setErrors({});
              setTouched({});
              setSent(false);
              openedAt.current = Date.now();
            }}
          >
            Send another message
          </button>
        </div>
      </>
    );
  }

  const count = Object.keys(errors).length;
  return (
    <>
      <style>{CSS}</style>
      <form className="ac-qf" onSubmit={submit} noValidate>
        {eyebrow && <p className="ac-qf__eyebrow">{eyebrow}</p>}
        {heading && <h2 className="ac-qf__h">{heading}</h2>}
        {intro && <p className="ac-qf__intro">{intro}</p>}
        <div className="ac-qf__fields">
          {field('name', 'Your name', 'text', 'Jane Doe', true, 'name')}
          {field('email', 'Email', 'email', 'jane@example.com', true, 'email')}
          {field('phone', 'Phone', 'tel', '(905) 555-0134', false, 'tel')}
          {field('message', 'How can we help?', 'text', 'Double wall oven and cooktop, Whitby — gas line already run.', true, 'off')}
        </div>
        {/* Honeypot: invisible to people, tempting to bots. Anything in it = discarded server-side. */}
        <div className="ac-qf__hp" aria-hidden="true">
          <label>
            Leave this empty
            <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>
        {failure !== null && (
          <div className="ac-qf__fail" role="alert">
            {failure || 'We couldn’t send that just now.'} Your message is still here. Try again, or call us
            {phones.length > 0 && (
              <>
                :{' '}
                {phones.map((p, i) => (
                  <span key={p.tel}>
                    {i > 0 && ' · '}
                    <a href={`tel:${p.tel}`}>{p.name} {p.phone}</a>
                  </span>
                ))}
              </>
            )}
            .
          </div>
        )}
        <div className="ac-qf__foot">
          <button className="ac-qf__submit" type="submit" disabled={sending}>
            {sending ? 'Sending…' : submitLabel}
          </button>
          {count > 0 && Object.keys(touched).length > 0 ? (
            <span className="ac-qf__summary">
              {count} field{count > 1 ? 's need' : ' needs'} attention.
            </span>
          ) : (
            <span className="ac-qf__note">We respond within 24 hours.</span>
          )}
        </div>
      </form>
    </>
  );
}
