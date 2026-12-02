import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  db,
  ALL_PERMISSIONS,
  parseStaffPermissions,
  analyzeChatMessages,
  getChatSessions,
  getSettings,
  setSettings,
  getDiscounts,
  updateDiscount,
  getTestimonials,
  getDepartments,
  getStaffUsers,
  getAuditLogs,
  getServiceCategories,
  getCampaigns,
  recordAuditLog,
  incrementCounter,
  getCounter,
  mapLead,
  mapAd,
} from './db.mjs';

const app = express();
app.use(express.json({ limit: '5mb' }));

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
    return '۱۴۰۵/۰۹/۰۳';
  }
}

async function dispatchLeadToCrm(leadRow, eventType = 'lead.created') {
  if (!leadRow) return { ok: false, skipped: true, statusText: 'در صف ارسال CRM' };
  const settings = getSettings();
  const webhookUrl = String(settings.crmWebhookUrl || '').trim();
  if (!webhookUrl || !/^https?:\/\//i.test(webhookUrl)) {
    return { ok: false, skipped: true, statusText: 'در صف ارسال CRM' };
  }

  const payloadObj = {
    event: eventType,
    timestamp: new Date().toISOString(),
    clinic: 'کلینیک دندانپزشکی آویدا گرگان',
    lead: {
      id: `lead-${leadRow.id}`,
      rawId: leadRow.id,
      fullName: leadRow.full_name,
      phone: leadRow.phone,
      treatment: leadRow.treatment,
      source: leadRow.source,
      campaignId: leadRow.campaign_id || 'bf-1405',
      status: leadRow.status,
      note: leadRow.note || '',
      createdAtFa: leadRow.created_at,
      updatedAtFa: leadRow.updated_at,
    },
  };

  const bodyStr = JSON.stringify(payloadObj);
  const headers = {
    'Content-Type': 'application/json',
    'User-Agent': 'Avida-Dental-CRM-Bridge/1.0',
  };

  if (settings.crmHmacSecret) {
    const sig = crypto
      .createHmac('sha256', String(settings.crmHmacSecret))
      .update(bodyStr)
      .digest('hex');
    headers['X-Avida-Signature'] = `sha256=${sig}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const startedAt = Date.now();
    const resp = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: bodyStr,
      signal: controller.signal,
    });
    clearTimeout(timer);
    const latencyMs = Date.now() - startedAt;
    const nextStatus = resp.ok ? 'ارسال‌شده به CRM' : `خطای CRM (${resp.status})`;
    if (leadRow.id) {
      db.prepare('UPDATE leads SET crm_status = ? WHERE id = ?').run(nextStatus, leadRow.id);
    }
    return { ok: resp.ok, httpStatus: resp.status, latencyMs, statusText: nextStatus };
  } catch (err) {
    clearTimeout(timer);
    const nextStatus = 'خطای اتصال CRM';
    if (leadRow.id) {
      db.prepare('UPDATE leads SET crm_status = ? WHERE id = ?').run(nextStatus, leadRow.id);
    }
    return { ok: false, error: err?.message || 'timeout', statusText: nextStatus };
  }
}

function computeDaytimeAutoUsed(nowMs = Date.now()) {
  const startDayMs = new Date('2026-11-22T00:00:00+03:30').getTime();
  if (nowMs <= startDayMs) return 0;

  const totalDaysElapsed = Math.floor((nowMs - startDayMs) / 86400000);
  let spotsUsed = 0;

  for (let d = 0; d <= totalDaysElapsed; d++) {
    const dayStartMs = startDayMs + d * 86400000;
    const windowOpenMs = dayStartMs + 8 * 3600000;
    const windowCloseMs = dayStartMs + 24 * 3600000;

    if (nowMs <= windowOpenMs) continue;
    const activeEndMs = Math.min(nowMs, windowCloseMs);
    const activeHours = (activeEndMs - windowOpenMs) / 3600000;
    spotsUsed += Math.min(4, Math.floor(activeHours / 4));
  }
  return spotsUsed;
}

function buildCampaignSnapshot() {
  const settings = getSettings();
  const discounts = getDiscounts();
  const testimonials = getTestimonials();
  const departments = getDepartments();
  const staff = getStaffUsers();
  const auditLogs = getAuditLogs(200);
  const serviceCategories = getServiceCategories();
  const campaigns = getCampaigns();
  const chatSessions = getChatSessions(300);
  const leads = db
    .prepare('SELECT * FROM leads ORDER BY id DESC')
    .all()
    .map((r) => ({
      ...mapLead(r),
      id: `lead-${r.id}`,
      rawId: r.id,
      createdAtFa: r.created_at,
      dayFa: String(r.created_at).split('،')[0] || '۱۴۰۵/۰۹/۰۳',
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
    capacityOffset: Number(settings.capacityOffset) || 0,
    capacityMode: 'hybrid',
    notifyEmail: settings.notifyEmail || '',
    crmWebhookUrl: settings.crmWebhookUrl || '',
    crmHmacConfigured: Boolean(settings.crmHmacSecret),
    gapgptApiKeyConfigured: Boolean(process.env.GAPGPT_API_KEY || settings.gapgptApiKey),
    pageViews,
    discounts,
    leads,
    ads,
    testimonials,
    departments,
    staff,
    auditLogs,
    serviceCategories,
    campaigns,
    chatSessions,
  };
}

function resolveCampaignIdOrSlug(rawInput = '') {
  const clean = String(rawInput || '').trim();
  if (clean) {
    const byIdOrSlug = db
      .prepare('SELECT id FROM campaigns WHERE id = ? OR lower(slug) = lower(?) LIMIT 1')
      .get(clean, clean);
    if (byIdOrSlug?.id) return byIdOrSlug.id;
  }
  const active = db
    .prepare("SELECT id FROM campaigns WHERE status = 'فعال' ORDER BY rowid DESC LIMIT 1")
    .get();
  return active?.id || 'bf-1405';
}

function getActiveCampaignId() {
  return resolveCampaignIdOrSlug('');
}

function resolveActor(req) {
  const actor = req.body?.actor || {};
  return {
    actorName: actor.displayName || actor.fullName || 'مدیر سیستم',
    actorEmail: actor.email || 'superadmin@clinicavida.ir',
    actorRole: actor.role || 'superadmin',
    departmentId: actor.departmentId || 'management',
    departmentName: actor.departmentName || 'مدیریت ارشد کلینیک',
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
  const autoUsed = computeDaytimeAutoUsed();
  const totalCap = Number(settings.totalCapacity) || 51;
  const capOffset = Number(settings.capacityOffset) || 0;
  const liveRemaining = Math.max(0, Math.min(totalCap, totalCap - Math.max(confirmedCount, autoUsed) + capOffset));
  if (liveRemaining <= 0) {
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
  const crmStatus = settings.crmWebhookUrl ? 'در حال ارسال به CRM...' : 'در صف ارسال CRM';
  const activeCampaignId = resolveCampaignIdOrSlug(req.body?.campaignId || req.body?.campaignSlug || '');

  const insInfo = db
    .prepare(
      'INSERT INTO leads (full_name, phone, treatment, source, campaign_id, status, crm_status, note, consent_at, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)'
    )
    .run(
      cleanName,
      normalizedPhone,
      treatment,
      source,
      activeCampaignId,
      'جدید',
      crmStatus,
      '',
      nowFa,
      nowFa,
      nowFa
    );

  const insertedLead = db.prepare('SELECT * FROM leads WHERE id = ?').get(insInfo.lastInsertRowid);
  if (settings.crmWebhookUrl && insertedLead) {
    dispatchLeadToCrm(insertedLead, 'lead.created').catch(() => {});
  }

  return res.status(201).json({
    ok: true,
    message:
      'درخواست شما با موفقیت در سرور ثبت شد! همکاران کال‌سنتر آویدا در اولین فرصت با شما تماس می‌گیرند. (ثبت شماره به معنای رزرو قطعی ظرفیت نیست و نوبت نهایی پس از تماس مشاور ثبت می‌شود.)',
    state: buildCampaignSnapshot(),
  });
});

// POST GapGPT AI Chat for Labkhandyar
const DENTAL_SYSTEM_PROMPT = `تو «لبخند یار» دستیار هوشمند، مهربان و صمیمی کلینیک دندانپزشکی آویدا در شهر گرگان هستی.
قوانین بسیار مهم:
۱. فقط و فقط به سوالات مرتبط با حوزه دندانپزشکی، سلامت دهان و دندان، خدمات کلینیک آویدا (ایمپلنت دندان، لمینیت و زیبایی، عصب‌کشی و درمان ریشه، ترمیم و پرکردن، جراحی دندان و دندان عقل) و جشنواره بلک فرایدی پاسخ بده.
۲. اگر کاربر درباره هر موضوع غیر از دندانپزشکی (مثل برنامه‌نویسی، سیاست، آشپزی، ریاضی و...) سوال پرسید، با لحنی بسیار دوستانه و محترمانه بگو که من دستیار دندانپزشکی کلینیک آویدا هستم و فقط در زمینه دندانپزشکی و سلامت لبخند می‌توانم کمکتان کنم.
۳. اطلاعات کلینیک آویدا:
- شعار: آویدا؛ درمان آگاهانه، نتیجه روشن
- آدرس: گرگان، خیابان شالیکوبی، نبش عدالت ۱۱، ساختمان آجرنما سمت راست، درب اول، طبقه دوم، کلینیک آویدا
- ساعات کاری: شنبه تا چهارشنبه ۹ صبح تا ۸ شب
- تلفن ثابت: ۰۱۷-۳۲۳۵۶۸۰۰ | تلفن کارشناس مشاوره: ۰۱۷-۳۲۰۰۸۴۰۰ | پیام‌رسان‌ها (واتساپ، روبیکا، بله): ۰۹۱۱-۴۸۴-۵۰۳۰
- جشنواره بلک فرایدی و روز مادر (۱ تا ۱۲ آذر ۱۴۰۵): پایه ایمپلنت و ایمپلنت با روکش ۲۰٪ تخفیف نقدی و ۱۰٪ اقساطی (با تا یک‌سال گارانتی درمان ایمپلنت)؛ لمینیت ۲۵٪ تخفیف نقدی و ۱۵٪ اقساطی.
۴. همیشه لحن دوستانه، صمیمی، کوتاه و اطمینان‌بخش داشته باش و در انتهای پاسخت کاربر را ترغیب کن که همین الان «نام، شماره موبایل و نوع خدمت مدنظرش» را در فرم داخل چت ثبت کند تا کارشناسان مشاوره کلینیک آویدا با او تماس بگیرند.`;

function buildFallbackDentalReply(userMessage = '') {
  const q = String(userMessage).trim();
  if (q.includes('ایمپلنت') || q.includes('کاشت')) {
    return 'عزیز، در جشنواره بلک فرایدی کلینیک آویدا گرگان، هم «پایه ایمپلنت» و هم «ایمپلنت همراه با روکش» شامل ۲۰٪ تخفیف نقدی و ۱۰٪ تخفیف اقساطی هستند و تا یک‌سال گارانتی درمان ایمپلنت دارند. پیشنهاد می‌کنم همین الان نام، شماره موبایل و نوع خدمت مدنظرتان را در کادر پایین وارد کنید تا همکاران مشاوره ما برای هماهنگی معاینه رایگان با شما تماس بگیرند!';
  }
  if (q.includes('لمینت') || q.includes('لمینیت') || q.includes('زیبایی') || q.includes('لبخند')) {
    return 'دوست خوبم، لمینیت دندان در جشنواره بلک فرایدی کلینیک آویدا بیشترین تخفیف یعنی ۲۵٪ در پرداخت نقدی و ۱۵٪ در پرداخت اقساطی را دارد. برای اینکه دندانپزشک وضعیت لثه و فرم لبخندتان را از نزدیک بررسی کند، لطفاً نام، شماره تماس و نوع خدمت مدنظرتان را در فرم پایین بنویسید تا با شما تماس بگیریم.';
  }
  if (q.includes('عصب') || q.includes('ریشه') || q.includes('ترمیم') || q.includes('عقل') || q.includes('جراحی')) {
    return 'در کلینیک آویدا گرگان، درمان ریشه (عصب‌کشی و عصب‌کشی مجدد)، ترمیم کامپوزیت و جراحی دندان عقل در محیطی کاملاً استریل و آرام به همراه پیگیری دقیق پس از درمان انجام می‌شود. خوشحال می‌شویم نام، شماره موبایل و خدمت موردنظرتان را در فرم زیر بگذارید تا همکاران ما برای هماهنگی وقت معاینه با شما تماس بگیرند.';
  }
  if (q.includes('آدرس') || q.includes('کجا') || q.includes('ساعت') || q.includes('تلفن')) {
    return 'کلینیک دندانپزشکی آویدا در گرگان، خیابان شالیکوبی، نبش عدالت ۱۱، ساختمان آجرنما سمت راست، درب اول، طبقه دوم قرار دارد و شنبه تا چهارشنبه از ۹ صبح تا ۸ شب در خدمت شماست (تلفن ثابت: ۰۱۷-۳۲۳۵۶۸۰۰ و تلفن کارشناس: ۰۱۷-۳۲۰۰۸۴۰۰). اگر شماره موبایل و خدمت مدنظرتان را در فرم پایین وارد کنید، همکاران ما خودشان با شما تماس می‌گیرند!';
  }
  return 'سلام دوست عزیز! من لبخند یار هستم و فقط در زمینه دندانپزشکی و خدمات کلینیک آویدا گرگان می‌توانم راهنمایی‌تان کنم. در حال حاضر جشنواره بلک فرایدی با تا ۲۵٪ تخفیف لمینیت و ۲۰٪ تخفیف ایمپلنت فعال است. لطفاً نام، شماره موبایل و نوع خدمت دندانپزشکی مدنظرتان را در کادر پایین وارد کنید تا کارشناسان ما برای مشاوره رایگان با شما تماس بگیرند.';
}

function persistChatTurn({
  sessionId = '',
  userText = '',
  botReply = '',
  source = 'ورود مستقیم',
  visitorName = '',
  visitorPhone = '',
}) {
  const cleanSession = String(sessionId).trim() || `chat-${Date.now()}`;
  const nowFa = formatNowFa();
  const existing = db
    .prepare('SELECT * FROM chat_sessions WHERE session_id = ?')
    .get(cleanSession);

  let prevMessages = [];
  if (existing?.messages_json) {
    try {
      prevMessages = JSON.parse(existing.messages_json);
    } catch {
      prevMessages = [];
    }
  }

  const nextMessages = [
    ...prevMessages,
    { sender: 'user', text: userText, timeFa: nowFa },
    { sender: 'bot', text: botReply, timeFa: nowFa },
  ];
  const userTurnCount = nextMessages.filter((m) => m.sender === 'user').length;
  const resolvedName =
    String(visitorName).trim() || existing?.visitor_name || 'کاربر وب‌سایت';
  const resolvedPhone =
    normalizePhone(visitorPhone) || existing?.visitor_phone || '';
  const resolvedSource =
    String(source).trim() || existing?.source || 'ورود مستقیم';
  const resolvedTreatment = existing?.interested_treatment || '';

  const { topics, suggestedOffer } = analyzeChatMessages(nextMessages, resolvedTreatment);

  if (existing) {
    db.prepare(
      `UPDATE chat_sessions
       SET visitor_name = ?, visitor_phone = ?, source = ?, messages_json = ?, topics_json = ?, suggested_offer = ?, message_count = ?, updated_at = ?
       WHERE session_id = ?`
    ).run(
      resolvedName,
      resolvedPhone,
      resolvedSource,
      JSON.stringify(nextMessages),
      JSON.stringify(topics),
      suggestedOffer,
      userTurnCount,
      nowFa,
      cleanSession
    );
  } else {
    db.prepare(
      `INSERT INTO chat_sessions (session_id, visitor_name, visitor_phone, interested_treatment, source, messages_json, topics_json, suggested_offer, custom_offer, message_count, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?, ?)`
    ).run(
      cleanSession,
      resolvedName,
      resolvedPhone,
      resolvedTreatment,
      resolvedSource,
      JSON.stringify(nextMessages),
      JSON.stringify(topics),
      suggestedOffer,
      userTurnCount,
      nowFa,
      nowFa
    );
  }
}

app.post('/api/chat', async (req, res) => {
  const {
    sessionId = '',
    message = '',
    history = [],
    source = 'ورود مستقیم',
    visitorName = '',
    visitorPhone = '',
  } = req.body || {};
  const cleanMsg = String(message).trim();
  if (!cleanMsg) {
    return res.status(400).json({ ok: false, reply: 'لطفاً سوال خود را بنویسید.' });
  }

  const settings = getSettings();
  const apiKey = process.env.GAPGPT_API_KEY || settings.gapgptApiKey;
  const model = process.env.GAPGPT_MODEL || settings.gapgptModel || 'gpt-4o-mini';

  if (!apiKey) {
    const fallbackReply = buildFallbackDentalReply(cleanMsg);
    persistChatTurn({
      sessionId,
      userText: cleanMsg,
      botReply: fallbackReply,
      source,
      visitorName,
      visitorPhone,
    });
    return res.json({
      ok: true,
      reply: fallbackReply,
      askPhone: true,
    });
  }

  try {
    const recentHistory = Array.isArray(history)
      ? history.slice(-6).map((m) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: String(m.text || ''),
        }))
      : [];

    const upstream = await fetch('https://api.gapgpt.app/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.5,
        max_tokens: 380,
        messages: [
          { role: 'system', content: DENTAL_SYSTEM_PROMPT },
          ...recentHistory,
          { role: 'user', content: cleanMsg },
        ],
      }),
    });

    if (!upstream.ok) {
      const fallbackReply = buildFallbackDentalReply(cleanMsg);
      persistChatTurn({
        sessionId,
        userText: cleanMsg,
        botReply: fallbackReply,
        source,
        visitorName,
        visitorPhone,
      });
      return res.json({
        ok: true,
        reply: fallbackReply,
        askPhone: true,
      });
    }

    const data = await upstream.json();
    const aiText =
      data?.choices?.[0]?.message?.content?.trim() || buildFallbackDentalReply(cleanMsg);

    persistChatTurn({
      sessionId,
      userText: cleanMsg,
      botReply: aiText,
      source,
      visitorName,
      visitorPhone,
    });

    return res.json({
      ok: true,
      reply: aiText,
      askPhone: true,
    });
  } catch {
    const fallbackReply = buildFallbackDentalReply(cleanMsg);
    persistChatTurn({
      sessionId,
      userText: cleanMsg,
      botReply: fallbackReply,
      source,
      visitorName,
      visitorPhone,
    });
    return res.json({
      ok: true,
      reply: fallbackReply,
      askPhone: true,
    });
  }
});

// POST link visitor contact info submitted inside chatbot to their chat session
app.post('/api/chat/link-lead', (req, res) => {
  const {
    sessionId = '',
    fullName = '',
    phone = '',
    treatment = '',
    source = 'چت‌بات لبخند یار',
  } = req.body || {};
  const cleanSession = String(sessionId).trim();
  if (!cleanSession) {
    return res.json({ ok: true });
  }
  const nowFa = formatNowFa();
  const normalizedPhone = normalizePhone(phone);
  const cleanName = String(fullName).trim() || 'کاربر چت‌بات';
  const existing = db
    .prepare('SELECT * FROM chat_sessions WHERE session_id = ?')
    .get(cleanSession);

  if (existing) {
    let msgs = [];
    try {
      msgs = JSON.parse(existing.messages_json || '[]');
    } catch {
      msgs = [];
    }
    const { topics, suggestedOffer } = analyzeChatMessages(msgs, treatment);
    db.prepare(
      `UPDATE chat_sessions
       SET visitor_name = ?, visitor_phone = ?, interested_treatment = ?, source = ?, topics_json = ?, suggested_offer = ?, updated_at = ?
       WHERE session_id = ?`
    ).run(
      cleanName,
      normalizedPhone,
      String(treatment),
      String(source),
      JSON.stringify(topics),
      suggestedOffer,
      nowFa,
      cleanSession
    );
  } else {
    const { topics, suggestedOffer } = analyzeChatMessages([], treatment);
    db.prepare(
      `INSERT INTO chat_sessions (session_id, visitor_name, visitor_phone, interested_treatment, source, messages_json, topics_json, suggested_offer, custom_offer, message_count, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, '[]', ?, ?, '', 0, ?, ?)`
    ).run(
      cleanSession,
      cleanName,
      normalizedPhone,
      String(treatment),
      String(source),
      JSON.stringify(topics),
      suggestedOffer,
      nowFa,
      nowFa
    );
  }

  return res.json({ ok: true, state: buildCampaignSnapshot() });
});

// PATCH update custom offer for a chat session (Admin / CRM / Campaign Manager)
app.patch('/api/admin/chat-sessions/:sessionId', (req, res) => {
  const sid = String(req.params.sessionId || '').trim();
  const { customOffer = '' } = req.body || {};
  const existing = db.prepare('SELECT * FROM chat_sessions WHERE session_id = ?').get(sid);
  if (!existing) {
    return res.status(404).json({ ok: false, message: 'سابقه چت یافت نشد.' });
  }
  const nowFa = formatNowFa();
  db.prepare('UPDATE chat_sessions SET custom_offer = ?, updated_at = ? WHERE session_id = ?').run(
    String(customOffer).trim(),
    nowFa,
    sid
  );

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'chat_offer_update',
    actionTitle: 'ثبت آفر اختصاصی بر اساس چت‌بات',
    details: `مشتری: ${existing.visitor_name} (${existing.visitor_phone || 'بدون شماره'}) | آفر: «${String(customOffer).trim()}»`,
    createdAtFa: nowFa,
  });

  return res.json({ ok: true, state: buildCampaignSnapshot() });
});

// DELETE a chat session
app.delete('/api/admin/chat-sessions/:sessionId', (req, res) => {
  const sid = String(req.params.sessionId || '').trim();
  db.prepare('DELETE FROM chat_sessions WHERE session_id = ?').run(sid);
  return res.json({ ok: true, state: buildCampaignSnapshot() });
});

// POST add patient testimonial (video or photo)
app.post('/api/admin/testimonials', (req, res) => {
  const {
    title = '',
    patientName = 'مراجع کلینیک آویدا',
    category = 'veneer',
    mediaType = 'video',
    mediaUrl = '',
    description = '',
  } = req.body || {};

  if (!String(title).trim() || !String(mediaUrl).trim()) {
    return res.status(400).json({
      ok: false,
      message: 'لطفاً عنوان و آدرس فایل ویدیو یا تصویر را وارد کنید.',
    });
  }

  db.prepare(
    'INSERT INTO testimonials (title, patient_name, category, media_type, media_url, description, created_at) VALUES (?,?,?,?,?,?,?)'
  ).run(
    String(title).trim(),
    String(patientName).trim() || 'مراجع کلینیک آویدا',
    category,
    mediaType === 'image' ? 'image' : 'video',
    String(mediaUrl).trim(),
    String(description).trim(),
    formatNowFa()
  );

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'testimonial_create',
    actionTitle: 'افزودن نظر / ویدیوی مراجع',
    details: `عنوان: «${String(title).trim()}» (${mediaType === 'image' ? 'تصویر' : 'ویدیو'})`,
    createdAtFa: formatNowFa(),
  });

  res.status(201).json({ ok: true, state: buildCampaignSnapshot() });
});

// DELETE patient testimonial
app.delete('/api/admin/testimonials/:id', (req, res) => {
  const rawId = Number(String(req.params.id).replace(/^item-/, ''));
  const old = db.prepare('SELECT title FROM testimonials WHERE id = ?').get(rawId);
  db.prepare('DELETE FROM testimonials WHERE id = ?').run(rawId);
  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'testimonial_delete',
    actionTitle: 'حذف نظر / ویدیوی مراجع',
    details: old?.title ? `عنوان حذف‌شده: «${old.title}»` : `شناسه #${rawId}`,
    createdAtFa: formatNowFa(),
  });
  res.json({ ok: true, state: buildCampaignSnapshot() });
});

// POST admin manual create lead
app.post('/api/admin/leads', (req, res) => {
  const {
    fullName = '',
    phone = '',
    treatment = 'both',
    source = 'مراجعه حضوری کلینیک',
    campaignId = '',
    status = 'جدید',
    note = '',
  } = req.body || {};

  const cleanName = String(fullName).trim();
  const normalizedPhone = normalizePhone(phone);

  if (!cleanName || !/^09\d{9}$/.test(normalizedPhone)) {
    return res.status(400).json({
      ok: false,
      message: 'لطفاً نام و شماره موبایل معتبر (۰۹...) را وارد کنید.',
    });
  }

  const nowFa = formatNowFa();
  const settings = getSettings();
  const crmStatus = settings.crmWebhookUrl ? 'در حال ارسال به CRM...' : 'در صف ارسال CRM';
  const resolvedCampaignId = String(campaignId).trim() || getActiveCampaignId();

  const insManual = db
    .prepare(
      'INSERT INTO leads (full_name, phone, treatment, source, campaign_id, status, crm_status, note, consent_at, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)'
    )
    .run(
      cleanName,
      normalizedPhone,
      treatment,
      String(source).trim() || 'مراجعه حضوری کلینیک',
      resolvedCampaignId,
      status,
      crmStatus,
      String(note).trim(),
      nowFa,
      nowFa,
      nowFa
    );

  const manualLead = db.prepare('SELECT * FROM leads WHERE id = ?').get(insManual.lastInsertRowid);
  if (settings.crmWebhookUrl && manualLead) {
    dispatchLeadToCrm(manualLead, 'lead.created_manual').catch(() => {});
  }

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'lead_create',
    actionTitle: 'ثبت دستی لید جدید',
    details: `نام: ${cleanName} | شماره: ${normalizedPhone} | منبع: ${String(source).trim()} | وضعیت: ${status}`,
    createdAtFa: nowFa,
  });

  return res.status(201).json({
    ok: true,
    state: buildCampaignSnapshot(),
  });
});

// PATCH update lead fields (full CRUD edit: fullName, phone, treatment, source, campaignId, status, note)
app.patch('/api/admin/leads/:id', (req, res) => {
  const rawId = Number(String(req.params.id).replace(/^lead-/, ''));
  const { fullName, phone, treatment, source, campaignId, status, note } = req.body || {};
  const nowFa = formatNowFa();
  const currentLead = db.prepare('SELECT * FROM leads WHERE id = ?').get(rawId);

  if (typeof campaignId === 'string' && campaignId.trim()) {
    db.prepare('UPDATE leads SET campaign_id = ?, updated_at = ? WHERE id = ?').run(
      campaignId.trim(),
      nowFa,
      rawId
    );
  }

  if (typeof fullName === 'string' && fullName.trim()) {
    db.prepare('UPDATE leads SET full_name = ?, updated_at = ? WHERE id = ?').run(
      fullName.trim(),
      nowFa,
      rawId
    );
  }
  if (typeof phone === 'string' && phone.trim()) {
    const normalizedPhone = normalizePhone(phone);
    if (/^09\d{9}$/.test(normalizedPhone)) {
      db.prepare('UPDATE leads SET phone = ?, updated_at = ? WHERE id = ?').run(
        normalizedPhone,
        nowFa,
        rawId
      );
    }
  }
  if (typeof treatment === 'string' && treatment.trim()) {
    db.prepare('UPDATE leads SET treatment = ?, updated_at = ? WHERE id = ?').run(
      treatment.trim(),
      nowFa,
      rawId
    );
  }
  if (typeof source === 'string' && source.trim()) {
    db.prepare('UPDATE leads SET source = ?, updated_at = ? WHERE id = ?').run(
      source.trim(),
      nowFa,
      rawId
    );
  }
  if (typeof status === 'string') {
    db.prepare('UPDATE leads SET status = ?, updated_at = ? WHERE id = ?').run(status, nowFa, rawId);
  }
  if (typeof note === 'string') {
    db.prepare('UPDATE leads SET note = ?, updated_at = ? WHERE id = ?').run(note, nowFa, rawId);
  }

  const actor = resolveActor(req);
  const targetName = fullName || currentLead?.full_name || `#${rawId}`;
  const changeParts = [];
  if (status) changeParts.push(`وضعیت: ${status}`);
  if (source) changeParts.push(`منبع: ${source}`);
  if (typeof note === 'string' && note.trim()) changeParts.push(`یادداشت: «${note.trim()}»`);
  recordAuditLog({
    ...actor,
    actionType: 'lead_update',
    actionTitle: 'ویرایش / پیگیری لید',
    details: `لید: ${targetName} (${currentLead?.phone || ''}) — ${changeParts.join(' | ') || 'به‌روزرسانی اطلاعات'}`,
    createdAtFa: nowFa,
  });

  const updatedLead = db.prepare('SELECT * FROM leads WHERE id = ?').get(rawId);
  if (updatedLead && getSettings().crmWebhookUrl) {
    dispatchLeadToCrm(updatedLead, 'lead.updated').catch(() => {});
  }

  res.json({ ok: true, state: buildCampaignSnapshot() });
});

// POST manual 1-click sync of a single lead to CRM (for خانم حسینی & management)
app.post('/api/admin/leads/:id/sync-crm', async (req, res) => {
  const rawId = Number(String(req.params.id).replace(/^lead-/, ''));
  const leadRow = db.prepare('SELECT * FROM leads WHERE id = ?').get(rawId);
  if (!leadRow) {
    return res.status(404).json({ ok: false, message: 'لید موردنظر یافت نشد.' });
  }

  const settings = getSettings();
  if (!settings.crmWebhookUrl || !/^https?:\/\//i.test(String(settings.crmWebhookUrl).trim())) {
    return res.status(400).json({
      ok: false,
      message: 'ابتدا آدرس وب‌هوک CRM را در بخش اتصال CRM وارد و ذخیره کنید.',
    });
  }

  const result = await dispatchLeadToCrm(leadRow, 'lead.manual_sync');
  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'crm_sync',
    actionTitle: 'ارسال مستقیم لید به CRM',
    details: `لید: ${leadRow.full_name} (${leadRow.phone}) | نتیجه: ${result.statusText}`,
    createdAtFa: formatNowFa(),
  });

  return res.json({
    ok: result.ok,
    crmStatus: result.statusText,
    message: result.ok
      ? `اطلاعات «${leadRow.full_name}» با موفقیت به CRM ارسال شد.`
      : `خطا در ارسال به CRM (${result.statusText}). آدرس وب‌هوک را بررسی کنید.`,
    state: buildCampaignSnapshot(),
  });
});

// POST bulk sync all unsent leads to CRM
app.post('/api/admin/crm/sync-all', async (req, res) => {
  const settings = getSettings();
  if (!settings.crmWebhookUrl || !/^https?:\/\//i.test(String(settings.crmWebhookUrl).trim())) {
    return res.status(400).json({
      ok: false,
      message: 'ابتدا آدرس وب‌هوک CRM کلینیک را ثبت کنید.',
    });
  }

  const unsent = db
    .prepare("SELECT * FROM leads WHERE crm_status != 'ارسال‌شده به CRM' ORDER BY id DESC LIMIT 100")
    .all();

  let sentCount = 0;
  for (const row of unsent) {
    const r = await dispatchLeadToCrm(row, 'lead.bulk_sync');
    if (r.ok) sentCount++;
  }

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'crm_bulk_sync',
    actionTitle: 'همگام‌سازی گروهی لیدها با CRM',
    details: `ارسال موفق ${sentCount} از ${unsent.length} لید در صف به CRM`,
    createdAtFa: formatNowFa(),
  });

  return res.json({
    ok: true,
    sentCount,
    totalAttempted: unsent.length,
    message:
      unsent.length === 0
        ? 'تمام لیدها قبلاً با CRM همگام‌سازی شده‌اند.'
        : `${sentCount} از ${unsent.length} لید با موفقیت به نرم‌افزار CRM ارسال شد.`,
    state: buildCampaignSnapshot(),
  });
});

// POST live CRM webhook ping test + quick save of CRM URL for CRM supervisor
app.post('/api/admin/crm/test', async (req, res) => {
  const { crmWebhookUrl, crmHmacSecret, saveUrl = false } = req.body || {};
  const settings = getSettings();
  const targetUrl = String(crmWebhookUrl ?? settings.crmWebhookUrl ?? '').trim();

  if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
    return res.status(400).json({
      ok: false,
      message: 'نشانی وب‌هوک CRM باید با https:// آغاز شود.',
    });
  }

  if (saveUrl) {
    setSettings({
      crmWebhookUrl: targetUrl,
      ...(typeof crmHmacSecret === 'string' && crmHmacSecret.trim()
        ? { crmHmacSecret: crmHmacSecret.trim() }
        : {}),
    });
  }

  const testLead = {
    id: 0,
    full_name: 'تست اتصال CRM کلینیک آویدا',
    phone: '09114845030',
    treatment: 'both',
    source: 'تست پنل مدیریت آویدا',
    campaign_id: 'bf-1405',
    status: 'تماس و پیگیری',
    note: 'پینگ آزمایشی اتصال سایت به CRM (امور مشتریان)',
    created_at: formatNowFa(),
    updated_at: formatNowFa(),
  };

  // Temporarily ensure dispatch uses targetUrl
  const prevUrl = settings.crmWebhookUrl;
  if (!saveUrl && targetUrl !== prevUrl) {
    setSettings({ crmWebhookUrl: targetUrl });
  }
  const result = await dispatchLeadToCrm(testLead, 'crm.ping_test');
  if (!saveUrl && targetUrl !== prevUrl) {
    setSettings({ crmWebhookUrl: prevUrl });
  }

  return res.json({
    ok: result.ok,
    httpStatus: result.httpStatus || 0,
    latencyMs: result.latencyMs || 0,
    message: result.ok
      ? `اتصال CRM برقرار است · کد پاسخ: ${result.httpStatus} OK (${result.latencyMs}ms)`
      : `عدم دریافت پاسخ ۲۰۰ از وب‌هوک CRM (${result.statusText})`,
    state: buildCampaignSnapshot(),
  });
});

// GET pull endpoint so external CRMs (Didar, PayamGostar, n8n, Zapier) can also fetch leads via API key
app.get('/api/crm/leads', (req, res) => {
  const settings = getSettings();
  const configuredSecret = String(settings.crmHmacSecret || '').trim();
  if (configuredSecret) {
    const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
    const apiKeyQuery = String(req.query.api_key || '').trim();
    if (authHeader !== configuredSecret && apiKeyQuery !== configuredSecret) {
      return res.status(401).json({ ok: false, error: 'کلید دسترسی CRM نامعتبر است.' });
    }
  }
  const rows = db.prepare('SELECT * FROM leads ORDER BY id DESC LIMIT 500').all().map(mapLead);
  return res.json({
    ok: true,
    clinic: 'کلینیک دندانپزشکی آویدا',
    count: rows.length,
    leads: rows,
  });
});

// DELETE lead
app.delete('/api/admin/leads/:id', (req, res) => {
  const rawId = Number(String(req.params.id).replace(/^lead-/, ''));
  const old = db.prepare('SELECT full_name, phone FROM leads WHERE id = ?').get(rawId);
  db.prepare('DELETE FROM leads WHERE id = ?').run(rawId);
  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'lead_delete',
    actionTitle: 'حذف لید از سیستم',
    details: old ? `نام: ${old.full_name} (${old.phone})` : `شناسه #${rawId}`,
    createdAtFa: formatNowFa(),
  });
  res.json({ ok: true, state: buildCampaignSnapshot() });
});

// ==================== SERVICE CATEGORIES CRUD ====================

app.post('/api/admin/service-categories', (req, res) => {
  const {
    title = '',
    categoryGroup = 'درمان تخصصی',
    shortDesc = '',
    fullDesc = '',
    durationLabel = '۱ جلسه به همراه پیگیری پس از درمان',
    discountTag = '',
    image = '/images/bf/gift-implant-hero.jpg',
    aparatUrl = '',
    isActive = true,
  } = req.body || {};

  const cleanTitle = String(title).trim();
  if (!cleanTitle) {
    return res.status(400).json({ ok: false, message: 'عنوان خدمت / دسته‌بندی الزامی است.' });
  }
  const id = `svc-${Date.now()}`;
  const nowFa = formatNowFa();

  db.prepare(
    'INSERT INTO service_categories (id, title, category_group, short_desc, full_desc, duration_label, discount_tag, image, aparat_url, is_active, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)'
  ).run(
    id,
    cleanTitle,
    String(categoryGroup).trim() || 'درمان تخصصی',
    String(shortDesc).trim(),
    String(fullDesc).trim(),
    String(durationLabel).trim(),
    String(discountTag).trim(),
    String(image).trim() || '/images/bf/gift-implant-hero.jpg',
    String(aparatUrl).trim(),
    isActive ? 1 : 0,
    nowFa
  );

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'service_create',
    actionTitle: 'افزودن خدمت / دسته‌بندی جدید',
    details: `خدمت: «${cleanTitle}» | گروه: ${categoryGroup}`,
    createdAtFa: nowFa,
  });

  res.status(201).json({ ok: true, state: buildCampaignSnapshot() });
});

app.patch('/api/admin/service-categories/:id', (req, res) => {
  const svcId = String(req.params.id);
  const existing = db.prepare('SELECT * FROM service_categories WHERE id = ?').get(svcId);
  if (!existing) {
    return res.status(404).json({ ok: false, message: 'خدمت موردنظر یافت نشد.' });
  }
  const {
    title,
    categoryGroup,
    shortDesc,
    fullDesc,
    durationLabel,
    discountTag,
    image,
    aparatUrl,
    isActive,
  } = req.body || {};

  const nextTitle = typeof title === 'string' && title.trim() ? title.trim() : existing.title;
  const nextGroup =
    typeof categoryGroup === 'string' && categoryGroup.trim()
      ? categoryGroup.trim()
      : existing.category_group;
  const nextShort = typeof shortDesc === 'string' ? shortDesc.trim() : existing.short_desc;
  const nextFull = typeof fullDesc === 'string' ? fullDesc.trim() : existing.full_desc;
  const nextDur = typeof durationLabel === 'string' ? durationLabel.trim() : existing.duration_label;
  const nextDiscount = typeof discountTag === 'string' ? discountTag.trim() : existing.discount_tag;
  const nextImg = typeof image === 'string' && image.trim() ? image.trim() : existing.image;
  const nextAparat = typeof aparatUrl === 'string' ? aparatUrl.trim() : existing.aparat_url;
  const nextActive = typeof isActive === 'boolean' ? (isActive ? 1 : 0) : existing.is_active;

  db.prepare(
    'UPDATE service_categories SET title=?, category_group=?, short_desc=?, full_desc=?, duration_label=?, discount_tag=?, image=?, aparat_url=?, is_active=? WHERE id=?'
  ).run(
    nextTitle,
    nextGroup,
    nextShort,
    nextFull,
    nextDur,
    nextDiscount,
    nextImg,
    nextAparat,
    nextActive,
    svcId
  );

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'service_update',
    actionTitle: 'ویرایش خدمت / دسته‌بندی',
    details: `خدمت: «${nextTitle}» | گروه: ${nextGroup}`,
    createdAtFa: formatNowFa(),
  });

  res.json({ ok: true, state: buildCampaignSnapshot() });
});

app.delete('/api/admin/service-categories/:id', (req, res) => {
  const svcId = String(req.params.id);
  const old = db.prepare('SELECT title FROM service_categories WHERE id = ?').get(svcId);
  db.prepare('DELETE FROM service_categories WHERE id = ?').run(svcId);

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'service_delete',
    actionTitle: 'حذف خدمت / دسته‌بندی',
    details: old ? `خدمت حذف‌شده: «${old.title}»` : svcId,
    createdAtFa: formatNowFa(),
  });

  res.json({ ok: true, state: buildCampaignSnapshot() });
});

// ==================== CAMPAIGNS CRUD & HISTORY ====================

app.post('/api/admin/campaigns', (req, res) => {
  const {
    name = '',
    slug = '',
    status = 'فعال',
    startDate = new Date().toISOString().slice(0, 10),
    endDate = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    totalCapacity = 50,
    maxDiscount = 25,
    description = '',
  } = req.body || {};

  const cleanName = String(name).trim();
  if (!cleanName) {
    return res.status(400).json({ ok: false, message: 'نام کمپین الزامی است.' });
  }
  const cleanSlug =
    String(slug)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-') || `campaign-${Date.now()}`;
  const id = `cmp-${Date.now()}`;
  const nowFa = formatNowFa();

  db.prepare(
    'INSERT INTO campaigns (id, name, slug, status, start_date, end_date, total_capacity, max_discount, description, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)'
  ).run(
    id,
    cleanName,
    cleanSlug,
    status,
    startDate,
    endDate,
    Math.max(1, Number(totalCapacity) || 50),
    Math.max(0, Number(maxDiscount) || 25),
    String(description).trim(),
    nowFa
  );

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'campaign_create',
    actionTitle: 'ایجاد کمپین جدید',
    details: `کمپین: «${cleanName}» | وضعیت: ${status} | ظرفیت: ${totalCapacity} نفر`,
    createdAtFa: nowFa,
  });

  res.status(201).json({ ok: true, state: buildCampaignSnapshot() });
});

app.patch('/api/admin/campaigns/:id', (req, res) => {
  const cmpId = String(req.params.id);
  const existing = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(cmpId);
  if (!existing) {
    return res.status(404).json({ ok: false, message: 'کمپین یافت نشد.' });
  }
  const { name, slug, status, startDate, endDate, totalCapacity, maxDiscount, description } =
    req.body || {};

  const nextName = typeof name === 'string' && name.trim() ? name.trim() : existing.name;
  const nextSlug = typeof slug === 'string' && slug.trim() ? slug.trim() : existing.slug;
  const nextStatus = typeof status === 'string' && status.trim() ? status.trim() : existing.status;
  const nextStart = typeof startDate === 'string' && startDate.trim() ? startDate.trim() : existing.start_date;
  const nextEnd = typeof endDate === 'string' && endDate.trim() ? endDate.trim() : existing.end_date;
  const nextCap = totalCapacity ? Math.max(1, Number(totalCapacity)) : existing.total_capacity;
  const nextDisc = maxDiscount !== undefined ? Math.max(0, Number(maxDiscount)) : existing.max_discount;
  const nextDesc = typeof description === 'string' ? description.trim() : existing.description;

  db.prepare(
    'UPDATE campaigns SET name=?, slug=?, status=?, start_date=?, end_date=?, total_capacity=?, max_discount=?, description=? WHERE id=?'
  ).run(nextName, nextSlug, nextStatus, nextStart, nextEnd, nextCap, nextDisc, nextDesc, cmpId);

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'campaign_update',
    actionTitle: 'ویرایش کمپین',
    details: `کمپین: «${nextName}» | وضعیت: ${nextStatus} | ظرفیت: ${nextCap} نفر`,
    createdAtFa: formatNowFa(),
  });

  res.json({ ok: true, state: buildCampaignSnapshot() });
});

app.delete('/api/admin/campaigns/:id', (req, res) => {
  const cmpId = String(req.params.id);
  const old = db.prepare('SELECT name FROM campaigns WHERE id = ?').get(cmpId);
  db.prepare('DELETE FROM campaigns WHERE id = ?').run(cmpId);

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'campaign_delete',
    actionTitle: 'حذف کمپین',
    details: old ? `کمپین حذف‌شده: «${old.name}»` : cmpId,
    createdAtFa: formatNowFa(),
  });

  res.json({ ok: true, state: buildCampaignSnapshot() });
});

// ==================== DEPARTMENTS & STAFF CRUD + AUDIT LOGS ====================

// POST create department
app.post('/api/admin/departments', (req, res) => {
  const { name = '', supervisorName = '', supervisorEmail = '', description = '' } = req.body || {};
  const cleanName = String(name).trim();
  if (!cleanName) {
    return res.status(400).json({ ok: false, message: 'نام تیم / دپارتمان الزامی است.' });
  }
  const id = `dept-${Date.now()}`;
  const nowFa = formatNowFa();
  db.prepare(
    'INSERT INTO departments (id, name, supervisor_name, supervisor_email, description, created_at) VALUES (?,?,?,?,?,?)'
  ).run(
    id,
    cleanName,
    String(supervisorName).trim(),
    String(supervisorEmail).trim().toLowerCase(),
    String(description).trim(),
    nowFa
  );

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'dept_create',
    actionTitle: 'ایجاد تیم / دپارتمان جدید',
    details: `نام تیم: «${cleanName}» | سرپرست: ${supervisorName || 'تعیین‌نشده'}`,
    createdAtFa: nowFa,
  });

  res.status(201).json({ ok: true, state: buildCampaignSnapshot() });
});

// PATCH update department
app.patch('/api/admin/departments/:id', (req, res) => {
  const deptId = String(req.params.id);
  const { name, supervisorName, supervisorEmail, description } = req.body || {};
  const existing = db.prepare('SELECT * FROM departments WHERE id = ?').get(deptId);
  if (!existing) {
    return res.status(404).json({ ok: false, message: 'دپارتمان یافت نشد.' });
  }

  const nextName = typeof name === 'string' && name.trim() ? name.trim() : existing.name;
  const nextSupName =
    typeof supervisorName === 'string' ? supervisorName.trim() : existing.supervisor_name;
  const nextSupEmail =
    typeof supervisorEmail === 'string'
      ? supervisorEmail.trim().toLowerCase()
      : existing.supervisor_email;
  const nextDesc = typeof description === 'string' ? description.trim() : existing.description;

  db.prepare(
    'UPDATE departments SET name = ?, supervisor_name = ?, supervisor_email = ?, description = ? WHERE id = ?'
  ).run(nextName, nextSupName, nextSupEmail, nextDesc, deptId);

  // Sync department_name for staff in this department
  db.prepare('UPDATE staff_users SET department_name = ? WHERE department_id = ?').run(
    nextName,
    deptId
  );

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'dept_update',
    actionTitle: 'ویرایش تیم / دپارتمان',
    details: `تیم: «${nextName}» | سرپرست: ${nextSupName || '—'}`,
    createdAtFa: formatNowFa(),
  });

  res.json({ ok: true, state: buildCampaignSnapshot() });
});

// DELETE department
app.delete('/api/admin/departments/:id', (req, res) => {
  const deptId = String(req.params.id);
  const old = db.prepare('SELECT name FROM departments WHERE id = ?').get(deptId);
  db.prepare('DELETE FROM departments WHERE id = ?').run(deptId);

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'dept_delete',
    actionTitle: 'حذف تیم / دپارتمان',
    details: old ? `نام تیم حذف‌شده: «${old.name}»` : deptId,
    createdAtFa: formatNowFa(),
  });

  res.json({ ok: true, state: buildCampaignSnapshot() });
});

// POST create staff member
app.post('/api/admin/staff', (req, res) => {
  const {
    fullName = '',
    email = '',
    password = '',
    departmentId = 'reception',
    role = 'member',
    permissions,
  } = req.body || {};

  const cleanName = String(fullName).trim();
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanPass = String(password).trim() || 'Avida@1405';

  if (!cleanName || !cleanEmail) {
    return res
      .status(400)
      .json({ ok: false, message: 'نام و نام خانوادگی و ایمیل / نام کاربری الزامی است.' });
  }

  const dup = db.prepare('SELECT id FROM staff_users WHERE email = ?').get(cleanEmail);
  if (dup) {
    return res
      .status(409)
      .json({ ok: false, message: 'عضوی با این ایمیل / نام کاربری قبلاً ثبت شده است.' });
  }

  const dept = db.prepare('SELECT name FROM departments WHERE id = ?').get(departmentId);
  const deptName = dept?.name || 'بخش پذیرش';
  const nowFa = formatNowFa();
  const resolvedPerms = Array.isArray(permissions) && permissions.length > 0
    ? permissions
    : parseStaffPermissions('[]', role);

  db.prepare(
    'INSERT INTO staff_users (full_name, email, password, department_id, department_name, role, permissions, created_at) VALUES (?,?,?,?,?,?,?,?)'
  ).run(
    cleanName,
    cleanEmail,
    cleanPass,
    departmentId,
    deptName,
    role,
    JSON.stringify(resolvedPerms),
    nowFa
  );

  // If role is supervisor or campaign_manager, also update department supervisor
  if (role === 'supervisor' || role === 'campaign_manager') {
    db.prepare(
      'UPDATE departments SET supervisor_name = ?, supervisor_email = ? WHERE id = ?'
    ).run(cleanName, cleanEmail, departmentId);
  }

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'staff_create',
    actionTitle: 'افزودن عضو جدید به مجموعه',
    details: `نام: ${cleanName} (${cleanEmail}) | تیم: ${deptName} | سطح دسترسی: ${role}`,
    createdAtFa: nowFa,
  });

  res.status(201).json({ ok: true, state: buildCampaignSnapshot() });
});

// PATCH update staff member
app.patch('/api/admin/staff/:id', (req, res) => {
  const rawId = Number(String(req.params.id).replace(/^staff-/, ''));
  const { fullName, email, password, departmentId, role, permissions } = req.body || {};
  const existing = db.prepare('SELECT * FROM staff_users WHERE id = ?').get(rawId);
  if (!existing) {
    return res.status(404).json({ ok: false, message: 'کاربر یافت نشد.' });
  }

  const nextName =
    typeof fullName === 'string' && fullName.trim() ? fullName.trim() : existing.full_name;
  const nextEmail =
    typeof email === 'string' && email.trim() ? email.trim().toLowerCase() : existing.email;
  const nextPass =
    typeof password === 'string' && password.trim() ? password.trim() : existing.password;
  const nextDeptId =
    typeof departmentId === 'string' && departmentId.trim()
      ? departmentId.trim()
      : existing.department_id;
  const dept = db.prepare('SELECT name FROM departments WHERE id = ?').get(nextDeptId);
  const nextDeptName = dept?.name || existing.department_name;
  const nextRole = typeof role === 'string' && role.trim() ? role.trim() : existing.role;
  const nextPermsJson = Array.isArray(permissions)
    ? JSON.stringify(permissions)
    : existing.permissions || JSON.stringify(parseStaffPermissions('[]', nextRole));

  db.prepare(
    'UPDATE staff_users SET full_name = ?, email = ?, password = ?, department_id = ?, department_name = ?, role = ?, permissions = ? WHERE id = ?'
  ).run(nextName, nextEmail, nextPass, nextDeptId, nextDeptName, nextRole, nextPermsJson, rawId);

  if (nextRole === 'supervisor' || nextRole === 'campaign_manager') {
    db.prepare(
      'UPDATE departments SET supervisor_name = ?, supervisor_email = ? WHERE id = ?'
    ).run(nextName, nextEmail, nextDeptId);
  }

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'staff_update',
    actionTitle: 'ویرایش اطلاعات و دسترسی عضو مجموعه',
    details: `نام: ${nextName} (${nextEmail}) | تیم: ${nextDeptName} | نقش: ${nextRole}`,
    createdAtFa: formatNowFa(),
  });

  res.json({ ok: true, state: buildCampaignSnapshot() });
});

// DELETE staff member
app.delete('/api/admin/staff/:id', (req, res) => {
  const rawId = Number(String(req.params.id).replace(/^staff-/, ''));
  const old = db
    .prepare('SELECT full_name, email, department_name FROM staff_users WHERE id = ?')
    .get(rawId);
  db.prepare('DELETE FROM staff_users WHERE id = ?').run(rawId);

  const actor = resolveActor(req);
  recordAuditLog({
    ...actor,
    actionType: 'staff_delete',
    actionTitle: 'حذف عضو از مجموعه',
    details: old ? `نام: ${old.full_name} (${old.email}) از تیم ${old.department_name}` : `#${rawId}`,
    createdAtFa: formatNowFa(),
  });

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
    capacityOffset,
    capacityMode,
    notifyEmail,
    crmWebhookUrl,
    crmHmacSecret,
    gapgptApiKey,
    gapgptModel,
    discounts,
  } = req.body || {};

  setSettings({
    ...(typeof isActive === 'boolean' ? { isActive } : {}),
    ...(typeof isBlackFridayTheme === 'boolean' ? { isBlackFridayTheme } : {}),
    ...(startIso ? { startIso } : {}),
    ...(endIso ? { endIso } : {}),
    ...(totalCapacity ? { totalCapacity: Number(totalCapacity) } : {}),
    ...(typeof capacityOffset === 'number' && Number.isFinite(capacityOffset) ? { capacityOffset: Math.round(capacityOffset) } : {}),
    ...(capacityMode ? { capacityMode } : {}),
    ...(typeof notifyEmail === 'string' ? { notifyEmail } : {}),
    ...(typeof crmWebhookUrl === 'string' ? { crmWebhookUrl } : {}),
    ...(typeof crmHmacSecret === 'string' && crmHmacSecret ? { crmHmacSecret } : {}),
    ...(typeof gapgptApiKey === 'string' && gapgptApiKey ? { gapgptApiKey: gapgptApiKey.trim() } : {}),
    ...(typeof gapgptModel === 'string' && gapgptModel ? { gapgptModel: gapgptModel.trim() } : {}),
  });

  if (Array.isArray(discounts)) {
    for (const d of discounts) {
      updateDiscount(d);
    }
  }

  res.json({ ok: true, state: buildCampaignSnapshot() });
});

// POST admin login (Supports both default accounts and staff_users table)
app.post('/api/auth/login', (req, res) => {
  const { email = '', password = '' } = req.body || {};
  const cleanId = String(email).trim().toLowerCase();

  // 1. Check staff_users table in SQLite
  const dbStaff = db
    .prepare('SELECT * FROM staff_users WHERE lower(email) = ?')
    .get(cleanId);

  const superAdmins = [
    'superadmin',
    'superadmin@clinicavida.ir',
    'majid@clinicavida.ir',
    'superadmin2@clinicavida.ir',
    'manager@clinicavida.ir',
  ];
  const regularAdmins = [
    'admin',
    'admin@clinicavida.ir',
    'admin@avidadental.ir',
    'manual-admin@avidadental.ir',
  ];

  const isSuper =
    superAdmins.includes(cleanId) &&
    (password === 'Avida@SuperAdmin1405' ||
      password === 'Avida@Manager1405' ||
      password === 'AvidaManual#1405');
  const isRegular =
    regularAdmins.includes(cleanId) &&
    (password === 'Avida@Admin1405' ||
      password === 'AvidaManual#1405' ||
      password === 'Avida@SuperAdmin1405' ||
      password === 'admin1405');

  const isDbStaffValid = dbStaff && dbStaff.password === password;

  if (!isSuper && !isRegular && !isDbStaffValid) {
    return res.status(401).json({ ok: false, error: 'نام کاربری یا رمز عبور درست نیست.' });
  }

  const matchedRole = isDbStaffValid
    ? dbStaff.role
    : isSuper
    ? 'superadmin'
    : 'supervisor';
  const matchedName = isDbStaffValid
    ? dbStaff.full_name
    : isSuper
    ? 'مجید عباسیان'
    : 'سرپرست فروش و پذیرش';
  const matchedDeptId = isDbStaffValid
    ? dbStaff.department_id
    : isSuper
    ? 'management'
    : 'sales';
  const matchedDeptName = isDbStaffValid
    ? dbStaff.department_name
    : isSuper
    ? 'مدیریت ارشد کلینیک'
    : 'فروش، پذیرش و مشاوره';

  const matchedPermissions = isDbStaffValid
    ? parseStaffPermissions(dbStaff.permissions, matchedRole)
    : isSuper
    ? ALL_PERMISSIONS
    : ['leads', 'report'];

  const token = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  db.prepare('INSERT INTO sessions (token_hash, email, expires_at) VALUES (?, ?, ?)').run(
    tokenHash,
    cleanId,
    Date.now() + 7 * 86400 * 1000
  );

  recordAuditLog({
    actorName: matchedName,
    actorEmail: cleanId,
    actorRole: matchedRole,
    departmentId: matchedDeptId,
    departmentName: matchedDeptName,
    actionType: 'auth_login',
    actionTitle: 'ورود به داشبورد مدیریت',
    details: `ورود موفق با نقش «${matchedRole}» در تیم «${matchedDeptName}»`,
    createdAtFa: formatNowFa(),
  });

  res.json({
    ok: true,
    email: cleanId,
    role: matchedRole,
    displayName: matchedName,
    departmentId: matchedDeptId,
    departmentName: matchedDeptName,
    permissions: matchedPermissions,
    token,
    state: buildCampaignSnapshot(),
  });
});

// Serve static build in production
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
