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
CREATE TABLE IF NOT EXISTS testimonials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  patient_name TEXT NOT NULL DEFAULT 'مراجع کلینیک آویدا',
  category TEXT NOT NULL DEFAULT 'veneer',
  media_type TEXT NOT NULL DEFAULT 'video',
  media_url TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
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
CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  supervisor_name TEXT NOT NULL DEFAULT '',
  supervisor_email TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS staff_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  department_id TEXT NOT NULL DEFAULT 'management',
  department_name TEXT NOT NULL DEFAULT 'مدیریت ارشد',
  role TEXT NOT NULL DEFAULT 'member',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_name TEXT NOT NULL,
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL DEFAULT 'admin',
  department_id TEXT NOT NULL DEFAULT 'management',
  department_name TEXT NOT NULL DEFAULT 'مدیریت ارشد',
  action_type TEXT NOT NULL,
  action_title TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
`);

const DEFAULT_SETTINGS = {
  isActive: true,
  isBlackFridayTheme: true,
  startIso: '2026-11-22T08:00:00+03:30',
  endIso: '2026-12-03T23:59:59+03:30',
  totalCapacity: 51,
  capacityMode: 'hybrid',
  notifyEmail: '',
  crmWebhookUrl: '',
  crmHmacSecret: '',
  gapgptApiKey: '',
  gapgptModel: 'gpt-4o-mini',
};

const DEFAULT_DISCOUNTS = [
  ['implant-base', 'پایه ایمپلنت', 'بررسی گزینه درمانی متناسب با وضعیت استخوان فک پس از معاینه', 20, 10, 0, '/images/bf/gift-implant-hero.jpg', 0],
  ['implant-crown', 'پایه ایمپلنت همراه با روکش', 'درمان کامل کاشت و روکش نهایی بر اساس طرح درمان پزشک', 20, 10, 0, '/images/bf/marble-tooth.jpg', 0],
  ['laminate', 'لمینیت', 'طراحی لبخند هماهنگ با فرم چهره پس از ارزیابی سلامت لثه و مینا', 25, 15, 0, '/images/smile-after-768.webp', 1],
];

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

if (!db.prepare('SELECT 1 FROM testimonials LIMIT 1').get()) {
  const insT = db.prepare(
    'INSERT INTO testimonials (title, patient_name, category, media_type, media_url, description, created_at) VALUES (?,?,?,?,?,?,?)'
  );
  insT.run(
    'اصلاح طرح لبخند و لمینیت سرامیکی',
    'مراجع زیبایی کلینیک آویدا',
    'veneer',
    'image',
    '/images/smile-after-1536.webp',
    'طراحی لبخند هماهنگ با فرم چهره با حفظ سلامت لثه و مینای دندان به همراه پیگیری‌های دوره‌ای پس از درمان.',
    'آذر ۱۴۰۵'
  );
  insT.run(
    'کاشت پایه ایمپلنت و روکش نهایی',
    'مراجع ایمپلنت کلینیک آویدا',
    'implant',
    'image',
    '/images/bf/gift-implant-hero.jpg',
    'جایگزینی دندان از دست رفته با پایه ایمپلنت استاندارد، تا یک‌سال گارانتی درمان و پیگیری مستمر پس از جراحی.',
    'آذر ۱۴۰۵'
  );
  insT.run(
    'درمان ریشه و بازسازی تاج دندان',
    'مراجع درمانی کلینیک آویدا',
    'root-filling',
    'image',
    '/images/bf/marble-tooth.jpg',
    'پاکسازی و پلمپ کامل کانال‌های ریشه جهت حفظ دندان طبیعی در محیط آرام و استریل کلینیک آویدا گرگان.',
    'آذر ۱۴۰۵'
  );
}

if (!db.prepare('SELECT 1 FROM departments LIMIT 1').get()) {
  const insD = db.prepare(
    'INSERT INTO departments (id, name, supervisor_name, supervisor_email, description, created_at) VALUES (?,?,?,?,?,?)'
  );
  insD.run(
    'management',
    'مدیریت ارشد کلینیک',
    'مجید عباسیان',
    'superadmin@clinicavida.ir',
    'نظارت کل بر کمپین‌ها، تیم‌ها، گزارش‌های مالی و تنظیمات کلینیک آویدا',
    'آذر ۱۴۰۵'
  );
  insD.run(
    'sales',
    'فروش، پذیرش و مشاوره',
    'سرپرست فروش و پذیرش',
    'admin@clinicavida.ir',
    'پیگیری لیدهای ورودی، هماهنگی نوبت معاینه حضوری و ثبت مراجعین کلینیک',
    'آذر ۱۴۰۵'
  );
  insD.run(
    'content',
    'تولید محتوا و شبکه‌های اجتماعی',
    'مجید عباسیان',
    'manager@clinicavida.ir',
    'مدیریت ویدیوهای رضایت مراجعین، بنرهای تبلیغاتی و لینک‌های اینستاگرام، تلگرام و روبیکا',
    'آذر ۱۴۰۵'
  );
}

if (!db.prepare('SELECT 1 FROM staff_users LIMIT 1').get()) {
  const insS = db.prepare(
    'INSERT INTO staff_users (full_name, email, password, department_id, department_name, role, created_at) VALUES (?,?,?,?,?,?,?)'
  );
  insS.run(
    'مجید عباسیان',
    'superadmin@clinicavida.ir',
    'Avida@SuperAdmin1405',
    'management',
    'مدیریت ارشد کلینیک',
    'superadmin',
    'آذر ۱۴۰۵'
  );
  insS.run(
    'مدیر ارشد کمپین',
    'manager@clinicavida.ir',
    'Avida@Manager1405',
    'content',
    'تولید محتوا و شبکه‌های اجتماعی',
    'superadmin',
    'آذر ۱۴۰۵'
  );
  insS.run(
    'سرپرست فروش و پذیرش',
    'admin@clinicavida.ir',
    'Avida@Admin1405',
    'sales',
    'فروش، پذیرش و مشاوره',
    'supervisor',
    'آذر ۱۴۰۵'
  );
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
      cashPercent: Number(r.cash_percent) > 0 ? Number(r.cash_percent) : 20,
      installmentPercent: Number(r.installment_percent) > 0 ? Number(r.installment_percent) : 10,
      basePriceToman: r.base_price_toman && Number(r.base_price_toman) > 0 ? Number(r.base_price_toman) : null,
      image: r.image,
      featured: Boolean(r.featured),
    }));
}

export function updateDiscount(d) {
  db.prepare(
    'UPDATE discounts SET title = ?, cash_percent = ?, installment_percent = ?, base_price_toman = ? WHERE id = ?'
  ).run(d.title, d.cashPercent, d.installmentPercent, d.basePriceToman ?? null, d.id);
}

export function getTestimonials() {
  return db
    .prepare('SELECT * FROM testimonials ORDER BY id DESC')
    .all()
    .map((r) => ({
      id: `item-${r.id}`,
      rawId: r.id,
      title: r.title,
      patientName: r.patient_name,
      category: r.category,
      mediaType: r.media_type,
      mediaUrl: r.media_url,
      description: r.description,
      createdAtFa: r.created_at,
    }));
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

export function getDepartments() {
  return db
    .prepare('SELECT * FROM departments ORDER BY created_at ASC')
    .all()
    .map((r) => ({
      id: r.id,
      name: r.name,
      supervisorName: r.supervisor_name,
      supervisorEmail: r.supervisor_email,
      description: r.description,
      createdAtFa: r.created_at,
    }));
}

export function getStaffUsers() {
  return db
    .prepare('SELECT * FROM staff_users ORDER BY id ASC')
    .all()
    .map((r) => ({
      id: `staff-${r.id}`,
      rawId: r.id,
      fullName: r.full_name,
      email: r.email,
      departmentId: r.department_id,
      departmentName: r.department_name,
      role: r.role,
      createdAtFa: r.created_at,
    }));
}

export function getAuditLogs(limit = 200) {
  return db
    .prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?')
    .all(limit)
    .map((r) => ({
      id: `log-${r.id}`,
      rawId: r.id,
      actorName: r.actor_name,
      actorEmail: r.actor_email,
      actorRole: r.actor_role,
      departmentId: r.department_id,
      departmentName: r.department_name,
      actionType: r.action_type,
      actionTitle: r.action_title,
      details: r.details,
      createdAtFa: r.created_at,
    }));
}

export function recordAuditLog({
  actorName = 'مدیر سیستم',
  actorEmail = 'superadmin@clinicavida.ir',
  actorRole = 'superadmin',
  departmentId = 'management',
  departmentName = 'مدیریت ارشد کلینیک',
  actionType = 'system',
  actionTitle = '',
  details = '',
  createdAtFa = '',
}) {
  db.prepare(
    'INSERT INTO audit_logs (actor_name, actor_email, actor_role, department_id, department_name, action_type, action_title, details, created_at) VALUES (?,?,?,?,?,?,?,?,?)'
  ).run(
    actorName,
    actorEmail,
    actorRole,
    departmentId,
    departmentName,
    actionType,
    actionTitle,
    details,
    createdAtFa
  );
}
