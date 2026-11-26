import { ChannelSchema, type ChannelRecord } from '../schemas/content.ts';

const rawChannels: ChannelRecord[] = [
  {
    id: 'identity',
    en: 'Identity',
    ar: 'الهوية',
    descriptionEn: 'Recognition starts with a coherent visual language.',
    descriptionAr: 'يبدأ التميز بلغة بصرية متسقة.',
  },
  {
    id: 'website',
    en: 'Website',
    ar: 'الموقع الإلكتروني',
    descriptionEn: 'Turn interest into informed action.',
    descriptionAr: 'نحول الاهتمام إلى تفاعل واعٍ.',
  },
  {
    id: 'social',
    en: 'Social',
    ar: 'التواصل الاجتماعي',
    descriptionEn: 'Build familiarity through ongoing conversations.',
    descriptionAr: 'نبني الألفة عبر التواصل المستمر.',
  },
  {
    id: 'media',
    en: 'Media',
    ar: 'الإنتاج الإعلامي',
    descriptionEn: 'Make your people and products tangible.',
    descriptionAr: 'نعرض فريقك ومنتجاتك بصورة ملموسة.',
  },
  {
    id: 'advertising',
    en: 'Advertising',
    ar: 'الإعلان',
    descriptionEn: 'Connect relevant audiences to the right destination.',
    descriptionAr: 'نربط الجمهور المناسب بالوجهة الصحيحة.',
  },
  {
    id: 'print',
    en: 'Communications',
    ar: 'الاتصال المؤسسي',
    descriptionEn: 'Carry the same message into the physical world.',
    descriptionAr: 'ننقل الرسالة نفسها إلى العالم المادي.',
  },
];

export const channels: readonly ChannelRecord[] = rawChannels.map((c) => ChannelSchema.parse(c));
