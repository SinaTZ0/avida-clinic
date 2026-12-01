import React, { useState } from 'react';
import { GripVertical, Phone, MessageCircle, Pencil, Trash2, RefreshCw } from 'lucide-react';
import {
  CampaignLead,
  formatLeadSourceFa,
  getLeadSourceBadgeClass,
  LeadStatus,
  TREATMENT_LABELS,
} from '../data/campaignStore';
import { formatFa } from './AnimatedCounter';

interface AdminLeadsKanbanProps {
  leads: CampaignLead[];
  statuses: LeadStatus[];
  canSyncCrm?: boolean;
  onSyncLeadCrm?: (leadId: string) => void;
  onMoveLeadStatus: (leadId: string, nextStatus: LeadStatus) => void;
  onEditLead: (lead: CampaignLead) => void;
  onDeleteLead: (leadId: string) => void;
}

const COLUMN_ACCENTS: Record<LeadStatus, { dot: string; border: string; headerBg: string }> = {
  جدید: {
    dot: 'bg-[#38BDF8]',
    border: 'border-[#38BDF8]/35',
    headerBg: 'bg-[#38BDF8]/10',
  },
  'تماس و پیگیری': {
    dot: 'bg-[#EAD8B0]',
    border: 'border-[#EAD8B0]/40',
    headerBg: 'bg-[#EAD8B0]/10',
  },
  'ارجاع به پذیرش': {
    dot: 'bg-[#A855F7]',
    border: 'border-[#A855F7]/35',
    headerBg: 'bg-[#A855F7]/10',
  },
  'رزرو نهایی': {
    dot: 'bg-[#4CB75A]',
    border: 'border-[#4CB75A]/45',
    headerBg: 'bg-[#4CB75A]/15',
  },
  'عدم پاسخ': {
    dot: 'bg-amber-400',
    border: 'border-amber-400/35',
    headerBg: 'bg-amber-500/10',
  },
  انصراف: {
    dot: 'bg-red-400',
    border: 'border-red-400/35',
    headerBg: 'bg-red-500/10',
  },
};

export const AdminLeadsKanban: React.FC<AdminLeadsKanbanProps> = ({
  leads,
  statuses,
  canSyncCrm = false,
  onSyncLeadCrm,
  onMoveLeadStatus,
  onEditLead,
  onDeleteLead,
}) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<LeadStatus | null>(null);

  return (
    <div className="mt-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#D8CCBF]/80">
        <span>
          نمای کانبان (ClickUp): کارت هر لید را بکشید (Drag &amp; Drop) و در ستون وضعیت جدید رها کنید تا بلافاصله در سرور ذخیره شود.
        </span>
        <span className="font-bold text-[#EAD8B0]">
          مجموع لیدهای فیلترشده: {formatFa(leads.length)} مورد
        </span>
      </div>

      <div className="flex gap-3.5 overflow-x-auto pb-4">
        {statuses.map((status) => {
          const colLeads = leads.filter((l) => l.status === status);
          const accent = COLUMN_ACCENTS[status];
          const isDropTarget = dragOverStatus === status;

          return (
            <div
              key={status}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverStatus !== status) setDragOverStatus(status);
              }}
              onDragLeave={() => {
                if (dragOverStatus === status) setDragOverStatus(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const leadId = e.dataTransfer.getData('text/plain') || draggingId;
                setDragOverStatus(null);
                setDraggingId(null);
                if (leadId) {
                  const found = leads.find((l) => l.id === leadId);
                  if (found && found.status !== status) {
                    onMoveLeadStatus(leadId, status);
                  }
                }
              }}
              className={`flex min-h-[420px] w-[280px] shrink-0 flex-col rounded-2xl border transition-all ${
                isDropTarget
                  ? 'border-[#4CB75A] bg-[#4CB75A]/10 ring-2 ring-[#4CB75A]/30'
                  : 'border-white/10 bg-black/35'
              }`}
            >
              {/* Column Header */}
              <div
                className={`flex items-center justify-between rounded-t-2xl border-b border-white/10 px-3.5 py-3 ${accent.headerBg}`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${accent.dot}`} />
                  <span className="text-xs font-bold text-[#F5F0E6]">{status}</span>
                </div>
                <span className="rounded-full border border-white/15 bg-black/40 px-2 py-0.5 text-[11px] font-bold text-[#EAD8B0]">
                  {formatFa(colLeads.length)}
                </span>
              </div>

              {/* Cards Stack */}
              <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-2.5">
                {colLeads.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-white/12 p-4 text-center text-[11px] text-[#D8CCBF]/60">
                    کارت لید را اینجا رها کنید
                  </div>
                ) : (
                  colLeads.map((lead) => {
                    const sourceLabel = formatLeadSourceFa(lead.source);
                    const sourceBadge = getLeadSourceBadgeClass(lead.source);
                    const isDragging = draggingId === lead.id;

                    return (
                      <div
                        key={lead.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', lead.id);
                          e.dataTransfer.effectAllowed = 'move';
                          setDraggingId(lead.id);
                        }}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOverStatus(null);
                        }}
                        className={`cursor-grab rounded-xl border border-white/12 bg-[#161816] p-3 shadow-sm transition active:cursor-grabbing hover:border-[#EAD8B0]/45 ${
                          isDragging ? 'opacity-45 ring-2 ring-[#EAD8B0]' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <GripVertical className="h-3.5 w-3.5 shrink-0 text-[#EAD8B0]/55" />
                            <span className="text-xs font-bold text-[#F5F0E6]">
                              {lead.fullName}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              title="ویرایش"
                              onClick={() => onEditLead(lead)}
                              className="rounded-lg border border-[#EAD8B0]/25 bg-[#EAD8B0]/10 p-1 text-[#EAD8B0] hover:bg-[#EAD8B0] hover:text-[#141712]"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              title="حذف"
                              onClick={() => onDeleteLead(lead.id)}
                              className="rounded-lg border border-red-400/25 bg-red-500/10 p-1 text-red-200 hover:bg-red-500/25"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <a
                            href={`tel:${lead.phone}`}
                            dir="ltr"
                            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-black/40 px-2 py-0.5 text-[11px] font-bold text-[#EAD8B0]"
                          >
                            <Phone className="h-3 w-3" />
                            <span>{lead.phone}</span>
                          </a>
                          <a
                            href={`https://wa.me/98${lead.phone.replace(/^0/, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-md border border-[#4CB75A]/35 bg-[#4CB75A]/15 px-2 py-0.5 text-[10px] font-bold text-[#86EFAC]"
                          >
                            <MessageCircle className="h-2.5 w-2.5" />
                            <span>واتساپ</span>
                          </a>
                        </div>

                        <div className="mt-2 flex flex-wrap gap-1">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${sourceBadge}`}
                          >
                            {sourceLabel}
                          </span>
                          <span className="rounded-md border border-white/10 bg-black/35 px-2 py-0.5 text-[10px] text-[#D8CCBF]">
                            {TREATMENT_LABELS[lead.treatment]?.split('(')[0]?.trim() ||
                              lead.treatment}
                          </span>
                        </div>

                        {lead.note && (
                          <p className="mt-2 line-clamp-2 rounded-lg bg-black/30 px-2 py-1 text-[10px] text-[#D8CCBF]/85">
                            {lead.note}
                          </p>
                        )}

                        <div className="mt-2 flex items-center justify-between gap-1.5">
                          {canSyncCrm && onSyncLeadCrm ? (
                            <button
                              type="button"
                              onClick={() => onSyncLeadCrm(lead.id)}
                              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold transition ${
                                lead.crmStatus === 'ارسال‌شده به CRM'
                                  ? 'border-[#4CB75A]/40 bg-[#4CB75A]/15 text-[#86EFAC]'
                                  : 'border-[#EAD8B0]/35 bg-[#EAD8B0]/10 text-[#EAD8B0] hover:bg-[#EAD8B0] hover:text-[#141712]'
                              }`}
                            >
                              <RefreshCw className="h-2.5 w-2.5" />
                              <span>
                                {lead.crmStatus === 'ارسال‌شده به CRM'
                                  ? 'ارسال‌شده به CRM'
                                  : 'ارسال به CRM'}
                              </span>
                            </button>
                          ) : (
                            <span />
                          )}
                          <span className="text-left text-[10px] text-[#D8CCBF]/55">
                            {lead.createdAtFa}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
