/**
 * Reproducible runtime visual + WCAG 2.2 AA audit for /dashboard (isolated synthetic API).
 *
 * Usage:
 *   pnpm build
 *   npx next start -p 3008 &
 *   node scripts/runtime-dashboard-qa.mjs
 *   # stop the server when done
 *
 * Note: This script intercepts API requests with synthetic data (page.route) to avoid
 * connecting to remote Neon/production databases. It does NOT exercise real PostgreSQL.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('@playwright/test');

const BASE_URL = process.env.QA_BASE_URL ?? 'http://localhost:3008';
const OUT_DIR = path.resolve(process.cwd(), 'docs/design-pilot/evidence/runtime');
fs.mkdirSync(OUT_DIR, { recursive: true });

const syntheticUser = {
  id: 'qa-synthetic-user-01',
  email: 'qa.synthetic@example.invalid',
  fullName: 'Carlos Mendoza',
  isAdmin: false,
  createdAt: '2026-01-10T10:00:00.000Z',
};

const syntheticProfile = {
  sex: 'male',
  age: 34,
  heightCm: 178,
  weightKg: 76,
  targetWeightKg: 74,
  timeframeWeeks: 12,
  trainingDaysPerWeek: 4,
  trainingGoal: 'muscle_gain',
  preferredTrainingEnvironment: 'gym',
  experienceLevel: 'intermediate',
  limitations: [],
  onboardingCompletedAt: '2026-02-01T10:00:00.000Z',
  remindersEnabled: true,
  reminderTime: '20:00',
  reminderWorkout: true,
  reminderNutrition: true,
  reminderWeeklyReview: false,
  reminderReactivation: true,
};

const syntheticProgress = {
  stats: {
    totalWorkouts: 24,
    workoutsThisWeek: 3,
    workoutsThisMonth: 11,
    avgDuration: 2880,
    personalRecords: [
      { exercise_id: 'ex-1', exercise_name: 'Sentadilla con barra', max_weight: 100, date: '2026-12-20T00:00:00.000Z' },
      { exercise_id: 'ex-2', exercise_name: 'Press de banca', max_weight: 77.5, date: '2026-12-18T00:00:00.000Z' },
      { exercise_id: 'ex-3', exercise_name: 'Peso muerto rumano', max_weight: 95, date: '2026-12-14T00:00:00.000Z' },
    ],
  },
  insights: {
    weeklyTarget: 4,
    adherenceRate: 0.75,
    nutritionConsistencyRate: 0.71,
    stagnationRisk: 'low',
  },
};

const syntheticWorkouts = [
  {
    id: 'w-01',
    name: 'Fuerza Tren Superior',
    description: 'Empuje horizontal, tracción vertical y estabilidad escapular.',
    difficulty: 'intermediate',
    estimatedDuration: 45,
    exercises: [],
    createdAt: '2026-12-28T08:00:00.000Z',
    explanation: {
      summary: 'Tu recuperación reciente permite mantener la progresión de volumen en tracción horizontal.',
      reasons: [
        'Completaste las repeticiones objetivo con RIR 2 en la última sesión.',
        'Tu equilibrio empuje/tracción se beneficia de una serie adicional de espalda.',
      ],
      signals: [
        { label: 'Fatiga', value: 'low' },
        { label: 'Volumen', value: 'optimal' },
        { label: 'Sueño', value: '7.5h' },
      ],
      adjustment: '+1 serie de Remo con mancuerna (10-12 reps)',
      nextBestAction: { label: 'Abrir entrenamiento', href: '/workouts/w-01/start' },
    },
  },
];

const syntheticNudges = {
  nudges: [
    {
      id: 'nudge-weekly-1',
      kind: 'workout',
      priority: 'medium',
      href: '/workouts/w-01/start',
      context: { workoutsLast7Days: 3, weeklyTarget: 4 },
    },
  ],
};

const syntheticNutritionSummary = {
  period: 'day',
  logCount: 3,
  totals: { calories: 1840, protein: 132, carbs: 190, fat: 58 },
};

const syntheticMealPlans = [
  { id: 'mp-01', name: 'Plan Equilibrado', createdAt: '2026-12-20T08:00:00.000Z', explanation: null },
];

async function installMocks(page) {
  await page.route('**/api/**', async (route) => {
    const req = route.request();
    const p = new URL(req.url()).pathname;
    if (p.startsWith('/api/csp-report') || p.startsWith('/api/logs')) {
      return route.fulfill({ status: 204, body: '' });
    }
    const headers = {
      'content-type': 'application/json',
      'access-control-allow-origin': BASE_URL,
      'access-control-allow-credentials': 'true',
      'access-control-allow-headers': 'authorization,content-type,idempotency-key',
      'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers, body: '' });
    const json = (data) => route.fulfill({ status: 200, headers, body: JSON.stringify(data) });

    if (p.endsWith('/auth/me')) return json(syntheticUser);
    if (p.endsWith('/profile')) return json(syntheticProfile);
    if (p.endsWith('/progress/complete')) return json(syntheticProgress);
    if (p.endsWith('/progress/stats')) return json(syntheticProgress.stats);
    if (p.endsWith('/workouts')) return json(syntheticWorkouts);
    if (p.endsWith('/engagement/nudges')) return json(syntheticNudges);
    if (p.includes('/nutrition/summary')) return json(syntheticNutritionSummary);
    if (p.endsWith('/nutrition/meal-plans')) return json(syntheticMealPlans);
    if (p.endsWith('/events') || p.includes('/track')) return json({ ok: true });
    return json({});
  });
}

async function auditPage(page) {
  return page.evaluate(() => {
    const parse = (s) => {
      const m = s && s.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i);
      if (!m) return null;
      return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
    };
    const blend = (fg, bg) => ({
      r: fg.r * fg.a + bg.r * (1 - fg.a),
      g: fg.g * fg.a + bg.g * (1 - fg.a),
      b: fg.b * fg.a + bg.b * (1 - fg.a),
      a: 1,
    });
    const relLum = ({ r, g, b }) => {
      const c = [r, g, b].map((v) => {
        const x = v / 255;
        return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const contrast = (c1, c2) => {
      const l1 = relLum(c1);
      const l2 = relLum(c2);
      return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
    };
    const effectiveBg = (el) => {
      const layers = [];
      let cur = el;
      while (cur && cur.nodeType === 1) {
        const c = parse(getComputedStyle(cur).backgroundColor);
        if (c && c.a > 0) {
          layers.push(c);
          if (c.a >= 0.999) break;
        }
        cur = cur.parentElement;
      }
      let bg = document.documentElement.classList.contains('dark')
        ? { r: 26, g: 28, b: 43, a: 1 }
        : { r: 255, g: 255, b: 255, a: 1 };
      for (let i = layers.length - 1; i >= 0; i--) bg = blend(layers[i], bg);
      return bg;
    };
    const checkContrast = (selector, label) => {
      const el = document.querySelector(selector);
      if (!el) return { label, found: false };
      const cs = getComputedStyle(el);
      const fg = parse(cs.color);
      const bg = effectiveBg(el);
      const ratio = fg && bg ? contrast(blend(fg, bg), bg) : null;
      return {
        label,
        found: true,
        text: (el.textContent || '').trim().slice(0, 40),
        fg: cs.color,
        bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})`,
        ratio,
      };
    };

    const interactiveEls = Array.from(document.querySelectorAll('main a, main button, header button, nav a, nav button'))
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
      });
    const smallTargets = interactiveEls
      .filter((el) => el.getBoundingClientRect().height < 43.5)
      .map((el) => ({
        tag: el.tagName,
        text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30),
        h: Math.round(el.getBoundingClientRect().height),
      }));

    return {
      theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      scrollWidth: document.documentElement.scrollWidth,
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      headings: {
        h1: document.querySelectorAll('h1').length,
        h2: document.querySelectorAll('h2').length,
      },
      navs: Array.from(document.querySelectorAll('nav')).map((n) => n.getAttribute('aria-label')),
      ariaCurrent: document.querySelectorAll('[aria-current="page"]').length,
      ariaPressed: document.querySelectorAll('button[aria-pressed]').length,
      timeLabel: Boolean(document.querySelector('label[for="reminder-time"]') && document.getElementById('reminder-time')),
      smallTargetsCount: smallTargets.length,
      smallTargets,
      contrasts: [
        checkContrast('h1', 'Header h1'),
        checkContrast('main h2', 'Hero h2'),
        checkContrast('nav a[aria-current="page"]', 'Active nav link'),
        checkContrast('main a[href="/workouts/w-01/start"]', 'Primary hero CTA'),
        checkContrast('button[aria-pressed="true"] span[data-slot="badge"]', 'Active reminder badge'),
      ],
    };
  });
}

const matrix = [
  { w: 1440, h: 900 },
  { w: 768, h: 1024 },
  { w: 390, h: 844 },
  { w: 375, h: 812 },
];

const results = [];
const failedRequests = [];
const consoleErrors = [];
const cspWarnings = [];
const browser = await chromium.launch({ headless: true });

try {
  for (const theme of ['light', 'dark']) {
    for (const vp of matrix) {
      const context = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
      const page = await context.newPage();
      await installMocks(page);

      page.on('response', (res) => {
        if (res.status() >= 400) {
          failedRequests.push({ theme, vp: `${vp.w}x${vp.h}`, status: res.status(), url: res.url() });
        }
      });
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          const text = msg.text();
          if (text.includes('Content Security Policy')) {
            cspWarnings.push({ theme, vp: `${vp.w}x${vp.h}`, text });
          } else {
            consoleErrors.push({ theme, vp: `${vp.w}x${vp.h}`, text });
          }
        }
      });

      await page.addInitScript(({ theme }) => {
        localStorage.setItem('accessToken', 'mock-dev-access-token');
        localStorage.setItem('anclora-cookie-consent-v1', JSON.stringify({
          necessary: true, analytics: false, marketing: false, updatedAt: new Date().toISOString(), version: 'v1',
        }));
        localStorage.setItem('theme', theme);
        localStorage.setItem('anclora-impulso-theme', theme);
        localStorage.setItem('language', 'es');
        document.documentElement.classList.toggle('dark', theme === 'dark');
      }, { theme });

      await page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle' });
      await page.evaluate((t) => {
        document.documentElement.classList.toggle('dark', t === 'dark');
        document.documentElement.style.colorScheme = t;
      }, theme);
      await page.waitForTimeout(400);

      const fileName = `dashboard-${theme}-${vp.w}x${vp.h}.png`;
      await page.screenshot({ path: path.join(OUT_DIR, fileName), fullPage: false });

      const audit = await auditPage(page);
      results.push({ file: fileName, ...audit });

      if (vp.w === 1440 && theme === 'light') {
        await page.keyboard.press('Tab');
        const firstFocus = await page.evaluate(() => ({
          tag: document.activeElement?.tagName,
          label: (document.activeElement?.textContent || document.activeElement?.getAttribute('aria-label') || '').trim().slice(0, 40),
        }));

        const toggleBtn = page.locator('button[aria-pressed]').first();
        await toggleBtn.focus();
        const toggleBefore = await toggleBtn.getAttribute('aria-pressed');
        await page.keyboard.press('Space');
        const toggleAfterSpace = await toggleBtn.getAttribute('aria-pressed');

        // Radix DropdownMenu language selector: wait for actual state transitions, not fixed short sleep.
        const langTrigger = page.locator('header button[aria-haspopup="menu"]').first();
        await langTrigger.focus();
        await page.keyboard.press('Enter');
        const menu = page.locator('[role="menu"]');
        await menu.waitFor({ state: 'visible', timeout: 3000 });
        const menuOpened = await menu.isVisible();
        const triggerStateOpen = await langTrigger.getAttribute('data-state');
        await page.keyboard.press('Escape');
        await menu.waitFor({ state: 'hidden', timeout: 3000 });
        const menuClosedAfterEsc = !(await menu.isVisible());
        const triggerStateClosed = await langTrigger.getAttribute('data-state');
        const focusReturnedToTrigger = await langTrigger.evaluate((el) => document.activeElement === el);
        await page.keyboard.press('Tab');
        const focusAfterTab = await page.evaluate(() => ({
          tag: document.activeElement?.tagName,
          testId: document.activeElement?.getAttribute('data-testid') || null,
        }));

        results[results.length - 1].keyboard = {
          firstFocus,
          toggleBefore,
          toggleAfterSpace,
          menuOpened,
          triggerStateOpen,
          menuClosedAfterEsc,
          triggerStateClosed,
          focusReturnedToTrigger,
          focusAfterTab,
        };
      }

      await context.close();
    }
  }
} finally {
  await browser.close();
}

const report = {
  apiMode: 'synthetic-mock (page.route)',
  baseUrl: BASE_URL,
  results,
  failedRequests,
  consoleErrors,
  cspWarningsCount: cspWarnings.length,
};
fs.writeFileSync(path.join(OUT_DIR, 'runtime-audit-results.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  views: results.length,
  overflowCount: results.filter((r) => r.overflow).length,
  failedRequests: [...new Set(failedRequests.map((r) => `${r.status} ${r.url}`))],
  consoleErrorsCount: consoleErrors.length,
  cspWarningsCount: cspWarnings.length,
  keyboard: results.find((r) => r.keyboard)?.keyboard,
}, null, 2));
