import { ProcessStepSchema, type ProcessStep } from '../schemas/content.ts';

const rawProcess: ProcessStep[] = [
  {
    en: 'Understand',
    ar: 'الفهم',
    descriptionEn: 'Listen to the business, audience and context.',
    descriptionAr: 'نفهم الأعمال والجمهور والسياق.',
  },
  {
    en: 'Define',
    ar: 'التحديد',
    descriptionEn: 'Set a clear strategy and shared objectives.',
    descriptionAr: 'نحدد الاستراتيجية والأهداف المشتركة.',
  },
  {
    en: 'Create',
    ar: 'الإبداع',
    descriptionEn: 'Make the identity, content and digital experience.',
    descriptionAr: 'نبتكر الهوية والمحتوى والتجربة الرقمية.',
  },
  {
    en: 'Connect',
    ar: 'الربط',
    descriptionEn: 'Align channels and customer journeys.',
    descriptionAr: 'نربط القنوات ورحلة العميل.',
  },
  {
    en: 'Improve',
    ar: 'التحسين',
    descriptionEn: 'Measure, learn and refine.',
    descriptionAr: 'نقيس ونتعلم ونحسن.',
  },
];

export const processSteps: readonly ProcessStep[] = rawProcess.map((step) => ProcessStepSchema.parse(step));
