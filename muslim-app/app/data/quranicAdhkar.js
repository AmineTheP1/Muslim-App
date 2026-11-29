import quranData from '../assets/quran/quran_data.json';

const QURAN_RECITATIONS_CATEGORY = 'آيات وأوراد قرآنية';
const QURAN_DUAS_CATEGORY = 'أدعية قرآنية';
const PROPHETS_DUAS_CATEGORY = 'أدعية الأنبياء';

const surahsByNumber = new Map(
  quranData.surahs.map((surah) => [surah.number, surah])
);

const ayahsByReference = new Map(
  quranData.ayahs.map((ayah) => [
    `${ayah.surahNumber}:${ayah.numberInSurah}`,
    ayah,
  ])
);

/**
 * Builds an adhkar entry from the bundled Quran data.
 *
 * The verse text is never copied into this file or edited here: every item is
 * resolved from quran_data.json so the reader and the adhkar screen use the
 * same local source of truth.
 */
const createQuranEntry = ({
  id,
  title,
  category,
  surahNumber,
  fromAyah,
  toAyah = fromAyah,
}) => {
  const surah = surahsByNumber.get(surahNumber);

  if (!surah) {
    throw new Error(`Unknown surah ${surahNumber} in Quranic adhkar`);
  }

  const ayahs = [];
  for (let numberInSurah = fromAyah; numberInSurah <= toAyah; numberInSurah += 1) {
    const ayah = ayahsByReference.get(`${surahNumber}:${numberInSurah}`);

    if (!ayah) {
      throw new Error(
        `Missing ayah ${surahNumber}:${numberInSurah} in Quranic adhkar`
      );
    }

    ayahs.push(ayah);
  }

  const ayahLabel =
    fromAyah === toAyah
      ? `الآية ${fromAyah}`
      : `الآيات ${fromAyah}–${toAyah}`;

  return {
    id,
    title,
    category,
    count: '1',
    description: '',
    reference: `سورة ${surah.name} · ${ayahLabel}`,
    readerTarget: { surah, highlightGlobalNumber: ayahs[0].number },
    content: ayahs.map((ayah) => ayah.text).join('\n'),
    sourceType: 'quran',
    verseRefs: ayahs.map((ayah) => ({
      surahNumber: ayah.surahNumber,
      numberInSurah: ayah.numberInSurah,
    })),
  };
};

const buildCategory = (category, definitions) =>
  definitions.map((definition) =>
    createQuranEntry({ ...definition, category })
  );

const quranRecitations = buildCategory(QURAN_RECITATIONS_CATEGORY, [
  {
    id: 'quran-recitation-al-fatihah',
    title: 'سورة الفاتحة',
    surahNumber: 1,
    fromAyah: 1,
    toAyah: 7,
  },
  {
    id: 'quran-recitation-ayat-al-kursi',
    title: 'آية الكرسي',
    surahNumber: 2,
    fromAyah: 255,
  },
  {
    id: 'quran-recitation-last-al-baqarah',
    title: 'خواتيم سورة البقرة',
    surahNumber: 2,
    fromAyah: 285,
    toAyah: 286,
  },
  {
    id: 'quran-recitation-last-al-isra',
    title: 'خاتمة سورة الإسراء',
    surahNumber: 17,
    fromAyah: 110,
    toAyah: 111,
  },
  {
    id: 'quran-recitation-last-as-saffat',
    title: 'خاتمة سورة الصافات',
    surahNumber: 37,
    fromAyah: 180,
    toAyah: 182,
  },
  {
    id: 'quran-recitation-last-al-hashr',
    title: 'خواتيم سورة الحشر',
    surahNumber: 59,
    fromAyah: 22,
    toAyah: 24,
  },
  {
    id: 'quran-recitation-al-kafirun',
    title: 'سورة الكافرون',
    surahNumber: 109,
    fromAyah: 1,
    toAyah: 6,
  },
  {
    id: 'quran-recitation-al-ikhlas',
    title: 'سورة الإخلاص',
    surahNumber: 112,
    fromAyah: 1,
    toAyah: 4,
  },
  {
    id: 'quran-recitation-al-falaq',
    title: 'سورة الفلق',
    surahNumber: 113,
    fromAyah: 1,
    toAyah: 5,
  },
  {
    id: 'quran-recitation-an-nas',
    title: 'سورة الناس',
    surahNumber: 114,
    fromAyah: 1,
    toAyah: 6,
  },
]);

const quranDuas = buildCategory(QURAN_DUAS_CATEGORY, [
  {
    id: 'quran-dua-good-in-both-worlds',
    title: 'دعاء خير الدنيا والآخرة',
    surahNumber: 2,
    fromAyah: 201,
  },
  {
    id: 'quran-dua-patience-and-victory',
    title: 'دعاء الصبر والثبات والنصر',
    surahNumber: 2,
    fromAyah: 250,
  },
  {
    id: 'quran-dua-steadfast-hearts',
    title: 'دعاء ثبات القلوب',
    surahNumber: 3,
    fromAyah: 8,
  },
  {
    id: 'quran-dua-forgiveness-and-fire',
    title: 'دعاء المغفرة والوقاية من النار',
    surahNumber: 3,
    fromAyah: 16,
  },
  {
    id: 'quran-dua-sovereignty',
    title: 'دعاء الملك والقدرة',
    surahNumber: 3,
    fromAyah: 26,
    toAyah: 27,
  },
  {
    id: 'quran-dua-with-witnesses',
    title: 'دعاء الإيمان والاتباع',
    surahNumber: 3,
    fromAyah: 53,
  },
  {
    id: 'quran-dua-forgiveness-and-firmness',
    title: 'دعاء المغفرة والثبات',
    surahNumber: 3,
    fromAyah: 147,
  },
  {
    id: 'quran-dua-reflection-and-salvation',
    title: 'دعاء التفكر والنجاة',
    surahNumber: 3,
    fromAyah: 191,
    toAyah: 194,
  },
  {
    id: 'quran-dua-for-oppressed',
    title: 'دعاء المستضعفين',
    surahNumber: 4,
    fromAyah: 75,
  },
  {
    id: 'quran-dua-away-from-wrongdoers',
    title: 'دعاء السلامة من الظلم',
    surahNumber: 7,
    fromAyah: 47,
  },
  {
    id: 'quran-dua-patience-and-submission',
    title: 'دعاء الصبر وحسن الخاتمة',
    surahNumber: 7,
    fromAyah: 126,
  },
  {
    id: 'quran-dua-trust-and-deliverance',
    title: 'دعاء التوكل والنجاة',
    surahNumber: 10,
    fromAyah: 85,
    toAyah: 86,
  },
  {
    id: 'quran-dua-for-parents',
    title: 'دعاء الرحمة للوالدين',
    surahNumber: 17,
    fromAyah: 24,
  },
  {
    id: 'quran-dua-truthful-entry',
    title: 'دعاء الدخول والخروج بصدق',
    surahNumber: 17,
    fromAyah: 80,
  },
  {
    id: 'quran-dua-guidance-and-mercy',
    title: 'دعاء الرشد والرحمة',
    surahNumber: 18,
    fromAyah: 10,
  },
  {
    id: 'quran-dua-increase-knowledge',
    title: 'دعاء الزيادة في العلم',
    surahNumber: 20,
    fromAyah: 114,
  },
  {
    id: 'quran-dua-protection-from-devils',
    title: 'دعاء الاستعاذة من الشياطين',
    surahNumber: 23,
    fromAyah: 97,
    toAyah: 98,
  },
  {
    id: 'quran-dua-forgiveness-and-mercy',
    title: 'دعاء المغفرة والرحمة',
    surahNumber: 23,
    fromAyah: 118,
  },
  {
    id: 'quran-dua-away-from-hell',
    title: 'دعاء صرف عذاب جهنم',
    surahNumber: 25,
    fromAyah: 65,
    toAyah: 66,
  },
  {
    id: 'quran-dua-righteous-family',
    title: 'دعاء الأسرة الصالحة',
    surahNumber: 25,
    fromAyah: 74,
  },
  {
    id: 'quran-dua-judge-of-unseen',
    title: 'دعاء فاطر السماوات والأرض',
    surahNumber: 39,
    fromAyah: 46,
  },
  {
    id: 'quran-dua-angels-for-believers',
    title: 'دعاء الملائكة للمؤمنين',
    surahNumber: 40,
    fromAyah: 7,
    toAyah: 9,
  },
  {
    id: 'quran-dua-gratitude-and-family',
    title: 'دعاء الشكر وصلاح الذرية',
    surahNumber: 46,
    fromAyah: 15,
  },
  {
    id: 'quran-dua-for-earlier-believers',
    title: 'دعاء للمؤمنين السابقين',
    surahNumber: 59,
    fromAyah: 10,
  },
  {
    id: 'quran-dua-repentance-and-light',
    title: 'دعاء التوبة وتمام النور',
    surahNumber: 66,
    fromAyah: 8,
  },
]);

const prophetsDuas = buildCategory(PROPHETS_DUAS_CATEGORY, [
  {
    id: 'prophet-dua-adam-repentance',
    title: 'دعاء آدم وحواء عليهما السلام بالتوبة',
    surahNumber: 7,
    fromAyah: 23,
  },
  {
    id: 'prophet-dua-nuh-refuge',
    title: 'دعاء نوح عليه السلام بالاستعاذة والمغفرة',
    surahNumber: 11,
    fromAyah: 47,
  },
  {
    id: 'prophet-dua-nuh-victory',
    title: 'دعاء نوح عليه السلام بالنصر',
    surahNumber: 23,
    fromAyah: 26,
  },
  {
    id: 'prophet-dua-nuh-blessed-landing',
    title: 'دعاء نوح عليه السلام بالنزول المبارك',
    surahNumber: 23,
    fromAyah: 29,
  },
  {
    id: 'prophet-dua-nuh-judgment',
    title: 'دعاء نوح عليه السلام بالفتح والنجاة',
    surahNumber: 26,
    fromAyah: 117,
    toAyah: 118,
  },
  {
    id: 'prophet-dua-nuh-overcome',
    title: 'دعاء نوح عليه السلام حين غُلِب',
    surahNumber: 54,
    fromAyah: 10,
  },
  {
    id: 'prophet-dua-nuh-forgiveness',
    title: 'دعاء نوح عليه السلام بالمغفرة',
    surahNumber: 71,
    fromAyah: 28,
  },
  {
    id: 'prophet-dua-ibrahim-security',
    title: 'دعاء إبراهيم عليه السلام بالأمن والرزق',
    surahNumber: 2,
    fromAyah: 126,
  },
  {
    id: 'prophet-dua-ibrahim-acceptance',
    title: 'دعاء إبراهيم وإسماعيل عليهما السلام بالقبول',
    surahNumber: 2,
    fromAyah: 127,
    toAyah: 129,
  },
  {
    id: 'prophet-dua-ibrahim-monotheism',
    title: 'دعاء إبراهيم عليه السلام بالأمن والتوحيد',
    surahNumber: 14,
    fromAyah: 35,
  },
  {
    id: 'prophet-dua-ibrahim-descendants',
    title: 'دعاء إبراهيم عليه السلام لذريته',
    surahNumber: 14,
    fromAyah: 37,
    toAyah: 38,
  },
  {
    id: 'prophet-dua-ibrahim-prayer',
    title: 'دعاء إبراهيم عليه السلام بإقامة الصلاة والمغفرة',
    surahNumber: 14,
    fromAyah: 40,
    toAyah: 41,
  },
  {
    id: 'prophet-dua-ibrahim-wisdom',
    title: 'دعاء إبراهيم عليه السلام بالحكمة وحسن الذكر',
    surahNumber: 26,
    fromAyah: 83,
    toAyah: 87,
  },
  {
    id: 'prophet-dua-ibrahim-righteous-child',
    title: 'دعاء إبراهيم عليه السلام بالذرية الصالحة',
    surahNumber: 37,
    fromAyah: 100,
  },
  {
    id: 'prophet-dua-ibrahim-trust',
    title: 'دعاء إبراهيم ومن معه بالسلامة والمغفرة',
    surahNumber: 60,
    fromAyah: 5,
  },
  {
    id: 'prophet-dua-lut-deliverance',
    title: 'دعاء لوط عليه السلام بالنجاة',
    surahNumber: 26,
    fromAyah: 169,
  },
  {
    id: 'prophet-dua-lut-victory',
    title: 'دعاء لوط عليه السلام بالنصر',
    surahNumber: 29,
    fromAyah: 30,
  },
  {
    id: 'prophet-dua-yusuf-prison',
    title: 'دعاء يوسف عليه السلام بالعصمة',
    surahNumber: 12,
    fromAyah: 33,
  },
  {
    id: 'prophet-dua-yusuf-good-ending',
    title: 'دعاء يوسف عليه السلام بحسن الخاتمة',
    surahNumber: 12,
    fromAyah: 101,
  },
  {
    id: 'prophet-dua-shuayb-judgment',
    title: 'دعاء شعيب عليه السلام بالفتح بالحق',
    surahNumber: 7,
    fromAyah: 89,
  },
  {
    id: 'prophet-dua-musa-forgiveness',
    title: 'دعاء موسى عليه السلام بالمغفرة والرحمة',
    surahNumber: 7,
    fromAyah: 151,
  },
  {
    id: 'prophet-dua-musa-mercy',
    title: 'دعاء موسى عليه السلام بالرحمة والحسنة',
    surahNumber: 7,
    fromAyah: 155,
    toAyah: 156,
  },
  {
    id: 'prophet-dua-musa-ease',
    title: 'دعاء موسى عليه السلام بتيسير الأمر',
    surahNumber: 20,
    fromAyah: 25,
    toAyah: 28,
  },
  {
    id: 'prophet-dua-musa-repentance',
    title: 'دعاء موسى عليه السلام بالتوبة',
    surahNumber: 28,
    fromAyah: 16,
  },
  {
    id: 'prophet-dua-musa-safety',
    title: 'دعاء موسى عليه السلام بالنجاة من الظالمين',
    surahNumber: 28,
    fromAyah: 21,
  },
  {
    id: 'prophet-dua-musa-provision',
    title: 'دعاء موسى عليه السلام بالخير والرزق',
    surahNumber: 28,
    fromAyah: 24,
  },
  {
    id: 'prophet-dua-ayyub-harm',
    title: 'دعاء أيوب عليه السلام عند الضر',
    surahNumber: 21,
    fromAyah: 83,
  },
  {
    id: 'prophet-dua-yunus-distress',
    title: 'دعاء يونس عليه السلام في الكرب',
    surahNumber: 21,
    fromAyah: 87,
  },
  {
    id: 'prophet-dua-zakariya-offspring',
    title: 'دعاء زكريا عليه السلام بالذرية الطيبة',
    surahNumber: 3,
    fromAyah: 38,
  },
  {
    id: 'prophet-dua-zakariya-heir',
    title: 'دعاء زكريا عليه السلام بالولد الصالح',
    surahNumber: 19,
    fromAyah: 4,
    toAyah: 6,
  },
  {
    id: 'prophet-dua-zakariya-alone',
    title: 'دعاء زكريا عليه السلام ألا يُترك فردًا',
    surahNumber: 21,
    fromAyah: 89,
  },
  {
    id: 'prophet-dua-sulayman-gratitude',
    title: 'دعاء سليمان عليه السلام بالشكر والعمل الصالح',
    surahNumber: 27,
    fromAyah: 19,
  },
  {
    id: 'prophet-dua-sulayman-forgiveness',
    title: 'دعاء سليمان عليه السلام بالمغفرة والملك',
    surahNumber: 38,
    fromAyah: 35,
  },
  {
    id: 'prophet-dua-isa-provision',
    title: 'دعاء عيسى عليه السلام بالمائدة والرزق',
    surahNumber: 5,
    fromAyah: 114,
  },
]);

export const QURANIC_ADHKAR_DATA = {
  [QURAN_RECITATIONS_CATEGORY]: quranRecitations,
  [QURAN_DUAS_CATEGORY]: quranDuas,
  [PROPHETS_DUAS_CATEGORY]: prophetsDuas,
};

const recitationsById = new Map(quranRecitations.map((entry) => [entry.id, entry]));

function dailyRecitation(category, period, passage, count, practiceReference) {
  const recitation = recitationsById.get(`quran-recitation-${passage}`);
  if (!recitation) throw new Error(`Missing daily Quran recitation: ${passage}`);
  return {
    ...recitation,
    id: `daily-${period}-${passage}`,
    category,
    count,
    practiceReference,
  };
}

const morningAndEvening = (category, period) => ['al-ikhlas', 'al-falaq', 'an-nas'].map(
  (passage) => dailyRecitation(category, period, passage, '3', 'سنن أبي داود، حديث ٥٠٨٢')
);

export const DAILY_QURAN_RECITATIONS = {
  'أذكار الصباح': morningAndEvening('أذكار الصباح', 'morning'),
  'أذكار المساء': morningAndEvening('أذكار المساء', 'evening'),
  'أذكار النوم': [
    dailyRecitation('أذكار النوم', 'bedtime', 'ayat-al-kursi', '1', 'صحيح البخاري، حديث ٢٣١١'),
  ],
};

export const QURANIC_ADHKAR_CATEGORY_NOTES = {
  [QURAN_RECITATIONS_CATEGORY]:
    'تلاوات مختارة من المصحف المحفوظ داخل التطبيق. العدد مرة واحدة للمتابعة، وليس تحديدًا لفضل أو حكم.',
  [QURAN_DUAS_CATEGORY]:
    'أدعية بنص الآيات كاملًا كما هو في المصحف المحلي، مع مرجع السورة والآية.',
  [PROPHETS_DUAS_CATEGORY]:
    'مواضع أدعية الأنبياء بنص الآيات كاملًا من المصحف المحلي.',
};
