/* Cranberry hero card for Home Assistant. No build step, no dependencies. */
const VERSION = '1.2.0';
const TAG = 'cranberry-hero-card';
const PHONE_WIDTH = 520; // below this card width the phone layout is used

/* ---------- Colours ---------- */
const TONES = {
  cranberry: {
    light: { bg: '#591E21', a: '#98494A', b: '#C08A7E', c: '#7A3033', pill: '#722F32' },
    dark: { bg: '#6B262A', a: '#A0524F', b: '#B98378', c: '#843A3B', pill: '#803639' }
  },
  olive: { light: { bg: '#51471B', a: '#8C8246', b: '#B9A77E', c: '#6A5E27', pill: '#665B2B' } },
  quail: { light: { bg: '#4A5558', a: '#7D8689', b: '#B0A59B', c: '#5E696C', pill: '#5D686B' } },
  bordeaux: { light: { bg: '#3D201B', a: '#74463E', b: '#8F7D69', c: '#54302A', pill: '#55342D' } }
};

/* ---------- Defaults: every key here can be changed in the visual editor ---------- */
const KINDS = ['safety', 'openings', 'events', 'chores', 'tomorrow', 'lights'];
const DEFAULTS = {
  order: KINDS,
  safety: {
    entities: [], title: '{name}', subtitle: 'Since {time}', pill: '{name}',
    icon: 'lucide:triangle-alert', tone: 'cranberry', button: '', button_action: 'details'
  },
  openings: {
    entities: [], delay: 5, title: '{name} is open', title_many: '{count} doors and windows open',
    subtitle: 'For {duration}', pill: '{name} open', icon: 'lucide:door-open', tone: 'cranberry',
    button: 'Remind me later', button_action: 'snooze', snooze: 30
  },
  events: {
    entities: [], before: 60, title: '{name} in {minutes} minutes', title_now: '{name} is on now',
    subtitle: '{time} to {end}', pill: '{name} at {time}', icon: 'lucide:calendar', tone: 'quail',
    show_later_today: true, button: 'Show calendar', button_action: 'calendar'
  },
  chores: {
    entities: [], done_states: 'on, done, finished, complete, completed, end', title: '{name} is done',
    subtitle: 'Finished at {time}', pill: '{name} done', icon: 'lucide:washing-machine', tone: 'olive',
    button: 'Done', button_action: 'dismiss'
  },
  tomorrow: {
    entities: [], from_time: '18:00:00', title: '{name} tomorrow', subtitle: '{time}', all_day: 'All day',
    pill: '{name} tomorrow', icon: 'lucide:calendar-arrow-up', tone: 'quail',
    button: 'Got it', button_action: 'dismiss'
  },
  lights: {
    entities: [], as_headline: 'nobody_home', people: [], title: '1 light on', title_many: '{count} lights on',
    subtitle: '{names}', pill: '1 light on', pill_many: '{count} lights on', icon: 'lucide:lightbulb',
    tone: 'bordeaux', button: 'Turn off', button_action: 'turn_off'
  },
  calm: { title: 'All good at home', subtitle: 'Nothing needs your attention', tone: 'bordeaux' },
  show_date: true,
  max_pills: 3,
  max_pills_phone: 2,
  glass: 100,
  glass_phone: 50,
  shadow: true,
  sample: 'off'
};

/* The default icons are Lucide. Without the Lucide integration, use the matching built-in ones. */
const FALLBACK = {
  'lucide:triangle-alert': 'mdi:alert',
  'lucide:door-open': 'mdi:door-open',
  'lucide:calendar': 'mdi:calendar',
  'lucide:washing-machine': 'mdi:washing-machine',
  'lucide:calendar-arrow-up': 'mdi:calendar-arrow-right',
  'lucide:lightbulb': 'mdi:lightbulb'
};
const iconFor = (icon) => {
  const lucide = window.customIcons?.lucide || window.customIconsets?.lucide;
  return (!lucide && FALLBACK[icon]) || icon || '';
};

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const merge = (base, over) => {
  const out = { ...base };
  for (const [k, v] of Object.entries(over || {})) {
    if (v === undefined || v === null) continue;
    out[k] = isObj(base[k]) && isObj(v) ? merge(base[k], v) : v;
  }
  return out;
};
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const num = (v, d) => (Number.isFinite(Number(v)) && v !== '' ? Number(v) : d);
const fill = (text, vars) => String(text ?? '').replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));

/* ---------- Editor ---------- */
const sel = (name, selector, extra = {}) => ({ name, selector, ...extra });
const text = (name) => sel(name, { text: {} });
const number = (name, min, max, unit, step = 1, mode = 'slider') =>
  sel(name, { number: { min, max, step, mode, ...(unit ? { unit_of_measurement: unit } : {}) } });
const box = (name, min, max, unit) => number(name, min, max, unit, 1, 'box');
const pick = (name, options) => sel(name, { select: { mode: 'dropdown', options } });
const toneField = pick('tone', [
  { value: 'cranberry', label: 'Cranberry' }, { value: 'olive', label: 'Olive' },
  { value: 'quail', label: 'Quail' }, { value: 'bordeaux', label: 'Bordeaux' }
]);
const ACTIONS = {
  details: 'Open the details', snooze: 'Remind me later', dismiss: 'Hide until it happens again',
  calendar: 'Open the calendar', turn_off: 'Turn it off', custom: 'My own action (set below)'
};
const actionField = (...keys) => pick('button_action', [...keys, 'custom'].map((value) => ({ value, label: ACTIONS[value] })));
const row = (...schema) => ({ type: 'grid', name: '', flatten: true, schema });
const look = [row(sel('icon', { icon: {} }), toneField)];
/* The last two only appear when the chosen button action needs them */
const button = (o, ...keys) => [
  row(text('button'), actionField(...keys)),
  ...(o.button_action === 'custom' ? [sel('custom_action', { ui_action: {} })] : []),
  ...(o.button_action === 'snooze' ? [number('snooze', 5, 240, 'min', 5)] : [])
];
const panel = (name, title, icon, schema) => ({ type: 'expandable', name, title, icon, schema });

const schemaFor = (c) => [
  pick('sample', [
    { value: 'off', label: 'Off, show my home' }, { value: 'openings', label: 'Door open' },
    { value: 'chores', label: 'Washing done' }, { value: 'events', label: 'Upcoming event' },
    { value: 'tomorrow', label: 'Reminder for tomorrow' }, { value: 'lights', label: 'Lights left on' },
    { value: 'safety', label: 'Water leak' }, { value: 'calm', label: 'All good' }
  ]),
  sel('order', { select: { multiple: true, reorder: true, mode: 'list', options: [
    { value: 'safety', label: 'Safety' }, { value: 'openings', label: 'Doors and windows' },
    { value: 'events', label: 'Upcoming events' }, { value: 'chores', label: 'Finished chores' },
    { value: 'tomorrow', label: 'Reminders for tomorrow' }, { value: 'lights', label: 'Lights' }
  ] } }),
  panel('safety', 'Safety', 'mdi:shield-alert', [
    sel('entities', { entity: { multiple: true, filter: [
      { domain: 'binary_sensor', device_class: ['smoke', 'moisture', 'gas', 'carbon_monoxide', 'heat', 'safety', 'problem', 'tamper'] },
      { domain: 'alarm_control_panel' }, { domain: 'input_boolean' }] } }),
    text('title'), text('subtitle'), text('pill'), ...look, ...button(c.safety, 'details')
  ]),
  panel('openings', 'Doors and windows', 'mdi:door-open', [
    sel('entities', { entity: { multiple: true, filter: [
      { domain: 'binary_sensor', device_class: ['door', 'window', 'garage_door', 'opening'] },
      { domain: 'cover', device_class: ['door', 'garage', 'gate', 'window'] },
      { domain: 'lock' }, { domain: 'input_boolean' }] } }),
    number('delay', 0, 60, 'min'),
    text('title'), text('title_many'), text('subtitle'), text('pill'), ...look,
    ...button(c.openings, 'snooze', 'details')
  ]),
  panel('events', 'Upcoming events', 'mdi:calendar', [
    sel('entities', { entity: { multiple: true, filter: { domain: 'calendar' } } }),
    number('before', 5, 240, 'min', 5), sel('show_later_today', { boolean: {} }),
    text('title'), text('title_now'), text('subtitle'), text('pill'), ...look, ...button(c.events, 'calendar', 'dismiss')
  ]),
  panel('chores', 'Finished chores', 'mdi:washing-machine', [
    sel('entities', { entity: { multiple: true, filter: [
      { domain: 'binary_sensor' }, { domain: 'sensor' }, { domain: 'input_boolean' }, { domain: 'input_select' }] } }),
    text('done_states'), text('title'), text('subtitle'), text('pill'), ...look, ...button(c.chores, 'dismiss', 'details')
  ]),
  panel('tomorrow', 'Reminders for tomorrow', 'mdi:calendar-arrow-right', [
    sel('entities', { entity: { multiple: true, filter: { domain: 'calendar' } } }),
    sel('from_time', { time: {} }), text('title'), text('subtitle'), text('all_day'), text('pill'), ...look,
    ...button(c.tomorrow, 'dismiss', 'calendar')
  ]),
  panel('lights', 'Lights', 'mdi:lightbulb', [
    sel('entities', { entity: { multiple: true, filter: [{ domain: 'light' }, { domain: 'switch' }, { domain: 'input_boolean' }] } }),
    pick('as_headline', [
      { value: 'nobody_home', label: 'Only when nobody is home' }, { value: 'always', label: 'Always, if nothing else is going on' },
      { value: 'never', label: 'Never, only as a small label' }]),
    sel('people', { entity: { multiple: true, filter: [{ domain: 'person' }, { domain: 'device_tracker' }] } }),
    row(text('title'), text('title_many')), text('subtitle'), row(text('pill'), text('pill_many')), ...look,
    ...button(c.lights, 'turn_off', 'details')
  ]),
  panel('calm', 'When all is good', 'mdi:check-circle-outline', [text('title'), text('subtitle'), toneField]),
  { type: 'expandable', name: 'look', title: 'Look', icon: 'mdi:palette', flatten: true, schema: [
    sel('show_date', { boolean: {} }), sel('shadow', { boolean: {} }),
    row(box('max_pills', 0, 6), box('max_pills_phone', 0, 4)),
    number('glass', 0, 100, '%', 5), number('glass_phone', 0, 100, '%', 5)
  ] }
];

const LABELS = {
  sample: 'Show an example', order: 'What to show, most important first', entities: 'Entities',
  delay: 'Wait before showing', before: 'Show this long before', show_later_today: 'Show later events as a small label',
  title: 'Headline', title_many: 'Headline for more than one', title_now: 'Headline once it has started',
  subtitle: 'Second line', pill: 'Small label', pill_many: 'Small label for more than one', icon: 'Icon', tone: 'Colour',
  button: 'Button text', button_action: 'What the button does', custom_action: 'My own action',
  snooze: 'Remind me again after', done_states: 'States that mean done', from_time: 'Show from',
  all_day: 'Text for all-day events', as_headline: 'Use as headline', people: 'People to check',
  show_date: 'Show the date', shadow: 'Shadow', max_pills: 'Small labels', max_pills_phone: 'Small labels on phone',
  glass: 'Fluted glass', glass_phone: 'Fluted glass on phone',
};
const HELPERS = {
  sample: 'Handy while you have no devices yet. Set it back to Off when you are done.',
  order: 'Drag to change the order. Remove what you never want to see.',
  title: 'You can use {name}, {time}, {duration}, {minutes}, {count} and {names}.',
  button: 'Leave empty for no button.',
  done_states: 'Separate them with commas.',
  people: 'Leave empty to check everyone.'
};

/* A cleared field must stay cleared, so store it as empty instead of dropping it */
const keepCleared = (next, before) => {
  const out = { ...next };
  for (const [k, v] of Object.entries(before)) {
    if (isObj(v) && k !== 'custom_action') out[k] = keepCleared(out[k] || {}, v);
    else if (out[k] === undefined || out[k] === null) {
      if (Array.isArray(v)) out[k] = [];
      else if (typeof v === 'string') out[k] = '';
    }
  }
  return out;
};

class CranberryHeroCardEditor extends HTMLElement {
  setConfig(config) { this._config = config; this._update(); }
  set hass(hass) { this._hass = hass; this._update(); }
  connectedCallback() { this._update(); }

  async _load() {
    if (customElements.get('ha-form')) return;
    try {
      const helpers = await window.loadCardHelpers?.();
      const card = await helpers?.createCardElement({ type: 'tile', entity: 'sun.sun' });
      await card?.constructor?.getConfigElement?.();
    } catch (_) { /* the form is loaded by Home Assistant itself in that case */ }
    await customElements.whenDefined('ha-form');
  }

  async _update() {
    if (!this._config || !this._hass) return;
    if (!this._form) {
      this._loading ??= this._load();
      await this._loading;
      if (!this._form) {
        this._form = document.createElement('ha-form');
        this._form.computeLabel = (s) => LABELS[s.name] ?? s.title;
        this._form.computeHelper = (s) => HELPERS[s.name];
        this._form.addEventListener('value-changed', (e) => {
          e.stopPropagation();
          const config = keepCleared(e.detail.value, merge(DEFAULTS, this._config));
          this._config = config;
          this.dispatchEvent(new CustomEvent('config-changed', { bubbles: true, composed: true, detail: { config } }));
          this._update();
        });
        this.append(this._form);
      }
    }
    const data = merge(DEFAULTS, this._config), shape = KINDS.map((k) => data[k].button_action).join();
    this._form.hass = this._hass;
    this._form.data = data;
    if (shape !== this._shape) { this._shape = shape; this._form.schema = schemaFor(data); }
  }
}

/* ---------- Card ---------- */
class CranberryHeroCard extends HTMLElement {
  static getConfigElement() { return document.createElement(`${TAG}-editor`); }

  static getStubConfig(hass) {
    const ids = Object.keys(hass?.states || {});
    const cls = (id) => hass.states[id].attributes.device_class;
    const bin = (...c) => ids.filter((id) => id.startsWith('binary_sensor.') && c.includes(cls(id)));
    const cfg = JSON.parse(JSON.stringify(DEFAULTS));
    cfg.safety.entities = bin('smoke', 'moisture', 'gas', 'carbon_monoxide');
    cfg.openings.entities = bin('door', 'window', 'garage_door', 'opening');
    cfg.events.entities = ids.filter((id) => id.startsWith('calendar.'));
    cfg.tomorrow.entities = [...cfg.events.entities];
    cfg.lights.entities = ids.filter((id) => id.startsWith('light.') && !hass.states[id].attributes.entity_id);
    const found = KINDS.some((k) => cfg[k].entities.length);
    cfg.sample = found ? 'off' : 'openings';
    return cfg;
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._events = {};
    this._phone = false;
  }

  setConfig(config) {
    if (!config || typeof config !== 'object') throw new Error('Invalid configuration');
    if (config.order !== undefined && !Array.isArray(config.order)) throw new Error('"order" must be a list');
    for (const k of [...KINDS, 'calm']) {
      if (config[k] !== undefined && config[k] !== null && !isObj(config[k])) throw new Error(`"${k}" must be a group of options`);
    }
    this._config = merge(DEFAULTS, config);
    this._calKey = null;
    this._last = null;
    this._sync();
  }

  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    if (!this._config) return;
    if (!old || old.themes?.darkMode !== hass.themes?.darkMode || old.locale !== hass.locale ||
        this._watched().some((id) => old.states[id] !== hass.states[id])) this._sync();
  }

  get hass() { return this._hass; }

  getCardSize() { return 5; }
  getGridOptions() { return { columns: 'full', rows: 'auto', min_columns: 6 }; }

  connectedCallback() {
    this._timer = setInterval(() => this._sync(), 20000);
    this._resize = new ResizeObserver(([e]) => {
      const phone = e.contentRect.width > 0 && e.contentRect.width < PHONE_WIDTH;
      if (phone !== this._phone) { this._phone = phone; this._render(); }
      this._fit();
    });
    this._resize.observe(this);
    const grid = this.parentElement?.closest('.card')?.parentElement;
    if (grid) {
      this._neighbours = new MutationObserver(() => this._fit());
      this._neighbours.observe(grid, { childList: true, subtree: true, attributeFilter: ['style', 'class'] });
    }
    this._sync();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    this._resize?.disconnect();
    this._neighbours?.disconnect();
    if (this._cell) this._cell.style.gridRow = '';
    this._cell = null;
  }

  /* In a sections view, cards with a fixed number of rows only stack beside this card
     if it spans those rows too. The rows then grow to the larger of the two sides. */
  _fit() {
    const cell = this.parentElement?.closest('.card'), grid = cell?.parentElement;
    if (!grid || cell.classList.contains('fit-rows') || !cell.offsetWidth) return;
    const css = getComputedStyle(grid);
    if (css.display !== 'grid') return;
    const cols = css.gridTemplateColumns.split(' ').length;
    const rowGap = parseFloat(css.rowGap) || 0;
    const read = (el, name) => parseInt(el.style.getPropertyValue(name), 10) || 0;
    const width = (el) => (el.classList.contains('full-width') ? cols : Math.min(read(el, '--column-size') || 1, cols));
    const cards = [...grid.querySelectorAll(':scope > .card')].filter((el) => el === cell || el.offsetWidth);
    const at = cards.indexOf(cell);
    let span = 1;

    // Cards to the left of this one, on the same line
    let used = 0;
    for (const el of cards.slice(0, at).filter((x) => x.offsetTop === cell.offsetTop)) {
      span = Math.max(span, read(el, '--row-size') || 1);
      used += width(el);
    }

    // Cards to the right: keep stacking lines until they are as tall as this card's own content
    const free = cols - used - width(cell), need = this._contentHeight();
    let tall = 0, rows = 0, i = at + 1;
    while (free > 0 && !used && i < cards.length && tall < need) {
      let left = free, lineRows = 0, lineTall = 0, auto = false;
      while (i < cards.length && width(cards[i]) <= left) {
        const n = read(cards[i], '--row-size');
        if (!n) auto = true;
        left -= width(cards[i]);
        lineRows = Math.max(lineRows, n || 1);
        lineTall = Math.max(lineTall, cards[i].offsetHeight);
        i++;
      }
      if (!lineRows) break;
      rows += lineRows;
      tall += lineTall + rowGap;
      if (auto) break;
    }
    const value = `span ${Math.max(span, rows)}`;
    if (this._cell !== cell || this._span !== value) {
      this._cell = cell;
      this._span = value;
      cell.style.gridRow = value;
    }
  }

  _contentHeight() {
    const card = this.shadowRoot.querySelector('ha-card');
    if (!card) return 0;
    const css = getComputedStyle(card), kids = [...card.children].filter((el) => !el.matches('.glass'));
    return kids.reduce((sum, el) => sum + el.offsetHeight, 0) + (parseFloat(css.rowGap) || 0) * (kids.length - 1)
      + parseFloat(css.paddingTop) + parseFloat(css.paddingBottom);
  }

  /* ----- helpers ----- */
  _people() {
    const set = list(this._config.lights.people);
    return set.length ? set : Object.keys(this._hass?.states || {}).filter((id) => id.startsWith('person.'));
  }

  _watched() {
    const c = this._config;
    return [...KINDS.flatMap((k) => list(c[k].entities)), ...this._people()];
  }

  _name(id) { return this._hass.states[id]?.attributes?.friendly_name || id; }

  _locale() {
    const l = this._hass?.locale || {};
    const hour12 = l.time_format === '12' ? true : l.time_format === '24' ? false : undefined;
    const zone = l.time_zone === 'server' ? this._hass?.config?.time_zone : undefined;
    return { lang: l.time_format === 'system' ? undefined : (l.language || 'en'), hour12, zone, dateLang: l.language || 'en' };
  }

  _time(d) {
    const { lang, hour12, zone } = this._locale();
    return new Intl.DateTimeFormat(lang, { hour: 'numeric', minute: '2-digit', hour12, timeZone: zone }).format(d);
  }

  _date() {
    const { dateLang, zone } = this._locale();
    return new Intl.DateTimeFormat(dateLang, { weekday: 'short', day: 'numeric', month: 'short', timeZone: zone }).format(new Date());
  }

  _duration(ms) {
    const m = Math.max(1, Math.round(ms / 60000));
    const lang = this._locale().dateLang;
    const unit = (n, u) => new Intl.NumberFormat(lang, { style: 'unit', unit: u, unitDisplay: 'long' }).format(n);
    if (m < 60) return unit(m, 'minute');
    if (m < 1440) return unit(Math.round(m / 60), 'hour');
    return unit(Math.round(m / 1440), 'day');
  }

  _store(write) {
    try {
      const key = `${TAG}-hidden`;
      const data = JSON.parse(localStorage.getItem(key) || '{}');
      const now = Date.now();
      for (const k of Object.keys(data)) if (data[k] < now) delete data[k];
      if (write) { Object.assign(data, write); localStorage.setItem(key, JSON.stringify(data)); }
      return data;
    } catch (_) {
      this._mem = Object.assign(this._mem || {}, write);
      return Object.fromEntries(Object.entries(this._mem).filter(([, t]) => t >= Date.now()));
    }
  }

  /* ----- calendars ----- */
  async _loadCalendars() {
    const c = this._config;
    const ids = [...new Set([
      ...(c.order.includes('events') ? list(c.events.entities) : []),
      ...(c.order.includes('tomorrow') ? list(c.tomorrow.entities) : [])
    ])];
    const stamp = ids.map((id) => `${id}:${this._hass.states[id]?.last_updated || ''}`).join() + Math.floor(Date.now() / 300000);
    if (!ids.length || this._calKey === stamp) return;
    this._calKey = stamp;
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const end = new Date(start); end.setDate(end.getDate() + 2);
    const query = `start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`;
    await Promise.all(ids.map(async (id) => {
      if (!this._hass.states[id]) return;
      try {
        const rows = await this._hass.callApi('GET', `calendars/${id}?${query}`);
        this._events[id] = rows.map((e) => {
          const allDay = !e.start.dateTime;
          const at = (v) => (v.dateTime ? new Date(v.dateTime) : new Date(`${v.date}T00:00:00`));
          return { id, name: e.summary || this._name(id), start: at(e.start), end: at(e.end), allDay };
        });
      } catch (err) {
        console.warn(`${TAG}: could not read ${id}`, err);
      }
    }));
    this._render();
  }

  _calendar(kind) {
    const seen = new Set();
    return list(this._config[kind].entities).flatMap((id) => this._events[id] || [])
      .filter((e) => { const k = `${e.name}${+e.start}`; return !seen.has(k) && seen.add(k); })
      .sort((a, b) => a.start - b.start);
  }

  /* ----- what is going on ----- */
  _collect() {
    const c = this._config, hass = this._hass, now = Date.now(), hidden = this._store();
    const out = { safety: [], openings: [], events: [], chores: [], tomorrow: [], lights: [] };
    const valid = (id) => { const s = hass.states[id]; return s && !['unavailable', 'unknown'].includes(s.state) ? s : null; };
    const item = (kind, key, vars, more = {}) => {
      const o = c[kind];
      const it = {
        kind, key: `${kind}|${key}`, tone: o.tone, icon: o.icon, title: fill(o.title, vars), sub: fill(o.subtitle, vars),
        pill: fill(o.pill, vars), headline: true, entity: vars.entity, ids: [vars.entity].filter(Boolean), ...more
      };
      if (!(hidden[it.key] > now)) out[kind].push(it);
    };
    const since = (s) => {
      const t = new Date(s.last_changed);
      return { time: this._time(t), duration: this._duration(now - t), minutes: Math.round((now - t) / 60000) };
    };

    for (const id of list(c.safety.entities)) {
      const s = valid(id);
      if (s && ['on', 'triggered', 'problem'].includes(s.state)) item('safety', `${id}|${s.last_changed}`, { entity: id, name: this._name(id), ...since(s) });
    }

    const open = list(c.openings.entities).map((id) => [id, valid(id)])
      .filter(([, s]) => s && ['on', 'open', 'opening', 'unlocked'].includes(s.state) && now - new Date(s.last_changed) >= num(c.openings.delay, 5) * 60000)
      .sort((a, b) => new Date(a[1].last_changed) - new Date(b[1].last_changed));
    for (const [id, s] of open) item('openings', `${id}|${s.last_changed}`, { entity: id, name: this._name(id), ...since(s) });
    if (out.openings.length > 1) {
      const all = out.openings, vars = { count: all.length, names: all.map((i) => this._name(i.entity)).join(', ') };
      const t = fill(c.openings.title_many, vars);
      out.openings = [{ ...all[0], title: t, pill: t, sub: vars.names, keys: all.map((i) => i.key), ids: all.map((i) => i.entity) }];
    }

    for (const e of this._calendar('events')) {
      const mins = Math.ceil((e.start - now) / 60000), today = new Date().toDateString() === e.start.toDateString();
      if (e.end <= now || e.allDay) continue;
      const soon = mins <= num(c.events.before, 60);
      if (!soon && !(today && c.events.show_later_today)) continue;
      const vars = { entity: e.id, name: e.name, minutes: mins, time: this._time(e.start), end: this._time(e.end), duration: this._duration(e.start - now) };
      const key = `${e.id}|${+e.start}|${e.name}`;
      item('events', key, vars, { headline: soon, ...(mins <= 0 ? { title: fill(c.events.title_now, vars) } : {}) });
    }

    const done = String(c.chores.done_states).toLowerCase().split(',').map((x) => x.trim()).filter(Boolean);
    for (const id of list(c.chores.entities)) {
      const s = valid(id);
      if (s && done.includes(String(s.state).toLowerCase())) item('chores', `${id}|${s.last_changed}`, { entity: id, name: this._name(id), ...since(s) });
    }

    const [h, m] = String(c.tomorrow.from_time).split(':').map(Number), clock = new Date();
    if (clock.getHours() * 60 + clock.getMinutes() >= (h || 0) * 60 + (m || 0)) {
      const next = new Date(clock); next.setDate(next.getDate() + 1);
      for (const e of this._calendar('tomorrow').filter((x) => x.start.toDateString() === next.toDateString())) {
        const time = e.allDay ? c.tomorrow.all_day : this._time(e.start);
        item('tomorrow', `${e.id}|${+e.start}|${e.name}`, { entity: e.id, name: e.name, time, end: e.allDay ? '' : this._time(e.end) });
      }
    }

    const on = list(c.lights.entities).filter((id) => valid(id)?.state === 'on');
    if (on.length) {
      const people = this._people().map((id) => hass.states[id]).filter(Boolean);
      const away = people.length > 0 && people.every((p) => !['home', 'unavailable', 'unknown'].includes(p.state));
      const vars = { count: on.length, name: this._name(on[0]), names: on.map((id) => this._name(id)).join(', '), entity: on[0] };
      const many = on.length > 1;
      item('lights', on.join(), vars, {
        ids: on, headline: c.lights.as_headline === 'always' || (c.lights.as_headline === 'nobody_home' && away),
        ...(many ? { title: fill(c.lights.title_many, vars), pill: fill(c.lights.pill_many, vars) } : {})
      });
    }
    return list(c.order).flatMap((k) => out[k] || []);
  }

  _sample(kind) {
    const c = this._config, at = (h, m) => this._time(new Date(2026, 0, 1, h, m));
    const data = {
      safety: { name: 'Water leak in the kitchen', time: at(18, 4) },
      openings: { name: 'Back door', duration: this._duration(720000), time: at(18, 10), minutes: 12 },
      events: { name: 'Dentist', minutes: 45, time: at(10, 0), end: at(10, 30), duration: this._duration(2700000) },
      chores: { name: 'Washing', time: at(18, 20) },
      tomorrow: { name: 'Brunch', time: at(11, 0), end: at(13, 0) },
      lights: { count: 4, names: 'Living room, kitchen', name: 'Living room' }
    };
    const make = (k, over) => {
      const o = c[k], v = { ...data[k], ...over }, many = k === 'lights';
      return { kind: k, key: '', tone: o.tone, icon: o.icon, sample: true, headline: true, ids: [],
        title: fill(many ? o.title_many : o.title, v), sub: fill(o.subtitle, v), pill: fill(many ? o.pill_many : o.pill, v) };
    };
    if (kind === 'calm') return [{ ...make('tomorrow'), headline: false }];
    const rest = [make('events', { name: 'Dinner', time: at(19, 30) }), make('chores'), make('lights')].filter((i) => i.kind !== kind);
    return [make(kind), ...rest.map((i) => ({ ...i, headline: false }))];
  }

  _sync() {
    if (!this._hass || !this._config || !this.isConnected) return;
    this._loadCalendars();
    this._render();
  }

  /* ----- actions ----- */
  _moreInfo(entityId) {
    if (entityId) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId } }));
  }

  _go(path) {
    history.pushState(null, '', path);
    window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
  }

  _open(it) {
    if (!it || it.sample) return;
    if (it.kind === 'events' || it.kind === 'tomorrow') this._go('/calendar'); else this._moreInfo(it.entity);
  }

  _press(it) {
    if (!it || it.sample) return;
    const o = this._config[it.kind], keys = it.keys || [it.key];
    const hide = (ms) => { this._store(Object.fromEntries(keys.map((k) => [k, Date.now() + ms]))); this._render(); };
    switch (o.button_action) {
      case 'snooze': return hide(num(o.snooze, 30) * 60000);
      case 'dismiss': {
        const id = it.entity || '';
        if (it.kind === 'chores' && id.startsWith('input_boolean.')) return this._hass.callService('input_boolean', 'turn_off', {}, { entity_id: id });
        return hide(it.kind === 'chores' ? 30 * 86400000 : 2 * 86400000);
      }
      case 'calendar': return this._go('/calendar');
      case 'turn_off': return this._hass.callService('homeassistant', 'turn_off', {}, { entity_id: it.ids });
      case 'custom':
        return this.dispatchEvent(new CustomEvent('hass-action', { bubbles: true, composed: true,
          detail: { config: { entity: it.entity, tap_action: o.custom_action || { action: 'more-info' } }, action: 'tap' } }));
      default: return this._moreInfo(it.entity);
    }
  }

  /* ----- drawing ----- */
  _glass(t, strength, phone) {
    if (strength <= 0) return '';
    const s = strength / 100, w = 23, n = 20;
    const blob = (id, col) => `<radialGradient id="${id}"><stop offset="0" stop-color="${col}"/><stop offset=".62" stop-color="${col}" stop-opacity=".85"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
    let ribs = '', clips = '';
    for (let i = 0; i < n; i++) {
      const x = i * w, d = Math.round(i * 9.65);
      clips += `<clipPath id="k${i}"><rect x="${x}" width="${w + 0.5}" height="268"/></clipPath>`;
      ribs += `<g clip-path="url(#k${i})"><circle cx="${81 + d}" cy="196" r="130" fill="url(#g3)"/><circle cx="${221 + d}" cy="86" r="150" fill="url(#g1)"/><circle cx="${291 + d}" cy="232" r="120" fill="url(#g2)"/><rect x="${x}" width="${w}" height="268" fill="url(#rib)"/></g>`;
    }
    return `<svg class="glass" viewBox="0 0 460 268" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" style="opacity:${(0.2 + 0.8 * s).toFixed(2)};right:${phone ? -165 : 0}px"><defs>${blob('g1', t.a)}${blob('g2', t.b)}${blob('g3', t.c)}<linearGradient id="rib"><stop offset="0" stop-color="#fff" stop-opacity="${(0.13 * s).toFixed(3)}"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${(0.14 * s).toFixed(3)}"/></linearGradient>${clips}</defs>${ribs}</svg>`;
  }

  _render() {
    if (!this._hass || !this._config) return;
    const c = this._config, phone = this._phone;
    const items = c.sample && c.sample !== 'off' ? this._sample(c.sample) : this._collect();
    const top = items.find((i) => i.headline) || null;
    const pills = items.filter((i) => i !== top).slice(0, num(phone ? c.max_pills_phone : c.max_pills, 3));
    const toneSet = TONES[(top || c.calm).tone] || TONES.cranberry;
    const t = (this._hass.themes?.darkMode && toneSet.dark) || toneSet.light;
    const view = {
      phone, t, date: c.show_date ? this._date() : '', title: top ? top.title : c.calm.title, sub: top ? top.sub : c.calm.subtitle,
      button: top ? c[top.kind].button : '', pills: pills.map((p) => [iconFor(p.icon), p.pill]),
      opts: [c.glass, c.glass_phone, c.shadow]
    };
    this._top = top;
    this._pills = pills;
    const key = JSON.stringify(view);
    if (key === this._last) return;
    this._last = key;

    const px = (a, b, d) => num(phone ? a : b, d);
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
      <ha-card class="${phone ? 'phone' : ''}" style="--bg:${t.bg};--pill:${t.pill};${c.shadow ? '' : 'box-shadow:none;'}">
        ${this._glass(t, Math.min(100, Math.max(0, px(c.glass_phone, c.glass, 100))), phone)}
        <div class="top"><p class="date"></p></div>
        <div class="main"><div class="text" role="button" tabindex="0"><h2></h2><p class="sub"></p></div></div>
      </ha-card>`;
    const $ = (q) => this.shadowRoot.querySelector(q);
    if (view.date) $('.date').textContent = view.date; else $('.date').remove();
    pills.forEach((p, i) => {
      const b = document.createElement('button');
      b.className = 'pill';
      const icon = document.createElement('ha-icon');
      icon.setAttribute('icon', iconFor(p.icon));
      const label = document.createElement('span');
      label.textContent = p.pill;
      b.append(icon, label);
      b.addEventListener('click', () => this._open(this._pills[i]));
      $('.top').append(b);
    });
    $('h2').textContent = view.title;
    if (view.sub) $('.sub').textContent = view.sub; else $('.sub').remove();
    const area = $('.text');
    if (top) {
      area.addEventListener('click', () => this._open(this._top));
      area.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this._open(this._top); } });
    } else {
      area.removeAttribute('role');
      area.removeAttribute('tabindex');
    }
    if (view.button) {
      const b = document.createElement('button');
      b.className = 'act';
      b.textContent = view.button;
      b.addEventListener('click', () => this._press(this._top));
      $('.main').append(b);
    }
    this._fit();
  }
}

const CSS = `
  /* As tall as its content, or as tall as what stands beside it, whichever is larger */
  :host { display: block; height: 100%; container-type: inline-size; }
  ha-card {
    position: relative; overflow: hidden; box-sizing: border-box; min-height: max(100%, 248px);
    padding: 26px 28px 28px; border: 0; border-radius: 28px; background: var(--bg); color: #F5F1E8;
    display: flex; flex-direction: column; justify-content: space-between; gap: 24px; transition: background-color .6s;
  }
  .glass { position: absolute; top: 0; width: 460px; height: 100%; pointer-events: none;
    -webkit-mask-image: linear-gradient(to right, transparent, #000 50%); mask-image: linear-gradient(to right, transparent, #000 50%); }
  .top { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  p { margin: 0; }
  .date { margin-right: 10px; font-size: 16px; font-weight: 600; white-space: nowrap; }
  button { border: 0; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
  .pill {
    display: flex; align-items: center; gap: 8px; min-width: 0; max-width: 100%; height: 44px; padding: 0 16px 0 13px;
    border-radius: 22px; background: var(--pill); color: inherit; --mdc-icon-size: 19px;
  }
  .pill span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pill ha-icon { display: flex; flex: none; }
  .main { position: relative; display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; }
  .text { min-width: 0; border-radius: 10px; }
  .text[role] { cursor: pointer; }
  h2 {
    margin: 0; font-size: clamp(32px, 6.6cqi, 50px); line-height: 1.08; font-weight: 700; letter-spacing: -.015em; text-wrap: balance;
    overflow-wrap: anywhere; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;
  }
  .sub { margin-top: 8px; font-size: 18px; line-height: 24px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
  .act { flex: none; height: 48px; padding: 0 22px; border-radius: 24px; background: #F5F1E8; color: #28100C; white-space: nowrap; }
  :focus-visible { outline: 3px solid #F5F1E8; outline-offset: 3px; }
  .phone { padding: 22px 20px 20px; gap: 32px; min-height: 100%; }
  .phone .date { flex: 1 0 100%; }
  .phone .pill { gap: 6px; padding: 0 13px 0 11px; font-size: 14px; }
  .phone .main { flex-direction: column; align-items: flex-start; gap: 16px; }
  @media (prefers-reduced-motion: reduce) { ha-card { transition: none; } }
`;

/* ---------- Bubble Card modules ---------- */
/* Handed to Bubble Card while the page loads, so nobody has to import them by hand.
   Same content as bubble-modules/ in HA-Cranberry-theme. */
const MODULES = {
  "cranberry": {
    "name": "Cranberry",
    "version": "1.0",
    "creator": "liamcamps",
    "description": "Readable text and icon colours on active cards, for the Cranberry theme.",
    "is_global": true,
    "code": "/* A switch-type button that is on: solid cranberry with light text */\n${(() => {\n  const c = this.config;\n  const type = c.button_type || (c.entity ? 'switch' : 'name');\n  if (c.card_type !== 'button' || type !== 'switch') return '';\n  return `\n    .is-on .bubble-background {\n      background-color: var(--cranberry-accent) !important;\n      opacity: 1 !important;\n    }\n    .is-on .bubble-name-container { color: var(--cranberry-on-accent) !important; }\n    .is-on .bubble-icon-container { background-color: var(--cranberry-on-accent) !important; }\n    .is-on .bubble-main-icon { color: var(--cranberry-accent) !important; }\n    .is-on .bubble-sub-button {\n      background-color: rgba(245, 241, 232, 0.16) !important;\n      color: var(--cranberry-on-accent) !important;\n    }\n  `;\n})()}\n/* Other active cards: only the icon gets the colour */\n${(() => {\n  const c = this.config;\n  const slider = c.card_type === 'button' && c.button_type === 'slider';\n  const fills = {\n    climate: ['--cranberry-olive', '--cranberry-on-accent'],\n    cover: ['--cranberry-quail', '--cranberry-on-quail'],\n    'media-player': ['--cranberry-accent', '--cranberry-on-accent']\n  };\n  const f = slider ? fills['media-player'] : fills[c.card_type];\n  if (!f) return '';\n  return `\n    .is-on .bubble-icon-container { background-color: var(${f[0]}) !important; }\n    .is-on .bubble-main-icon { color: var(${f[1]}) !important; }\n    .bubble-color-background { background-color: transparent !important; }\n  `;\n})()}\n/* Dimmer fill, buttons, sensor icons and section titles */\n.bubble-range-fill {\n  background-color: var(--cranberry-fill) !important;\n  opacity: 1 !important;\n}\n.bubble-media-button,\n.bubble-cover-button {\n  background-color: var(--cranberry-sub) !important;\n  color: var(--primary-text-color) !important;\n}\n.bubble-media-button .bubble-media-button-icon,\n.bubble-cover-button .bubble-cover-button-icon {\n  color: inherit !important;\n}\n.is-on .bubble-play-pause-button {\n  background-color: var(--cranberry-accent) !important;\n  color: var(--cranberry-on-accent) !important;\n  --icon-primary-color: var(--cranberry-on-accent);\n}\n${this.config.card_type === 'button' && this.config.button_type === 'state' ? `\n  .is-on .bubble-main-icon { color: var(--primary-text-color) !important; }\n` : ''}\n${this.config.card_type === 'separator' ? `\n  .bubble-container { box-shadow: none !important; }\n` : ''}\n/* The header of a pop-up looks like the card that opened it */\n${(() => {\n  const c = this.config;\n  const on = hass.states[c.entity]?.state === 'on' && (c.button_type || 'switch') === 'switch';\n  if (c.card_type !== 'pop-up' || !on) return '';\n  return `\n    .bubble-header .bubble-background {\n      background-color: var(--cranberry-accent) !important;\n      opacity: 1 !important;\n    }\n    .bubble-header .bubble-name-container { color: var(--cranberry-on-accent) !important; }\n    .bubble-header .bubble-icon-container { background-color: var(--cranberry-on-accent) !important; }\n    .bubble-header .bubble-main-icon { color: var(--cranberry-accent) !important; opacity: 1 !important; }\n    .bubble-header .bubble-sub-button {\n      background-color: rgba(245, 241, 232, 0.16) !important;\n      color: var(--cranberry-on-accent) !important;\n    }\n  `;\n})()}\n"
  },
  "cranberry_tile": {
    "name": "Cranberry tile",
    "version": "1.0",
    "creator": "liamcamps",
    "description": "Turns a button that is two rows high into a square tile, like the four beside the hero.",
    "supported": [
      "button"
    ],
    "editor": [
      {
        "name": "layout",
        "label": "Layout",
        "selector": {
          "select": {
            "mode": "dropdown",
            "options": [
              {
                "label": "Big value on top, name below",
                "value": "value"
              },
              {
                "label": "Icon on top, name and state below",
                "value": "text"
              },
              {
                "label": "Only the buttons on top, name below",
                "value": "people"
              }
            ]
          }
        }
      },
      {
        "name": "colour",
        "label": "Colour",
        "selector": {
          "select": {
            "mode": "dropdown",
            "options": [
              {
                "label": "Canvas",
                "value": "canvas"
              },
              {
                "label": "Quail",
                "value": "weather"
              },
              {
                "label": "Rose",
                "value": "energy"
              },
              {
                "label": "Olive",
                "value": "music"
              }
            ]
          }
        }
      }
    ],
    "code": "${(() => {\n  const o = this.config.cranberry_tile || {};\n  const layout = o.layout || 'value';\n  const colour = ['weather', 'energy', 'music'].includes(o.colour) ? `var(--cranberry-tile-${o.colour})` : 'var(--card-background-color)';\n  const shared = `\n    .bubble-container { background-color: ${colour} !important; border-radius: 28px !important; }\n    .bubble-background { background-color: transparent !important; border-radius: 28px !important; }\n    .bubble-content-container { display: contents !important; }\n    .bubble-icon-container { position: absolute; margin: 0 !important; background: none !important; pointer-events: auto; --mdc-icon-size: 28px; }\n    .bubble-main-icon { color: var(--primary-text-color) !important; opacity: 1 !important; }\n    .bubble-name-container { position: absolute !important; inset: 14px 18px 14px !important; margin: 0 !important; line-height: 1.3; }\n    .bubble-name { font-size: 15px !important; line-height: 20px; font-weight: 600; }\n    .bubble-sub-button-container { position: absolute; top: 12px; margin: 0 !important; padding: 0 !important; }\n  `;\n  if (layout === 'text') return shared + `\n    .bubble-icon-container { top: 11px; left: 12px; }\n    .bubble-name-container { justify-content: flex-end !important; }\n    .bubble-state { font-size: 14px !important; line-height: 19px; opacity: 1; }\n    .bubble-sub-button-container { right: 12px; }\n    .bubble-sub-button { height: 44px !important; min-width: 44px !important; width: 44px; padding: 0 !important; justify-content: center;\n      border-radius: 50% !important; background-color: var(--cranberry-olive) !important; color: var(--cranberry-on-accent) !important; }\n  `;\n  if (layout === 'people') return shared + `\n    .bubble-icon-container { display: none !important; }\n    .bubble-name-container { justify-content: flex-end !important; }\n    .bubble-state { display: none !important; }\n    .bubble-sub-button-container { left: 14px; right: auto; gap: 0 !important; }\n    .bubble-sub-button-group { gap: 0 !important; }\n    .bubble-sub-button { height: 44px !important; min-width: 44px !important; width: 44px; padding: 0 !important; justify-content: center;\n      border-radius: 50% !important; box-shadow: 0 0 0 3px ${colour}; background-color: var(--cranberry-sub) !important; color: var(--primary-text-color) !important; }\n    .bubble-sub-button.background-on { background-color: var(--cranberry-accent) !important; color: var(--cranberry-on-accent) !important; }\n    .bubble-sub-button + .bubble-sub-button { margin-left: -6px !important; }\n  `;\n  return shared + `\n    .bubble-icon-container { top: 11px; right: 12px; }\n    .bubble-name-container { flex-direction: column-reverse !important; justify-content: space-between !important; }\n    .bubble-state { font-size: 32px !important; line-height: 38px; font-weight: 600; letter-spacing: -.01em; opacity: 1; white-space: nowrap !important; }\n  `;\n})()}\n"
  }
};

const giveModules = () => {
  for (const [moduleId, moduleData] of Object.entries(MODULES)) {
    window.dispatchEvent(new CustomEvent('bubble-card-module-updated', { detail: { moduleId, moduleData } }));
  }
};
/* Bubble Card empties its list when it (re)reads its own modules, so offer them again shortly after */
let offers = [];
const offerModules = () => {
  offers.forEach(clearTimeout);
  offers = [0, 300, 1000, 3000, 8000, 16000].map((ms) => setTimeout(giveModules, ms));
};
customElements.whenDefined('bubble-card').then(offerModules);
document.addEventListener('yaml-modules-updated', offerModules);
/* ---------- End of modules ---------- */

if (!customElements.get(TAG)) {
  customElements.define(`${TAG}-editor`, CranberryHeroCardEditor);
  customElements.define(TAG, CranberryHeroCard);
}
window.customCards = window.customCards || [];
if (!window.customCards.some((x) => x.type === TAG)) {
  window.customCards.push({
    type: TAG, name: 'Cranberry hero', preview: true,
    description: 'Shows the most important thing at home right now.',
    documentationURL: 'https://github.com/liamcamps/HA-Cranberry-cards'
  });
}
console.info(`%c ${TAG} ${VERSION} `, 'background:#591E21;color:#F5F1E8;border-radius:4px');
