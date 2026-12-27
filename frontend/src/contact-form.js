// Formspree form IDs are public identifiers, not secret credentials.
export function formEndpoint(formId) {
  const id = String(formId ?? '').trim();
  return /^[A-Za-z0-9]{5,64}$/.test(id) ? 'https://formspree.io/f/' + id : null;
}
export function inquiryData(values) {
  const type = ['Commission', 'Order question', 'Collaboration', 'General inquiry'].includes(values.inquiry)
    ? values.inquiry : 'General inquiry';
  const result = {
    name: String(values.name ?? '').trim(),
    email: String(values.email ?? '').trim(),
    inquiry: type,
    message: String(values.message ?? '').trim(),
    _subject: 'DREM.MEL — ' + type,
    _gotcha: String(values._gotcha ?? '')
  };
  if (type === 'Commission') {
    for (const field of ['medium', 'budget', 'deadline', 'reference']) {
      if (String(values[field] ?? '').trim()) result[field] = String(values[field]).trim();
    }
  }
  if (type === 'Order question' && String(values.order ?? '').trim()) {
    result.order = String(values.order).trim();
  }
  return result;
}
export async function submitInquiry(formId, values, fetcher = fetch) {
  const endpoint = formEndpoint(formId);
  if (!endpoint) return {ok: false, code: 'not_configured'};
  const data = inquiryData(values);
  if (!data.name || !data.email || !data.message) return {ok: false, code: 'invalid'};
  try {
    const response = await fetcher(endpoint, {
      method: 'POST',
      headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(15000)
    });
    if (response.ok) return {ok: true};
    return {ok: false, code: response.status === 429 ? 'rate_limit' : 'rejected'};
  } catch {return {ok: false, code: 'connection'};}
}
