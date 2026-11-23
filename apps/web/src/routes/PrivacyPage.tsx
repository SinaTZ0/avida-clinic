import React from 'react';

export const PrivacyPage: React.FC = () => {
  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-10">
      <div className="luxury-glass rounded-3xl p-6 sm:p-8">
        <span className="text-xs font-semibold text-[#EAD8B0]">حریم خصوصی</span>
        <h1 className="mt-1 text-2xl font-bold text-[#F5F0E6]">سیاست حفظ اطلاعات مراجعین</h1>
        <p className="mt-4 text-sm leading-loose text-[#D8CCBF]">
          اطلاعات تماس ثبت‌شده در فرم‌های مشاوره کلینیک دندانپزشکی آویدا صرفاً برای هماهنگی وقت
          معاینه و ارائه توضیحات طرح درمان استفاده می‌شود و در اختیار اشخاص ثالث قرار نمی‌گیرد.
        </p>
      </div>
    </main>
  );
};
