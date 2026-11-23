export type TreatmentKey = 'implant-base' | 'implant-crown' | 'laminate' | 'both';

export const SHARED_TREATMENT_LABELS: Record<TreatmentKey, string> = {
  'implant-base': 'پایه ایمپلنت',
  'implant-crown': 'پایه ایمپلنت همراه با روکش',
  laminate: 'لمینیت',
  both: 'مشاوره ایمپلنت و لمینیت',
};
