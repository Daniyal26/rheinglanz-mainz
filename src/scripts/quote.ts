import { scrollToElement, prefersReducedMotion } from './scroll';

type ServiceMeta = { title: string; hint: string; recurring: boolean };
type QuoteData = {
  key: string;
  endpoint: string;
  whatsapp: string;
  defaultHint: string;
  services: Record<string, ServiceMeta>;
  frequencies: Record<string, string>;
  errors: Record<string, string>;
  msg: Record<'sending' | 'success' | 'error' | 'whatsappOpened' | 'whatsappBlocked' | 'intro', string>;
  labels: Record<'name' | 'email' | 'phone' | 'zip' | 'service' | 'frequency', string>;
};

type FieldName = 'name' | 'email' | 'phone' | 'zip' | 'message' | 'privacy';
type StatusKind = 'info' | 'success' | 'error';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
const PHONE_RE = /^\+?[\d\s()/.-]{6,24}$/;
const ZIP_RE = /^\d{5}$/;

const STATUS_STYLES: Record<StatusKind, string> = {
  info: 'bg-slate-100 text-slate-700',
  success: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200',
  error: 'bg-red-50 text-red-700 ring-1 ring-red-200',
};

export function initQuote() {
  const form = document.getElementById('quote-form') as HTMLFormElement | null;
  const dataEl = document.getElementById('quote-data');
  if (!form || !dataEl) return;
  const D = JSON.parse(dataEl.textContent || '{}') as QuoteData;

  const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const heading = byId<HTMLHeadingElement>('quote-heading');
  const service = byId<HTMLSelectElement>('q-service');
  const serviceWrap = byId<HTMLDivElement>('q-service-wrap');
  const freqWrap = byId<HTMLDivElement>('q-frequency-wrap');
  const freq = byId<HTMLSelectElement>('q-frequency');
  const hintBox = byId<HTMLParagraphElement>('q-message-hint');
  const hintText = hintBox.querySelector<HTMLElement>('[data-hint-text]')!;
  const status = byId<HTMLDivElement>('q-status');
  const statusText = status.querySelector<HTMLElement>('[data-status-text]')!;
  const statusCall = status.querySelector<HTMLElement>('[data-status-call]')!;
  const submit = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const submitLabel = submit.querySelector<HTMLElement>('[data-label]')!;
  const spinner = submit.querySelector<SVGElement>('[data-spinner]')!;
  const submitDefault = submitLabel.textContent ?? '';

  // ───────────────────────── Service selection ─────────────────────────

  function flash(el: HTMLElement) {
    if (prefersReducedMotion()) return;
    el.classList.remove('quote-flash');
    void el.offsetWidth; // restart the animation
    el.classList.add('quote-flash');
  }

  function applyService(id: string, opts: { flash?: boolean } = {}) {
    const meta = D.services[id];
    if (!meta) id = '';
    service.value = id;

    // Frequency only makes sense for recurring work; one-off services keep the form short.
    const showFreq = Boolean(meta?.recurring);
    freqWrap.hidden = !showFreq;
    freq.disabled = !showFreq; // disabled fields are not submitted
    serviceWrap.classList.toggle('sm:col-span-2', !showFreq);

    hintText.textContent = meta?.hint ?? D.defaultHint;

    document.querySelectorAll<HTMLElement>('[data-card]').forEach((card) => {
      card.toggleAttribute('data-selected', card.dataset.service === id);
    });

    if (opts.flash) {
      flash(service);
      flash(hintBox);
    }
  }

  service.addEventListener('change', () => applyService(service.value, { flash: true }));

  /** Take the visitor to the form. Never clears what they already typed. */
  function openQuote(id?: string) {
    if (id) applyService(id, { flash: true });
    scrollToElement(form!);
    heading.focus({ preventScroll: true });
    history.replaceState(null, '', `${location.pathname}#kontakt`);
  }

  document.addEventListener('click', (e) => {
    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[data-quote]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openQuote(link.dataset.quote || undefined);
  });

  // Deep link: /de/?leistung=windows#kontakt (also the no-JS fallback of the card buttons)
  const fromUrl = new URLSearchParams(location.search).get('leistung');
  applyService(fromUrl ?? service.value);
  if (fromUrl) {
    history.replaceState(null, '', `${location.pathname}${location.hash}`);
    if (location.hash === '#kontakt') {
      requestAnimationFrame(() => {
        scrollToElement(form);
        heading.focus({ preventScroll: true });
      });
    }
  }

  // ───────────────────────── Validation ─────────────────────────

  const fields: Record<FieldName, { el: HTMLInputElement | HTMLTextAreaElement; check: () => string }> = {
    name: { el: byId('q-name'), check: () => (val('q-name') ? '' : D.errors.name) },
    email: {
      el: byId('q-email'),
      check: () => {
        const v = val('q-email');
        if (!v) return D.errors.emailRequired;
        return EMAIL_RE.test(v) ? '' : D.errors.emailInvalid;
      },
    },
    phone: {
      el: byId('q-phone'),
      check: () => {
        const v = val('q-phone');
        return !v || (PHONE_RE.test(v) && v.replace(/\D/g, '').length >= 6) ? '' : D.errors.phone;
      },
    },
    zip: { el: byId('q-zip'), check: () => (!val('q-zip') || ZIP_RE.test(val('q-zip')) ? '' : D.errors.zip) },
    message: { el: byId('q-message'), check: () => (val('q-message') ? '' : D.errors.message) },
    privacy: { el: byId('q-privacy'), check: () => ((byId<HTMLInputElement>('q-privacy')).checked ? '' : D.errors.privacy) },
  };

  function val(id: string) {
    return (byId<HTMLInputElement>(id).value || '').trim();
  }

  function validate(name: FieldName): boolean {
    const { el, check } = fields[name];
    const message = check();
    const err = byId<HTMLParagraphElement>(`${el.id}-err`);
    if (message) {
      el.setAttribute('aria-invalid', 'true');
      err.textContent = message;
      err.classList.remove('hidden');
    } else {
      el.removeAttribute('aria-invalid');
      err.textContent = '';
      err.classList.add('hidden');
    }
    return !message;
  }

  (Object.keys(fields) as FieldName[]).forEach((name) => {
    const { el } = fields[name];
    const isCheckbox = el instanceof HTMLInputElement && el.type === 'checkbox';
    // Validate when leaving a field the visitor has typed in; don't nag on simple tabbing.
    el.addEventListener('blur', () => {
      if (!isCheckbox && (el.value.trim() || el.hasAttribute('aria-invalid'))) validate(name);
    });
    // Once a field is flagged, clear the error as soon as it is fixed.
    el.addEventListener(isCheckbox ? 'change' : 'input', () => {
      if (el.hasAttribute('aria-invalid')) validate(name);
    });
  });

  // ───────────────────────── Status & sending ─────────────────────────

  function showStatus(kind: StatusKind, text: string, offerCall = false) {
    status.className = `mt-5 rounded-2xl px-4 py-3 text-sm font-medium ${STATUS_STYLES[kind]}`;
    statusText.textContent = text;
    statusCall.classList.toggle('hidden', !offerCall);
    statusCall.classList.toggle('inline-flex', offerCall);
  }

  function setSending(sending: boolean) {
    submit.disabled = sending;
    form!.setAttribute('aria-busy', String(sending));
    spinner.classList.toggle('hidden', !sending);
    submitLabel.textContent = sending ? D.msg.sending : submitDefault;
  }

  function readableValues() {
    const fd = new FormData(form!);
    const serviceId = String(fd.get('service') || '');
    const freqId = String(fd.get('frequency') || '');
    return {
      fd,
      name: String(fd.get('name') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      phone: String(fd.get('phone') || '').trim(),
      zip: String(fd.get('zip') || '').trim(),
      service: D.services[serviceId]?.title ?? '',
      frequency: D.frequencies[freqId] ?? '',
      message: String(fd.get('message') || '').trim(),
    };
  }

  function sendViaWhatsApp(v: ReturnType<typeof readableValues>) {
    const L = D.labels;
    const lines = [
      D.msg.intro,
      '',
      `${L.name}: ${v.name}`,
      `${L.email}: ${v.email}`,
      v.phone ? `${L.phone}: ${v.phone}` : null,
      v.zip ? `${L.zip}: ${v.zip}` : null,
      v.service ? `${L.service}: ${v.service}` : null,
      v.frequency ? `${L.frequency}: ${v.frequency}` : null,
      '',
      v.message,
    ].filter((l): l is string => l !== null);
    const url = `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
    const win = window.open(url, '_blank');
    if (!win) {
      showStatus('error', D.msg.whatsappBlocked, true);
      return;
    }
    win.opener = null;
    // We cannot know whether the visitor actually sends it, so this is not a "success".
    showStatus('info', D.msg.whatsappOpened);
  }

  async function sendViaWeb3Forms(v: ReturnType<typeof readableValues>) {
    setSending(true);
    showStatus('info', D.msg.sending);
    try {
      const fd = v.fd;
      fd.delete('privacy');
      fd.delete('botcheck');
      fd.set('access_key', D.key);
      fd.set('service', v.service);
      if (v.frequency) fd.set('frequency', v.frequency);
      const res = await fetch(D.endpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json || json.success !== true) throw new Error('not confirmed');

      // Only now — confirmed by the form service — do we clear the form and show success.
      form!.reset();
      applyService('');
      showStatus('success', D.msg.success);
    } catch {
      // Inputs are left untouched so the visitor can simply retry.
      showStatus('error', D.msg.error, true);
    } finally {
      setSending(false);
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submit.disabled) return;

    const invalid = (Object.keys(fields) as FieldName[]).filter((n) => !validate(n));
    if (invalid.length) {
      showStatus('error', D.errors.summary);
      fields[invalid[0]].el.focus();
      return;
    }
    if ((form.elements.namedItem('botcheck') as HTMLInputElement | null)?.checked) return;

    const values = readableValues();
    if (D.key) await sendViaWeb3Forms(values);
    else sendViaWhatsApp(values);
  });
}
