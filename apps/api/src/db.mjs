// SQLite persistence using Node's built-in `node:sqlite` (Node >= 22.13). No native deps.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MONOREPO_ROOT = path.resolve(__dirname, '../../..');
const DATA_DIR = process.env.DATA_DIR || path.join(MONOREPO_ROOT, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new DatabaseSync(path.join(DATA_DIR, 'avida.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

db.exec(`
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS discounts (
  id TEXT PRIMARY KEY,
  sort INTEGER NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  cash_percent INTEGER NOT NULL,
  installment_percent INTEGER NOT NULL,
  base_price_toman INTEGER,
  sample_price_toman INTEGER NOT NULL DEFAULT 0,
  image TEXT NOT NULL DEFAULT '',
  featured INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  treatment TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'ورود مستقیم',
  utm_source TEXT,
  utm_medium TEXT,
  referrer TEXT,
  status TEXT NOT NULL DEFAULT 'جدید',
  crm_status TEXT NOT NULL DEFAULT 'غیرفعال',
  crm_error TEXT,
  note TEXT NOT NULL DEFAULT '',
  consent_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  platform_type TEXT NOT NULL DEFAULT '',
  placement_type TEXT NOT NULL DEFAULT '',
  proposed_budget INTEGER NOT NULL DEFAULT 0,
  actual_spend INTEGER NOT NULL DEFAULT 0,
  schedule TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'پیش‌نویس',
  clicks INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS counters (
  key TEXT PRIMARY KEY,
  value INTEGER NOT NULL DEFAULT 0
);
`);

const DEFAULT_SETTINGS = {
  isActive: true,
  isBlackFridayTheme: true,
  startIso: '2026-11-22T00:00:00+03:30',
  endIso: '2026-12-03T23:59:59+03:30',
  totalCapacity: 51,
  capacityMode: 'hybrid', // 'auto' | 'confirmed' | 'hybrid'
  autoDecrementMinutes: 335,
  notifyEmail: '',
  crmWebhookUrl: '',
  crmHmacSecret: '',
};

const DEFAULT_DISCOUNTS = [
  ['implant-base', 'پایه ایمپلنت', 'کاشت پایه ایمپلنت؛ گزینهٔ درمانی پس از معاینه مشخص می‌شود', 20, 10, 18000000, '/images/bf/gift-implant-hero.jpg', 0],
  ['implant-crown', 'پایه ایمپلنت همراه با روکش', 'درمان کامل کاشت و روکش نهایی با تأیید پزشک', 20, 10, 28000000, '/images/bf/marble-tooth.jpg', 0],
  ['laminate', 'لمینیت', 'طراحی لبخند هماهنگ با فرم چهره', 25, 15, 14000000, '/images/smile-after-768.webp', 1],
];

// Seed once
if (!db.prepare('SELECT 1 FROM settings LIMIT 1').get()) {
  const ins = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) ins.run(k, JSON.stringify(v));
}
if (!db.prepare('SELECT 1 FROM discounts LIMIT 1').get()) {
  const ins = db.prepare(
    'INSERT INTO discounts (id, sort, title, subtitle, cash_percent, installment_percent, sample_price_toman, image, featured) VALUES (?,?,?,?,?,?,?,?,?)'
  );
  DEFAULT_DISCOUNTS.forEach((d, i) => ins.run(d[0], i, d[1], d[2], d[3], d[4], d[5], d[6], d[7]));
}

if (!db.prepare('SELECT 1 FROM leads LIMIT 1').get()) {
  const insLead = db.prepare(
    'INSERT INTO leads (full_name, phone, treatment, source, status, crm_status, note, consent_at, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)'
  );
  const seedLeads = [
    ['سارا احمدی', '09120001001', 'laminate', 'manual-demo-news / banner', 'رزرو نهایی', 'ارسال‌شده به CRM', 'وقت معاینه برای دوشنبه ساعت ۱۶ ثبت شد', '۱۴۰۵/۰۹/۰۲، ۱۸:۵۶'],
    ['امیرحسین رضایی', '09120001002', 'implant-crown', 'gorgan-portal-top / banner', 'رزرو نهایی', 'ارسال‌شده به CRM', 'متقاضی ۲ واحد ایمپلنت؛ شرایط اقساط توضیح داده شد', '۱۴۰۵/۰۹/۰۲، ۱۷:۲۰'],
    ['مریم کاظمی', '09120001003', 'laminate', 'ورود مستقیم', 'ارجاع به پذیرش', 'ارسال‌شده به CRM', 'پرونده اولیه تشکیل شد، منتظر تأیید ساعت حضور', '۱۴۰۵/۰۹/۰۲، ۱۵:۱۰'],
    ['علی محمدی', '09120001004', 'implant-base', 'manual-demo-news / banner', 'تماس و پیگیری', 'ارسال‌شده به CRM', 'نیاز به ارسال عکس OPG در واتساپ', '۱۴۰۵/۰۹/۰۱، ۱۹:۴۵'],
    ['نیلوفر کریمی', '09120001005', 'both', 'instagram-story-bf / social', 'جدید', 'ارسال‌شده به CRM', '', '۱۴۰۵/۰۹/۰۱، ۱۴:۱۲'],
  ];
  for (const l of seedLeads) {
    insLead.run(l[0], l[1], l[2], l[3], l[4], l[5], l[6], l[7], l[7], l[7]);
  }
}

if (!db.prepare('SELECT 1 FROM ads LIMIT 1').get()) {
  const insAd = db.prepare(
    'INSERT INTO ads (name, code, platform_type, placement_type, proposed_budget, actual_spend, schedule, status, clicks, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)'
  );
  const seedAds = [
    ['سایت خبری استان — بنر صفحه اول', 'manual-demo-news', 'پرتال خبری استانی', 'لیدربرد بالای صفحه (۷۲۸×۹۰)', 12000000, 5200000, '۱ تا ۱۲ آذر ۱۴۰۵', 'در حال اجرا', 28],
    ['پرتال جامع شهر — ستون کناری', 'gorgan-portal-top', 'سایت محلی', 'مستطیل میانی (۳۰۰×۲۵۰)', 8000000, 4500000, '۱ تا ۱۰ آذر ۱۴۰۵', 'در حال اجرا', 14],
    ['پیج اینستاگرام سلامت استان', 'instagram-story-bf', 'شبکه اجتماعی', 'استوری و پست مربع (۱۰۸۰×۱۰۸۰)', 5000000, 0, '۳ تا ۱۲ آذر ۱۴۰۵', 'تأیید مدیریت شد', 10],
  ];
  for (const a of seedAds) {
    insAd.run(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], new Date().toISOString());
  }
  incrementCounter('pageViews', 50);
}

export function getSettings() {
  const out = { ...DEFAULT_SETTINGS };
  for (const row of db.prepare('SELECT key, value FROM settings').all()) {
    out[row.key] = JSON.parse(row.value);
  }
  return out;
}

export function setSettings(patch) {
  const up = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );
  for (const [k, v] of Object.entries(patch)) {
    if (k in DEFAULT_SETTINGS) up.run(k, JSON.stringify(v));
  }
}

export function getDiscounts() {
  return db
    .prepare('SELECT * FROM discounts ORDER BY sort')
    .all()
    .map((r) => ({
      id: r.id,
      title: r.title,
      subtitle: r.subtitle,
      cashPercent: r.cash_percent,
      installmentPercent: r.installment_percent,
      basePriceToman: r.base_price_toman ?? null,
      samplePriceToman: r.sample_price_toman,
      image: r.image,
      featured: Boolean(r.featured),
    }));
}

export function updateDiscount(d) {
  db.prepare(
    'UPDATE discounts SET title = ?, cash_percent = ?, installment_percent = ?, base_price_toman = ? WHERE id = ?'
  ).run(d.title, d.cashPercent, d.installmentPercent, d.basePriceToman ?? null, d.id);
}

export function incrementCounter(key, by = 1) {
  db.prepare(
    'INSERT INTO counters (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = value + excluded.value'
  ).run(key, by);
}

export function getCounter(key) {
  return db.prepare('SELECT value FROM counters WHERE key = ?').get(key)?.value ?? 0;
}

export function mapLead(r) {
  return {
    id: r.id,
    fullName: r.full_name,
    phone: r.phone,
    treatment: r.treatment,
    source: r.source,
    status: r.status,
    crmStatus: r.crm_status,
    crmError: r.crm_error,
    note: r.note,
    createdAt: r.created_at,
  };
}

export function mapAd(r) {
  return {
    id: r.id,
    name: r.name,
    code: r.code,
    platformType: r.platform_type,
    placementType: r.placement_type,
    proposedBudget: r.proposed_budget,
    actualSpend: r.actual_spend,
    schedule: r.schedule,
    status: r.status,
    clicks: r.clicks,
  };
}
