import React, {useEffect, useRef, useState} from 'react';
import {formEndpoint, submitInquiry} from './contact-form';
import './contact.css';

const TYPES = ['General inquiry', 'Commission', 'Order question', 'Collaboration'];
const formId = import.meta.env.VITE_CONTACT_FORM_ID || '';
const formReady = Boolean(formEndpoint(formId));

function requestedType() {
  return new URLSearchParams(window.location.hash.split('?')[1] || '').get('type') === 'commission'
    ? 'Commission' : 'General inquiry';
}
export default function Contact() {
  const [type, setType] = useState(requestedType);
  const [status, setStatus] = useState({kind: 'idle'});
  const busy = useRef(false);
  const form = useRef(null);
  const statusMessage = useRef(null);
  useEffect(() => {
    const update = () => {
      if (window.location.hash.startsWith('#/contact')) setType(requestedType());
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  useEffect(() => {
    if (status.kind === 'success' || status.kind === 'error') statusMessage.current?.focus();
  }, [status.kind]);
  async function send(event) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setStatus({kind: 'sending'});
    const result = await submitInquiry(formId, values);
    busy.current = false;
    if (result.ok) {
      form.current?.reset();
      setType(requestedType());
      setStatus({kind: 'success'});
    } else {
      const text = {
        not_configured: 'The contact form is not connected yet.',
        invalid: 'Please complete your name, email and message.',
        rate_limit: 'The form has reached its submission limit. Please try again later.',
        connection: 'A connection problem prevented your message from being sent. Please try again.',
        rejected: 'The message could not be sent. Please check your details and try again.'
      }[result.code];
      setStatus({kind: 'error', text});
    }
  }
  return <main className="page contact-page" aria-labelledby="contact-title">
    <div className="contact-layout">
      <div className="contact-intro">
        <h1 id="contact-title">Contact</h1>
        <p className="contact-lead">Questions, commissions, collaborations. Let’s talk.</p>
        <figure className="contact-art">
          <img src="/assets/banjo resp.jpg" alt="Banjo in a respirator" loading="eager"/>
          <figcaption><span><h3>Banjo</h3></span>
          <p>Director of Customer Relations</p>
          <p>All inquiries are subject to a sniff inspection.</p></figcaption>
        </figure>
        
      </div>
      <div className="contact-panel">
        <h2>Get in touch.</h2>
        <form ref={form} onSubmit={send} className="contact-form">
          <fieldset disabled={status.kind === 'sending'}>
            <legend className="contact-sr-only">Your inquiry</legend>
            <div className="contact-fields">
              <label htmlFor="contact-name"><span className="contact-label">Name <b aria-hidden="true">*</b></span>
                <input id="contact-name" name="name" autoComplete="name" required maxLength={120} placeholder="Your name"/>
              </label>
              <label htmlFor="contact-email"><span className="contact-label">Email <b aria-hidden="true">*</b></span>
                <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"/>
              </label>
            </div>
            <label htmlFor="contact-type">What are you getting in touch about?
              <select id="contact-type" name="inquiry" value={type} onChange={e=>setType(e.target.value)}>
                {TYPES.map(t=><option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            {type === 'Commission' && <div className="contact-commission">
              <div className="contact-fields">
                <label htmlFor="contact-medium">Medium
                  <select id="contact-medium" name="medium" defaultValue="Let’s figure it out">
                    {['Let’s figure it out', 'Glass engraving', 'Ceramic engraving', 'Woodburning', 'Bone pyrography', 'Other'].map(t=><option key={t}>{t}</option>)}
                  </select>
                </label>
                <label htmlFor="contact-budget">Approximate budget
                  <input id="contact-budget" name="budget" placeholder="Optional" maxLength={70}/>
                </label>
              </div>
              <div className="contact-fields">
                <label htmlFor="contact-deadline">Desired completion date
                  <input id="contact-deadline" name="deadline" type="date"/>
                </label>
                <label htmlFor="contact-reference">Reference photo link
                  <input id="contact-reference" name="reference" type="url" placeholder="https://…" maxLength={1500}/>
                </label>
              </div>
              <p className="contact-hint">A reference link is optional. Photos can also be shared when I reply.</p>
            </div>}
            {type === 'Order question' && <label htmlFor="contact-order">Order reference (optional)
              <input id="contact-order" name="order" placeholder="Order or receipt number" maxLength={100}/>
            </label>}
            <label htmlFor="contact-message"><span className="contact-label">{type === 'Commission' ? 'Tell me about your idea' : 'Message'} <b aria-hidden="true">*</b></span>
              <textarea id="contact-message" name="message" required rows={6} maxLength={4000} placeholder={type === 'Commission' ? 'What are we making?' : 'What’s on your mind?'}/>
            </label>
            <div className="contact-honeypot" aria-hidden="true">
              <label htmlFor="contact-website">Leave blank<input id="contact-website" name="_gotcha" tabIndex={-1} autoComplete="off"/></label>
            </div>
            <button className="contact-send" type="submit" disabled={!formReady || status.kind === 'sending'}>
              {status.kind === 'sending' ? 'Sending…' : 'Send message'} <span aria-hidden="true">↗</span>
            </button>
            {!formReady && <p className="contact-hint" role="status">The contact form has not been connected yet. Please check back soon.</p>}
            <p className="contact-hint">Your inquiry is delivered through Formspree. Do not include card or payment details.</p>
          </fieldset>
          {status.kind === 'success' && <div className="contact-feedback success" role="status" ref={statusMessage} tabIndex={-1}>Message received! Thanks for getting in touch.</div>}
          {status.kind === 'error' && <div className="contact-feedback error" role="alert" ref={statusMessage} tabIndex={-1}>{status.text}</div>}
        </form>
      </div>
    </div>
  </main>;
}
