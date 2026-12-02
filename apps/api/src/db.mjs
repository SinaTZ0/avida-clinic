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
CREATE TABLE IF NOT EXISTS service_categories (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category_group TEXT NOT NULL DEFAULT 'درمان تخصصی',
  short_desc TEXT NOT NULL DEFAULT '',
  full_desc TEXT NOT NULL DEFAULT '',
  duration_label TEXT NOT NULL DEFAULT '',
  discount_tag TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '/images/bf/gift-implant-hero.jpg',
  aparat_url TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'فعال',
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  total_capacity INTEGER NOT NULL DEFAULT 51,
  max_discount INTEGER NOT NULL DEFAULT 25,
  description TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS chat_sessions (
  session_id TEXT PRIMARY KEY,
  visitor_name TEXT NOT NULL DEFAULT 'کاربر وب‌سایت',
  visitor_phone TEXT NOT NULL DEFAULT '',
  interested_treatment TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'ورود مستقیم',
  messages_json TEXT NOT NULL DEFAULT '[]',
  topics_json TEXT NOT NULL DEFAULT '[]',
  suggested_offer TEXT NOT NULL DEFAULT '',
  custom_offer TEXT NOT NULL DEFAULT '',
  message_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
`);

// Safe migration: add campaign_id column to existing leads table if missing
try {
  db.exec("ALTER TABLE leads ADD COLUMN campaign_id TEXT NOT NULL DEFAULT 'bf-1405'");
} catch {
  // Column already exists
}

// Safe migration: add permissions JSON column to existing staff_users table if missing
try {
  db.exec("ALTER TABLE staff_users ADD COLUMN permissions TEXT NOT NULL DEFAULT '[]'");
} catch {
  // Column already exists
}

const DEFAULT_SETTINGS = {
  isActive: true,
  isBlackFridayTheme: true,
  startIso: '2026-11-22T08:00:00+03:30',
  endIso: '2026-12-03T23:59:59+03:30',
  totalCapacity: 51,
  capacityOffset: 0,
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

export const ALL_PERMISSIONS = [
  'leads',
  'chats',
  'campaigns',
  'services',
  'services_manage',
  'team',
  'testimonials',
  'ads',
  'report',
  'settings',
  'live_campaign',
  'pricing_edit',
  'crm_sync',
];

const REQUIRED_DEPARTMENTS = [
  [
    'management',
    'بخش مدیریت',
    'خانم کردی',
    'kordi@clinicavida.ir',
    'مدیریت کل کمپین‌ها، قیمت‌ها، پرسنل، لاگ عملکرد، هوش مصنوعی و اتصال CRM کلینیک آویدا',
    'آذر ۱۴۰۵',
  ],
  [
    'content',
    'بخش تولید محتوا',
    'خانم مرتضوی',
    'mortazavi@clinicavida.ir',
    'سرپرستی تولید محتوا، مدیریت کمپین، خدمات، نمونه‌کارهای ویدیویی آپارات و بنرهای تبلیغاتی (۱ سرپرست و ۲ کارشناس)',
    'آذر ۱۴۰۵',
  ],
  [
    'crm',
    'امور مشتریان، تماس و CRM',
    'خانم حسینی',
    'hosseini@clinicavida.ir',
    'بخش ۵ تماس و پیگیری مشاور، مدیریت بورد لیدها و همگام‌سازی مستقیم با نرم‌افزار CRM کلینیک',
    'آذر ۱۴۰۵',
  ],
  [
    'reception',
    'بخش پذیرش',
    'خانم سید النگی و خانم تیموری',
    'seyedalangi@clinicavida.ir',
    'هماهنگی نوبت معاینه حضوری، پذیرش مراجعین ارجاع‌شده و ثبت رزرو نهایی درمان',
    'آذر ۱۴۰۵',
  ],
];

const upsertDeptStmt = db.prepare(`
  INSERT INTO departments (id, name, supervisor_name, supervisor_email, description, created_at)
  VALUES (?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    name = CASE WHEN departments.name IN ('مدیریت ارشد کلینیک', 'تولید محتوا و شبکه‌های اجتماعی') THEN excluded.name ELSE departments.name END,
    supervisor_name = CASE WHEN departments.supervisor_name IN ('مجید عباسیان', 'سرپرست فروش و پذیرش', '') THEN excluded.supervisor_name ELSE departments.supervisor_name END,
    supervisor_email = CASE WHEN departments.supervisor_email IN ('manager@clinicavida.ir', 'admin@clinicavida.ir', '') THEN excluded.supervisor_email ELSE departments.supervisor_email END,
    description = CASE WHEN departments.description = '' THEN excluded.description ELSE departments.description END
`);
for (const d of REQUIRED_DEPARTMENTS) {
  upsertDeptStmt.run(...d);
}

const REQUIRED_STAFF_ACCOUNTS = [
  {
    fullName: 'سوپرادمین کلینیک آویدا',
    email: 'superadmin@clinicavida.ir',
    password: 'Avida@SuperAdmin1405',
    departmentId: 'management',
    departmentName: 'بخش مدیریت',
    role: 'superadmin',
    permissions: ALL_PERMISSIONS,
  },
  {
    fullName: 'خانم کردی',
    email: 'kordi@clinicavida.ir',
    password: 'Avida@Kordi1405',
    departmentId: 'management',
    departmentName: 'بخش مدیریت',
    role: 'superadmin',
    permissions: ALL_PERMISSIONS,
  },
  {
    fullName: 'خانم مرتضوی',
    email: 'mortazavi@clinicavida.ir',
    password: 'Avida@Mortazavi1405',
    departmentId: 'content',
    departmentName: 'بخش تولید محتوا',
    role: 'campaign_manager',
    permissions: [
      'leads',
      'chats',
      'campaigns',
      'services',
      'services_manage',
      'team',
      'testimonials',
      'ads',
      'report',
      'settings',
      'live_campaign',
      'pricing_edit',
    ],
  },
  {
    fullName: 'آقای عباسیان',
    email: 'abbasian@clinicavida.ir',
    password: 'Avida@Abbasian1405',
    departmentId: 'content',
    departmentName: 'بخش تولید محتوا',
    role: 'member',
    permissions: ['chats', 'services', 'testimonials', 'ads', 'report'],
  },
  {
    fullName: 'خانم ذورقی',
    email: 'zoraghi@clinicavida.ir',
    password: 'Avida@Zoraghi1405',
    departmentId: 'content',
    departmentName: 'بخش تولید محتوا',
    role: 'member',
    permissions: ['chats', 'ads', 'report'],
  },
  {
    fullName: 'خانم حسینی',
    email: 'hosseini@clinicavida.ir',
    password: 'Avida@Hosseini1405',
    departmentId: 'crm',
    departmentName: 'امور مشتریان، تماس و CRM',
    role: 'supervisor',
    permissions: ['leads', 'chats', 'report', 'crm_sync'],
  },
  {
    fullName: 'خانم سید النگی',
    email: 'seyedalangi@clinicavida.ir',
    password: 'Avida@Alangi1405',
    departmentId: 'reception',
    departmentName: 'بخش پذیرش',
    role: 'member',
    permissions: ['leads', 'report'],
  },
  {
    fullName: 'خانم تیموری',
    email: 'teymouri@clinicavida.ir',
    password: 'Avida@Teymouri1405',
    departmentId: 'reception',
    departmentName: 'بخش پذیرش',
    role: 'member',
    permissions: ['leads', 'report'],
  },
];

const insStaffIgnore = db.prepare(
  'INSERT OR IGNORE INTO staff_users (full_name, email, password, department_id, department_name, role, permissions, created_at) VALUES (?,?,?,?,?,?,?,?)'
);
const updEmptyStaffPerms = db.prepare(
  "UPDATE staff_users SET permissions = ?, role = ?, department_id = ?, department_name = ? WHERE lower(email) = ? AND (permissions IS NULL OR permissions = '[]' OR permissions = '')"
);
for (const acc of REQUIRED_STAFF_ACCOUNTS) {
  const permJson = JSON.stringify(acc.permissions);
  insStaffIgnore.run(
    acc.fullName,
    acc.email,
    acc.password,
    acc.departmentId,
    acc.departmentName,
    acc.role,
    permJson,
    'آذر ۱۴۰۵'
  );
  updEmptyStaffPerms.run(
    permJson,
    acc.role,
    acc.departmentId,
    acc.departmentName,
    acc.email.toLowerCase()
  );
}

// One-time idempotent migrations (tracked in settings table so SuperAdmin manual edits from the panel are NEVER overwritten on restart!)
if (!db.prepare("SELECT 1 FROM settings WHERE key = 'perm_migration_chats_v1'").get()) {
  const ensureChatPermEmails = [
    'superadmin@clinicavida.ir',
    'kordi@clinicavida.ir',
    'mortazavi@clinicavida.ir',
    'hosseini@clinicavida.ir',
    'abbasian@clinicavida.ir',
    'zoraghi@clinicavida.ir',
  ];
  for (const em of ensureChatPermEmails) {
    const row = db.prepare('SELECT id, permissions FROM staff_users WHERE lower(email) = ?').get(em);
    if (row) {
      try {
        const arr = JSON.parse(row.permissions || '[]');
        if (Array.isArray(arr) && !arr.includes('chats')) {
          arr.push('chats');
          db.prepare('UPDATE staff_users SET permissions = ? WHERE id = ?').run(
            JSON.stringify(arr),
            row.id
          );
        }
      } catch {
        // ignore
      }
    }
  }
  db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('perm_migration_chats_v1', 'true')").run();
}

if (!db.prepare("SELECT 1 FROM settings WHERE key = 'perm_migration_mortazavi_settings_v1'").get()) {
  const mRow = db
    .prepare("SELECT id, permissions FROM staff_users WHERE lower(email) = 'mortazavi@clinicavida.ir'")
    .get();
  if (mRow) {
    try {
      const arr = JSON.parse(mRow.permissions || '[]');
      if (Array.isArray(arr) && !arr.includes('settings')) {
        arr.push('settings');
        db.prepare('UPDATE staff_users SET permissions = ? WHERE id = ?').run(
          JSON.stringify(arr),
          mRow.id
        );
      }
    } catch {
      // ignore
    }
  }
  db.prepare(
    "INSERT OR IGNORE INTO settings (key, value) VALUES ('perm_migration_mortazavi_settings_v1', 'true')"
  ).run();
}

if (!db.prepare('SELECT 1 FROM service_categories LIMIT 1').get()) {
  const insSvc = db.prepare(
    'INSERT INTO service_categories (id, title, category_group, short_desc, full_desc, duration_label, discount_tag, image, aparat_url, is_active, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)'
  );
  insSvc.run(
    'implant',
    'ایمپلنت دندان',
    'ایمپلنت و جراحی',
    'کاشت دائمی با برندهای معتبر و تا یک‌سال گارانتی درمان',
    'ایمپلنت دندان جایگزین استاندارد و ماندگار برای دندان‌های از دست رفته است. انتخاب نوع پایه و طرح درمان پس از معاینه تخصصی انجام می‌شود.',
    'جراحی پایه در ۱ جلسه به همراه پیگیری پس از جراحی',
    '۲۰٪ تخفیف',
    '/images/bf/gift-implant-hero.jpg',
    '',
    1,
    'آذر ۱۴۰۵'
  );
  insSvc.run(
    'veneer',
    'لمینیت و زیبایی',
    'زیبایی و اصلاح طرح لبخند',
    'طراحی لبخند سرامیکی طبیعی و ظریف',
    'لمینیت سرامیکی پوسته‌ای ظریف، مقاوم و همرنگ دندان برای اصلاح فرم، رنگ و فاصله‌های دندانی با حفظ حداکثری بافت دندان.',
    '۲ تا ۳ جلسه پس از تأیید طرح لبخند به همراه پیگیری پس از درمان',
    '۲۵٪ تخفیف',
    '/images/smile-after-768.webp',
    '',
    1,
    'آذر ۱۴۰۵'
  );
  insSvc.run(
    'root-canal',
    'درمان ریشه (عصب‌کشی)',
    'درمان‌های عمومی و ریشه',
    'عصب‌کشی دقیق و حفظ دندان طبیعی',
    'درمان ریشه (عصب‌کشی و عصب‌کشی مجدد) با هدف حفظ دندان طبیعی و رفع عفونت با تجهیزات مدرن و پیگیری پس از درمان.',
    '۱ تا ۲ جلسه بسته به تعداد کانال‌ها به همراه پیگیری پس از درمان',
    '',
    '/images/bf/marble-tooth.jpg',
    '',
    1,
    'آذر ۱۴۰۵'
  );
  insSvc.run(
    'filling',
    'ترمیم و پرکردن دندان',
    'درمان‌های عمومی و ریشه',
    'ترمیم کامپوزیت همرنگ و بازسازی دندان',
    'ترمیم پوسیدگی‌ها و شکستگی‌های دندانی با کامپوزیت‌های همرنگ دندان و حفظ حداکثر بافت سالم.',
    '۱ جلسه (۳۰ تا ۴۵ دقیقه) به همراه پیگیری پس از درمان',
    '',
    '/images/bf/dentist-specialist.jpg',
    '',
    1,
    'آذر ۱۴۰۵'
  );
  insSvc.run(
    'surgery',
    'جراحی دندان عقل',
    'ایمپلنت و جراحی',
    'جراحی کم‌تهاجمی دندان‌های نهفته و نیمه‌نهفته',
    'کشیدن و جراحی دندان‌های عقل نهفته و نیمه‌نهفته پس از بررسی عکس کلی از فک (OPG) با تکنیک‌های کم‌تهاجمی.',
    '۱ جلسه به همراه پیگیری پس از جراحی',
    '',
    '/images/hero-treatment-room-1280.webp',
    '',
    1,
    'آذر ۱۴۰۵'
  );
}

if (!db.prepare('SELECT 1 FROM campaigns LIMIT 1').get()) {
  db.prepare(
    'INSERT INTO campaigns (id, name, slug, status, start_date, end_date, total_capacity, max_discount, description, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)'
  ).run(
    'bf-1405',
    'جشنواره بلک فرایدی و روز مادر (آذر ۱۴۰۵)',
    'black-friday-1405',
    'فعال',
    '2026-11-22',
    '2026-12-03',
    51,
    25,
    'جشنواره ویژه ایمپلنت (۲۰٪ نقدی / ۱۰٪ اقساطی) و لمینیت (۲۵٪ نقدی / ۱۵٪ اقساطی) با ظرفیت ۵۱ نفر',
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
    campaignId: r.campaign_id || 'bf-1405',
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

export function parseStaffPermissions(rawPermissions, role = 'member') {
  try {
    const parsed = JSON.parse(rawPermissions || '[]');
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // ignore invalid JSON
  }
  if (role === 'superadmin') return ALL_PERMISSIONS;
  if (role === 'campaign_manager') {
    return [
      'leads',
      'campaigns',
      'services',
      'services_manage',
      'team',
      'testimonials',
      'ads',
      'report',
      'live_campaign',
      'pricing_edit',
    ];
  }
  if (role === 'supervisor') return ['leads', 'team', 'report', 'crm_sync'];
  return ['leads', 'report'];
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
      permissions: parseStaffPermissions(r.permissions, r.role),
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

export function getServiceCategories() {
  return db
    .prepare('SELECT * FROM service_categories ORDER BY created_at ASC')
    .all()
    .map((r) => ({
      id: r.id,
      title: r.title,
      categoryGroup: r.category_group,
      shortDesc: r.short_desc,
      fullDesc: r.full_desc,
      durationLabel: r.duration_label,
      discountTag: r.discount_tag,
      image: r.image,
      aparatUrl: r.aparat_url || '',
      isActive: Boolean(r.is_active),
      createdAtFa: r.created_at,
    }));
}

export function getCampaigns() {
  return db
    .prepare('SELECT * FROM campaigns ORDER BY rowid DESC')
    .all()
    .map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      status: r.status,
      startDate: r.start_date,
      endDate: r.end_date,
      totalCapacity: Number(r.total_capacity) || 51,
      maxDiscount: Number(r.max_discount) || 25,
      description: r.description,
      createdAtFa: r.created_at,
    }));
}

export function analyzeChatMessages(messages = [], interestedTreatment = '') {
  const userTexts = messages
    .filter((m) => m.sender === 'user')
    .map((m) => String(m.text || ''))
    .join(' ');

  const topics = [];
  const hasImplant =
    /ایمپلنت|کاشت|پایه|روکش|بی‌دندانی|فک|استخوان/.test(userTexts) ||
    interestedTreatment.includes('implant');
  const hasVeneer =
    /لمینت|لمینیت|زیبایی|لبخند|کامپوزیت|سفید|بلیچینگ|ونیر/.test(userTexts) ||
    interestedTreatment === 'laminate';
  const hasPriceInstallment =
    /قیمت|هزینه|چقدر|تعرفه|قسط|اقساط|چک|تخفیف|شرایط پرداخت|نقد/.test(userTexts);
  const hasRootOrPain =
    /عصب|ریشه|درد|ترمیم|پرکردن|پر کردن|عقل|جراحی|کشیدن|عفونت/.test(userTexts) ||
    ['root-canal', 'filling', 'surgery'].includes(interestedTreatment);
  const hasWarrantyQuality =
    /گارانتی|ضمانت|برند|سوئیس|کره|کیفیت|ماندگاری|عمر|بی‌حسی|ترس/.test(userTexts);
  const hasLocationTime =
    /آدرس|کجا|ساعت|نوبت|وقت|شالیکوبی|گرگان|تلفن|مشاوره|حضوری/.test(userTexts);

  if (hasImplant) topics.push('ایمپلنت و کاشت دندان');
  if (hasVeneer) topics.push('لمینیت و اصلاح طرح لبخند');
  if (hasPriceInstallment) topics.push('قیمت، تخفیف و شرایط اقساط');
  if (hasRootOrPain) topics.push('درمان ریشه، ترمیم و دندان عقل');
  if (hasWarrantyQuality) topics.push('گارانتی، برند و کیفیت درمان');
  if (hasLocationTime) topics.push('نوبت‌دهی، آدرس و ساعت کاری');
  if (topics.length === 0 && userTexts.trim()) topics.push('مشاوره عمومی دندانپزشکی');

  let suggestedOffer =
    'دعوت به معاینه تخصصی رایگان + رزرو سقف تخفیف جشنواره کلینیک آویدا';

  if (hasImplant && hasPriceInstallment) {
    suggestedOffer =
      'آفر ایمپلنت اقساطی: ۱۰٪ تخفیف اقساطی (یا ۲۰٪ نقدی) + معاینه و طرح درمان رایگان + ۱ سال گارانتی کتبی';
  } else if (hasImplant) {
    suggestedOffer =
      'پکیج ویژه ایمپلنت آویدا: ۲۰٪ تخفیف نقدی پایه و روکش + ۱ سال گارانتی درمان و پیگیری پس از جراحی';
  } else if (hasVeneer && hasPriceInstallment) {
    suggestedOffer =
      'آفر اصلاح طرح لبخند اقساطی: ۱۵٪ تخفیف اقساطی لمینیت سرامیکی (یا ۲۵٪ نقدی) + مشاوره اختصاصی لبخند';
  } else if (hasVeneer) {
    suggestedOffer =
      'آفر VIP زیبایی و لمینیت: ۲۵٪ تخفیف نقدی جشنواره + ارزیابی رایگان فرم لبخند و سلامت مینای دندان';
  } else if (hasRootOrPain) {
    suggestedOffer =
      'اولویت نوبت فوری معاینه و بررسی OPG بدون معطلی برای تسکین درد و حفظ دندان طبیعی';
  } else if (hasPriceInstallment) {
    suggestedOffer =
      'معرفی طرح پرداخت منعطف (نقدی تا ۲۵٪ تخفیف / اقساطی تا ۱۵٪ تخفیف) پس از معاینه رایگان اولیه';
  }

  return { topics, suggestedOffer };
}

export function getChatSessions(limit = 300) {
  return db
    .prepare('SELECT * FROM chat_sessions ORDER BY rowid DESC LIMIT ?')
    .all(limit)
    .map((r) => {
      let messages = [];
      let topics = [];
      try {
        messages = JSON.parse(r.messages_json || '[]');
      } catch {
        messages = [];
      }
      try {
        topics = JSON.parse(r.topics_json || '[]');
      } catch {
        topics = [];
      }
      return {
        sessionId: r.session_id,
        visitorName: r.visitor_name,
        visitorPhone: r.visitor_phone,
        interestedTreatment: r.interested_treatment,
        source: r.source,
        messages,
        topics,
        suggestedOffer: r.suggested_offer,
        customOffer: r.custom_offer || '',
        messageCount: Number(r.message_count) || 0,
        createdAtFa: r.created_at,
        updatedAtFa: r.updated_at,
      };
    });
}
