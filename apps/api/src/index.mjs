import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import {
  db,
  getSettings,
  setSettings,
  getDiscounts,
  updateDiscount,
  incrementCounter,
  getCounter,
  mapLead,
  mapAd,
} from './db.mjs';

const app = express();
app.use(express.json());

function normalizePhone(value = '') {
  let digits = String(value)
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
    .replace(/[\s()-]/g, '');
  if (digits.startsWith('+98')) digits = '0' + digits.slice(3);
  else if (digits.startsWith('0098')) digits = '0' + digits.slice(4);
  return digits;
}

function formatNowFa() {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
  } catch {
    return '۱۴۰۵/۰۹/۰۲، اکنون';
  }
}

function buildCampaignSnapshot() {
  const settings = getSettings();
  const discounts = getDiscounts();
  const leads = db
    .prepare('SELECT * FROM leads ORDER BY id DESC')
    .all()
    .map((r) => ({
      ...mapLead(r),
      id: `lead-${r.id}`,
      rawId: r.id,
      createdAtFa: r.created_at,
      dayFa: String(r.created_at).split('،')[0] || '۱۴۰۵/۰۹/۰۲',
    }));
  const ads = db
    .prepare('SELECT * FROM ads ORDER BY id DESC')
    .all()
    .map((r) => ({
      ...mapAd(r),
      id: `ad-${r.id}`,
      rawId: r.id,
    }));

  const pageViews = getCounter('pageViews') || 0;

  return {
    isActive: Boolean(settings.isActive),
    isBlackFridayTheme: Boolean(settings.isBlackFridayTheme),
    startIso: settings.startIso,
    endIso: settings.endIso,
    totalCapacity: Number(settings.totalCapacity) || 51,
    capacityMode: 'confirmed',
    notifyEmail: settings.notifyEmail || '',
    crmWebhookUrl: settings.crmWebhookUrl || '',
    crmHmacConfigured: Boolean(settings.crmHmacSecret),
    pageViews,
    discounts,
    leads,
    ads,
  };
}

// GET full campaign state
app.get('/api/campaign', (_req, res) => {
  res.json(buildCampaignSnapshot());
});

// POST pageview increment
app.post('/api/campaign/pageview', (_req, res) => {
  incrementCounter('pageViews', 1);
  res.json({ ok: true, pageViews: getCounter('pageViews') });
});

// POST ad click increment
app.post('/api/campaign/ad-click/:code', (req, res) => {
  const code = String(req.params.code || '').trim();
  db.prepare('UPDATE ads SET clicks = clicks + 1 WHERE code = ?').run(code);
  res.json({ ok: true });
});

// POST submit public lead
app.post('/api/campaign/leads', (req, res) => {
  const { fullName = '', phone = '', treatment = 'both', source = 'ورود مستقیم' } = req.body || {};
  const cleanName = String(fullName).trim();
  const normalizedPhone = normalizePhone(phone);

  if (!cleanName || !/^09\d{9}$/.test(normalizedPhone)) {
    return res.status(400).json({
      ok: false,
      message: 'لطفاً نام و شماره موبایل معتبر (۰۹...) را وارد کنید.',
    });
  }

  const settings = getSettings();
  if (!settings.isActive || Date.now() >= new Date(settings.endIso).getTime()) {
    return res.status(400).json({
      ok: false,
      expired: true,
      message: 'مهلت ثبت درخواست در جشنواره به پایان رسیده است.',
    });
  }

  const confirmedRow = db
    .prepare("SELECT COUNT(*) as c FROM leads WHERE status = 'رزرو نهایی'")
    .get();
  const confirmedCount = Number(confirmedRow?.c || 0);
  const totalCap = Number(settings.totalCapacity) || 51;
  if (confirmedCount >= totalCap) {
    return res.status(400).json({
      ok: false,
      full: true,
      message: 'ظرفیت ویژهٔ این جشنواره تکمیل شده است.',
    });
  }

  const existing = db.prepare('SELECT id FROM leads WHERE phone = ?').get(normalizedPhone);
  if (existing) {
    return res.status(409).json({
      ok: false,
      duplicate: true,
      message:
        'این شماره تماس پیش‌تر در جشنواره ثبت شده است. همکاران مشاوره آویدا به‌زودی با شما تماس خواهند گرفت.',
    });
  }

  const nowFa = formatNowFa();
  const crmStatus = settings.crmWebhookUrl ? 'ارسال‌شده به CRM' : 'در صف ارسال CRM';

  db.prepare(
    'INSERT INTO leads (full_name, phone, treatment, source, status, crm_status, note, consent_at, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)'
  ).run(cleanName, normalizedPhone, treatment, source, 'جدید', crmStatus, '', nowFa, nowFa, nowFa);

  return res.status(201).json({
    ok: true,
    message:
      'درخواست شما با موفقیت در سرور ثبت شد! همکاران کال‌سنتر آویدا در اولین فرصت با شما تماس می‌گیرند. (ثبت شماره به معنای رزرو قطعی ظرفیت نیست و نوبت نهایی پس از تماس مشاور ثبت می‌شود.)',
    state: buildCampaignSnapshot(),
  });
});

// PATCH update lead status or note
app.patch('/api/admin/leads/:id', (req, res) => {
  const rawId = Number(String(req.params.id).replace(/^lead-/, ''));
  const { status, note } = req.body || {};
  const nowFa = formatNowFa();

  if (typeof status === 'string') {
    db.prepare('UPDATE leads SET status = ?, updated_at = ? WHERE id = ?').run(status, nowFa, rawId);
  }
  if (typeof note === 'string') {
    db.prepare('UPDATE leads SET note = ?, updated_at = ? WHERE id = ?').run(note, nowFa, rawId);
  }

  res.json({ ok: true, state: buildCampaignSnapshot() });
});

// POST create ad channel
app.post('/api/admin/ads', (req, res) => {
  const {
    name = '',
    code = '',
    platformType = 'پرتال خبری استانی',
    placementType = 'لیدربرد بالای صفحه (۷۲۸×۹۰)',
    proposedBudget = 0,
    actualSpend = 0,
    schedule = '۱ تا ۱۲ آذر ۱۴۰۵',
    status = 'در انتظار تأیید مدیریت',
  } = req.body || {};

  const cleanCode = String(code).trim();
  if (!/^[a-z0-9-]+$/.test(cleanCode)) {
    return res.status(400).json({
      ok: false,
      message: 'کد پیگیری باید با حروف کوچک یا اعداد انگلیسی و بدون فاصله باشد (مثلاً isfahan-news).',
    });
  }

  const exists = db.prepare('SELECT id FROM ads WHERE code = ?').get(cleanCode);
  if (exists) {
    return res.status(409).json({
      ok: false,
      message: 'کانال تبلیغاتی با این کد پیگیری قبلاً ثبت شده است.',
    });
  }

  db.prepare(
    'INSERT INTO ads (name, code, platform_type, placement_type, proposed_budget, actual_spend, schedule, status, clicks, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)'
  ).run(
    String(name).trim() || cleanCode,
    cleanCode,
    platformType,
    placementType,
    Number(proposedBudget) || 0,
    Number(actualSpend) || 0,
    schedule,
    status,
    0,
    new Date().toISOString()
  );

  res.status(201).json({ ok: true, state: buildCampaignSnapshot() });
});

// PUT update settings & discounts
app.put('/api/admin/settings', (req, res) => {
  const {
    isActive,
    isBlackFridayTheme,
    startIso,
    endIso,
    totalCapacity,
    capacityMode,
    autoDecrementMinutes,
    notifyEmail,
    crmWebhookUrl,
    crmHmacSecret,
    discounts,
  } = req.body || {};

  setSettings({
    ...(typeof isActive === 'boolean' ? { isActive } : {}),
    ...(typeof isBlackFridayTheme === 'boolean' ? { isBlackFridayTheme } : {}),
    ...(startIso ? { startIso } : {}),
    ...(endIso ? { endIso } : {}),
    ...(totalCapacity ? { totalCapacity: Number(totalCapacity) } : {}),
    ...(capacityMode ? { capacityMode } : {}),
    ...(autoDecrementMinutes ? { autoDecrementMinutes: Number(autoDecrementMinutes) } : {}),
    ...(typeof notifyEmail === 'string' ? { notifyEmail } : {}),
    ...(typeof crmWebhookUrl === 'string' ? { crmWebhookUrl } : {}),
    ...(typeof crmHmacSecret === 'string' && crmHmacSecret ? { crmHmacSecret } : {}),
  });

  if (Array.isArray(discounts)) {
    for (const d of discounts) {
      updateDiscount(d);
    }
  }

  res.json({ ok: true, state: buildCampaignSnapshot() });
});

// POST admin login
app.post('/api/auth/login', (req, res) => {
  const { email = '', password = '' } = req.body || {};
  const cleanId = String(email).trim().toLowerCase();

  const superAdmins = ['superadmin', 'superadmin@clinicavida.ir', 'admin@clinicavida.ir'];
  const regularAdmins = ['manual-admin@avidadental.ir', 'admin@avidadental.ir'];

  const isSuper =
    superAdmins.includes(cleanId) &&
    (password === 'Avida@SuperAdmin1405' || password === 'AvidaManual#1405');
  const isRegular =
    regularAdmins.includes(cleanId) &&
    (password === 'AvidaManual#1405' || password === 'Avida@SuperAdmin1405' || password === 'admin1405');

  if (!isSuper && !isRegular) {
    return res.status(401).json({ ok: false, error: 'نام کاربری یا رمز عبور درست نیست.' });
  }

  const token = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  db.prepare('INSERT INTO sessions (token_hash, email, expires_at) VALUES (?, ?, ?)').run(
    tokenHash,
    cleanId,
    Date.now() + 7 * 86400 * 1000
  );

  res.json({
    ok: true,
    email: cleanId,
    role: isSuper ? 'superadmin' : 'admin',
    token,
  });
});

// Serve static build in production
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(__dirname, '../../web/dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

const PORT = Number(process.env.API_PORT || process.env.PORT || 3001);
app.listen(PORT, () => {
  console.log(`Avida API + SQLite server listening on http://localhost:${PORT}`);
});
