declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    hbspt?: {
      forms?: {
        create?: (options: Record<string, unknown>) => void;
      };
    };
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

const isArabic = document.documentElement.lang.startsWith('ar');
const header = document.querySelector<HTMLElement>('.site-header');
const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle');
const nav = document.querySelector<HTMLElement>('#navigation');

if (header && toggle && nav) {
  header.classList.add('enhanced');
  const close = () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      close();
      toggle.focus();
    }
  });
  nav.addEventListener('click', (e) => {
    if ((e.target as HTMLElement | null)?.closest('a')) {
      close();
    }
  });
}

function track(name: string, params: Record<string, unknown> = {}): void {
  if (
    document.body.dataset.mode === 'production' &&
    localStorage.getItem('sendian-analytics') === 'yes' &&
    typeof window.gtag === 'function'
  ) {
    window.gtag('event', name, params);
  }
}

for (const explorer of document.querySelectorAll<HTMLElement>('[data-explorer]')) {
  const links = [...explorer.querySelectorAll<HTMLAnchorElement>('[data-channel]')];
  const panels = [...explorer.querySelectorAll<HTMLElement>('[data-panel]')];

  const select = (id: string, emit = false) => {
    for (const link of links) {
      const active = link.dataset.channel === id;
      link.classList.toggle('active', active);
      if (active) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    }
    for (const panel of panels) {
      panel.hidden = panel.dataset.panel !== id;
    }
    if (emit) {
      track('explore_touchpoint', { touchpoint: id });
    }
  };

  const initialHash = location.hash.replace('#channel-', '');
  const defaultId = links[0]?.dataset.channel ?? '';
  if (defaultId) {
    select(links.some((link) => link.dataset.channel === initialHash) ? initialHash : defaultId);
  }

  for (const link of links) {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const channelId = link.dataset.channel;
      if (channelId) select(channelId, true);
    });
  }
}

const filters = document.querySelector<HTMLElement>('[data-filters]');
if (filters) {
  const selects = [...filters.querySelectorAll<HTMLSelectElement>('select')];
  const cards = [...document.querySelectorAll<HTMLElement>('[data-work] .project-card')];
  const countEl = document.querySelector<HTMLElement>('[data-count]');
  const emptyEl = document.querySelector<HTMLElement>('[data-empty]');

  const apply = () => {
    let visibleCount = 0;
    for (const card of cards) {
      const visible = selects.every((select) => {
        if (!select.value) return true;
        const key = select.dataset.filter;
        if (key === 'discipline') {
          return (card.dataset.discipline ?? '').split(' ').includes(select.value);
        }
        return key ? card.dataset[key] === select.value : true;
      });
      card.hidden = !visible;
      if (visible) visibleCount++;
    }
    if (countEl) countEl.textContent = String(visibleCount);
    if (emptyEl) emptyEl.hidden = visibleCount !== 0;
  };

  for (const select of selects) {
    select.addEventListener('change', () => {
      apply();
      track('portfolio_filter', {
        filter_type: select.dataset.filter,
        filter_value: select.value,
      });
    });
  }

  filters.querySelector<HTMLButtonElement>('[data-reset]')?.addEventListener('click', () => {
    for (const select of selects) select.value = '';
    apply();
  });
}

const demoForm = document.querySelector<HTMLFormElement>('[data-demo-form]');
if (demoForm) {
  demoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const status = demoForm.querySelector<HTMLElement>('[data-demo-status]');
    if (status) {
      status.textContent = isArabic
        ? 'تمت معاينة النموذج. لم يتم إرسال أو حفظ أي بيانات.'
        : 'Preview complete. No data was sent or stored.';
    }
    demoForm.reset();
  });
}

const consentEl = document.querySelector<HTMLElement>('[data-consent]');
const gaId = document.body.dataset.ga ?? '';

function startAnalytics(): void {
  if (!/^G-[A-Z0-9]{6,12}$/.test(gaId) || window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = (...args: unknown[]) => {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', gaId, { send_page_view: true });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
  document.head.append(script);
}

if (consentEl && gaId) {
  const stored = localStorage.getItem('sendian-analytics');
  if (stored === 'yes') {
    startAnalytics();
  } else if (stored !== 'no') {
    consentEl.hidden = false;
  }
  for (const btn of consentEl.querySelectorAll<HTMLButtonElement>('[data-consent-choice]')) {
    btn.addEventListener('click', () => {
      const choice = btn.dataset.consentChoice ?? 'no';
      localStorage.setItem('sendian-analytics', choice);
      consentEl.hidden = true;
      if (choice === 'yes') {
        window[`ga-disable-${gaId}`] = false;
        startAnalytics();
      } else {
        window[`ga-disable-${gaId}`] = true;
      }
    });
  }
  document.querySelector('[data-consent-settings]')?.addEventListener('click', () => {
    consentEl.hidden = false;
  });
}

const hubspotEl = document.querySelector<HTMLElement>('[data-hubspot]');
if (hubspotEl) {
  const statusEl = document.querySelector<HTMLElement>('[data-form-status]');
  const fail = () => {
    if (statusEl) {
      statusEl.textContent = isArabic
        ? 'تعذر تحميل النموذج. يرجى استخدام بيانات التواصل.'
        : 'The form could not load. Please use the contact details.';
    }
  };
  const region = hubspotEl.dataset.region ?? '';
  const portal = hubspotEl.dataset.portal ?? '';
  const formId = hubspotEl.dataset.form ?? '';
  const allowedRegions = new Set(['na1', 'na2', 'eu1', 'ap1']);

  if (!allowedRegions.has(region) || !/^[1-9]\d{4,11}$/.test(portal) || !/^[0-9a-f-]{36}$/i.test(formId)) {
    fail();
  } else {
    hubspotEl.id = 'hubspot-form';
    let submitted = false;
    const onSuccess = () => {
      if (!submitted) {
        submitted = true;
        track('generate_lead', {
          method: 'hubspot_form',
          language: document.documentElement.lang,
        });
      }
    };

    const hostPrefix = region === 'na1' ? 'https://js.hsforms.net' : `https://js-${region}.hsforms.net`;
    const script = document.createElement('script');
    script.async = true;
    script.onerror = fail;

    if (hubspotEl.dataset.editor === 'modern') {
      hubspotEl.classList.add('hs-form-frame');
      hubspotEl.setAttribute('data-portal-id', portal);
      hubspotEl.setAttribute('data-form-id', formId);
      window.addEventListener('hs-form-event:on-ready', (event: Event) => {
        const detail = (event as CustomEvent<{ formId?: string }>).detail;
        if (detail?.formId === formId && statusEl) statusEl.textContent = '';
      });
      window.addEventListener('hs-form-event:on-submission:success', (event: Event) => {
        const detail = (event as CustomEvent<{ formId?: string }>).detail;
        if (detail?.formId === formId) onSuccess();
      });
      script.src = `${hostPrefix}/forms/embed/${portal}.js`;
    } else {
      script.src = `${hostPrefix}/forms/embed/v2.js`;
      script.onload = () => {
        if (!window.hbspt?.forms?.create) {
          fail();
          return;
        }
        window.hbspt.forms.create({
          region,
          portalId: portal,
          formId,
          target: '#hubspot-form',
          onFormReady: () => {
            if (statusEl) statusEl.textContent = '';
          },
          onFormSubmitted: onSuccess,
        });
      };
    }

    document.head.append(script);
    setTimeout(() => {
      if (!hubspotEl.querySelector('iframe,form') && statusEl?.textContent) {
        fail();
      }
    }, 12000);
  }
}

export {};
