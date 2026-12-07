import fs from 'fs';
import path from 'path';

let guideKB: any;
let allPages: Array<{ page: number; text: string; length: number }> = [];
let coursesCatalog: any[] = [];
let schedulesCatalog: any[] = [];

function loadData() {
  try {
    const kbPath = path.join(process.cwd(), 'src', 'data', 'scienceGuideKB.json');
    guideKB = JSON.parse(fs.readFileSync(kbPath, 'utf8'));
  } catch (e) {
    console.warn('[guideSearchService] Failed to load scienceGuideKB.json:', e);
    guideKB = { topics: [] };
  }

  try {
    const allPagesPath = path.join(process.cwd(), 'src', 'data', 'scienceGuideAllPages.json');
    if (fs.existsSync(allPagesPath)) {
      allPages = JSON.parse(fs.readFileSync(allPagesPath, 'utf8'));
    }
  } catch (e) {
    console.warn('[guideSearchService] Failed to load scienceGuideAllPages.json:', e);
  }

  try {
    const catalogPath = path.join(process.cwd(), 'src', 'data', 'coursesCatalog.json');
    if (fs.existsSync(catalogPath)) {
      coursesCatalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    }
  } catch (e) {
    console.warn('[guideSearchService] Failed to load coursesCatalog.json:', e);
  }

  try {
    const schedulesPath = path.join(process.cwd(), 'src', 'data', 'schedulesCatalog.json');
    if (fs.existsSync(schedulesPath)) {
      schedulesCatalog = JSON.parse(fs.readFileSync(schedulesPath, 'utf8'));
    }
  } catch (e) {
    console.warn('[guideSearchService] Failed to load schedulesCatalog.json:', e);
  }
}

loadData();

export interface GuideTopic {
  id: string;
  title: string;
  category: string;
  pages: number[];
  keywords: string[];
  summary: string;
  fullText: string;
}

export interface PageMatch {
  page: number;
  score: number;
  snippet: string;
}

export interface SearchGuideOptions {
  conversationHistory?: Array<{ role: string; content: string }>;
  student?: any;
}

/**
 * Normalize Arabic text for accurate semantic and keyword search
 */
export function normalizeArabic(text: string): string {
  if (!text) return '';
  return text
    .trim()
    .toLowerCase()
    .replace(/[ًٌٍَُِّْـ]/g, '') // Remove tashkeel & tatweel
    .replace(/[أإآ]/g, 'ا')      // Normalize alif
    .replace(/ة/g, 'ه')          // Normalize taa marbouta
    .replace(/ى/g, 'ي');         // Normalize yaa
}

/**
 * Strips definite article 'ال' from words for invariant phrase matching
 */
export function cleanArabicForSearch(text: string): string {
  if (!text) return '';
  return normalizeArabic(text)
    .split(/\s+/)
    .map(w => (w.startsWith('ال') && w.length > 3 ? w.slice(2) : w))
    .join(' ');
}

// Stop words that carry zero topical specificity
const GENERAL_STOP_WORDS = new Set([
  'في', 'من', 'على', 'عن', 'إلى', 'الى', 'مع', 'أو', 'او', 'ثم', 'هو', 'هي', 'هم',
  'ايه', 'إيه', 'ماهو', 'ماهي', 'ما', 'هل', 'ازاي', 'إزاي', 'كيف', 'عايز', 'عاوز',
  'اعرف', 'لو', 'كنت', 'ممكن', 'بقولك', 'قولي', 'يا', 'بتاع', 'كل', 'التي', 'الذي', 'حسب', 'بما'
]);

// Generic institutional words that appear on almost every page of the guide
const INSTITUTIONAL_WORDS = new Set([
  'كلية', 'الكلية', 'العلوم', 'علوم', 'جامعة', 'الجامعة', 'عين', 'شمس', 'دليل', 'الطالب',
  'طالب', 'لائحة', 'اللائحة', 'نظام', 'دراسة', 'الدراسة'
]);

// All known departments and specializations in Faculty of Science
export const KNOWN_DEPARTMENTS = [
  { canonical: 'قسم الكيمياء الحيوية', keywords: ['كيمياء حيوية', 'بايو', 'biochemistry', 'بيوكيمستري'] },
  { canonical: 'قسم الميكروبيولوجي', keywords: ['ميكروبيولوجي', 'ميكرو', 'بكتيريا', 'microbiology'] },
  { canonical: 'قسم علوم الحاسب', keywords: ['علوم الحاسب', 'علوم حاسب', 'كمبيوتر', 'برمجة', 'حاسب', 'cs'] },
  { canonical: 'قسم الكيمياء التطبيقية', keywords: ['كيمياء تطبيقية', 'كيميا تطبيقية'] },
  { canonical: 'قسم الكيمياء', keywords: ['كيمياء', 'كيميا', 'chemistry'] },
  { canonical: 'قسم الفيزياء الحيوية', keywords: ['فيزياء حيوية', 'بايوفيزيكس', 'biophysics'] },
  { canonical: 'قسم الفيزياء', keywords: ['فيزياء', 'فيزيا', 'physics'] },
  { canonical: 'قسم الجيولوجيا', keywords: ['جيولوجيا', 'geology', 'صخور'] },
  { canonical: 'قسم الجيوفيزياء', keywords: ['جيوفيزياء', 'geophysics'] },
  { canonical: 'برنامج جيوفيزياء البترول', keywords: ['بترول', 'جيوفيزياء بترول', 'petroleum'] },
  { canonical: 'قسم الرياضيات', keywords: ['رياضيات', 'رياضة', 'math'] },
  { canonical: 'قسم الإحصاء الرياضي', keywords: ['إحصاء', 'احصاء', 'statistics'] },
  { canonical: 'قسم علم النبات', keywords: ['علم النبات', 'نبات', 'botany'] },
  { canonical: 'قسم علم الحيوان', keywords: ['علم الحيوان', 'حيوان', 'zoology'] },
  { canonical: 'قسم علم الحشرات', keywords: ['علم الحشرات', 'حشرات', 'entomology'] },
  { canonical: 'قسم الفلك والأرصاد', keywords: ['فلك', 'أرصاد', 'ارصاد', 'astronomy'] },
  { canonical: 'شعبة العلوم الطبيعية', keywords: ['علوم طبيعية', 'طبيعية', 'طبيعيه'] },
  { canonical: 'شعبة العلوم البيولوجية', keywords: ['علوم بيولوجية', 'بيولوجية', 'بيولوجيه'] },
  { canonical: 'شعبة العلوم الجيولوجية', keywords: ['علوم جيولوجية', 'جيولوجية', 'جيولوجيه'] },
  { canonical: 'شعبة العلوم الكيميائية', keywords: ['علوم كيميائية', 'كيميائية', 'كيميائيه'] },
];

// Core student bylaws and regulations topics
export const KNOWN_BYLAW_TOPICS = [
  { canonical: 'شروط مرتبة الشرف (مادة 14)', keywords: ['مرتبة الشرف', 'مرتبه الشرف', 'شرف'] },
  { canonical: 'نسبة الغياب والحرمان (مادة 12)', keywords: ['غياب', 'حرمان', '15%', 'نسبة الغياب'] },
  { canonical: 'متطلبات وساعات التخرج (مادة 5)', keywords: ['ساعات التخرج', 'متطلبات التخرج', '134 ساعة', '140 ساعة', 'ساعات التخصص'] },
  { canonical: 'التدريب الصيفي الميداني (مادة 17)', keywords: ['تدريب صيفي', 'تدريب ميداني', 'التدريب الصيفي'] },
  { canonical: 'جدول التقديرات ونقاط الـ GPA (مادة 13)', keywords: ['gpa', 'معدل تراكمي', 'تقديرات', 'نقاط التقدير', 'a+', 'b+'] },
  { canonical: 'الإنذار الأكاديمي وانخفاض المعدل (مادة 15)', keywords: ['انذار اكاديمي', 'إنذار أكاديمي', 'انذار', 'إنذار'] },
  { canonical: 'مهلة الحذف والإضافة والانسحاب (مادة 9)', keywords: ['حذف واضافة', 'حذف وإضافة', 'انسحاب', 'اسقاط مقرر'] },
  { canonical: 'تعديل مسار التخصص والتحويل (مادة 10)', keywords: ['تعديل مسار', 'تغيير قسم', 'تحويل قسم', 'تعديل تخصص'] },
  { canonical: 'الأعذار المرضية والطبية', keywords: ['عذر مرضي', 'عذر طبي', 'عذر', 'قومسيون طبي'] },
  { canonical: 'الفصل الدراسي الصيفي (مادة 4)', keywords: ['ترم صيفي', 'فصل صيفي', 'سمر كورس', 'صيفي'] },
  { canonical: 'عقوبات الغش ولائحة التأديب (مادة 28)', keywords: ['غش', 'عقوبة الغش', 'مجلس تاديب', 'مجلس تأديب', 'تاديب'] },
  { canonical: 'المقاصة العلمية ومعادلة المواد', keywords: ['مقاصة', 'مقاصه', 'معادلة'] },
];

// Regex patterns indicating indirect follow-up questions (pronouns, context references)
const FOLLOW_UP_PATTERNS = [
  /(?:^|\s)(?:بتاعه|بتاعته|بتاعتها|بتاعهم|بتاعي|شغله|مجالاته|مواده|ساعاته|شروطه|تفاصيله|مصاريفه|دكاترته|معامله|سكاشنه|فرصه|مستقبله|امتحاناته)(?:\s|$|[؟?])/i,
  /(?:^|\s)(?:القسم\s+ده|القسم\s+دة|التخصص\s+ده|الشعبة\s+دي|المجال\s+ده|المادة\s+دي|المقرر\s+ده|البرنامج\s+ده|الموضوع\s+ده)(?:\s|$|[؟?])/i,
  /(?:^|\s)(?:فيه|فيها|عنه|عنها|منه|منها|ليه|ليها|منهم)(?:\s|$|[؟?])/i,
  /^(?:طب|طيب|طب\s+و|طب\s+وبالنسبة|طب\s+بالنسبة|وبالنسبة|بالنسبة|وكمان|طب\s+وايه|طب\s+كام|طب\s+ازاي|طب\s+ليه)\b/i,
  /^(?:مجالات\s+العمل|الشغل|فرص\s+العمل|بيشتغلوا\s+ايه|بيشتغل\s+فين|كام\s+سنة|كام\s+ساعة|شروطه\s+ايه|تنسيقه\s+كام|صعب\s+ولا\s+سهل)\s*[؟?]?$/i
];

/**
 * Stem common Arabic prefixes for better root matching
 */
function stripPrefix(word: string): string {
  let w = word;
  if (w.startsWith('ال') && w.length > 3) w = w.slice(2);
  if ((w.startsWith('و') || w.startsWith('ف') || w.startsWith('ب') || w.startsWith('ل') || w.startsWith('ك')) && w.length > 3) {
    w = w.slice(1);
    if (w.startsWith('ال') && w.length > 3) w = w.slice(2);
  }
  return w;
}

/**
 * Resolves indirect, pronoun-based follow-up questions from conversation history & student context.
 * Example:
 * Turn 1: "كلمني عن قسم الكيمياء الحيوية"
 * Turn 2: "طب وبالنسبة للشغل بتاع القسم ده ومجالاته؟"
 * -> Resolves context to: "قسم الكيمياء الحيوية" and enriches search query.
 */
export function resolveContextualQuery(
  userMessage: string,
  conversationHistory?: Array<{ role: string; content: string }>,
  student?: any
): { resolvedQuery: string; detectedContext: string | null } {
  const normMsg = normalizeArabic(userMessage);
  const cleanedMsg = cleanArabicForSearch(userMessage);

  // Check if current message already explicitly mentions a known department or topic
  let explicitDept: any = null;
  let maxExplicitDeptLen = 0;
  for (const d of KNOWN_DEPARTMENTS) {
    for (const k of d.keywords) {
      const cleanK = cleanArabicForSearch(k);
      if (cleanedMsg.includes(cleanK) && cleanK.length > maxExplicitDeptLen) {
        maxExplicitDeptLen = cleanK.length;
        explicitDept = d;
      }
    }
  }

  let explicitTopic: any = null;
  let maxExplicitTopicLen = 0;
  for (const t of KNOWN_BYLAW_TOPICS) {
    for (const k of t.keywords) {
      const cleanK = cleanArabicForSearch(k);
      if (cleanedMsg.includes(cleanK) && cleanK.length > maxExplicitTopicLen) {
        maxExplicitTopicLen = cleanK.length;
        explicitTopic = t;
      }
    }
  }

  // If user explicitly named a topic/department, use as is (no need to guess from past)
  if (explicitDept && explicitTopic) {
    return { resolvedQuery: userMessage, detectedContext: `${explicitDept.canonical} - ${explicitTopic.canonical}` };
  }
  if (explicitDept) {
    return { resolvedQuery: userMessage, detectedContext: explicitDept.canonical };
  }
  if (explicitTopic) {
    return { resolvedQuery: userMessage, detectedContext: explicitTopic.canonical };
  }

  // Check if this looks like a follow-up query
  const words = normMsg.split(/\s+/).filter(w => w.length > 1);
  const isFollowUp = FOLLOW_UP_PATTERNS.some(pattern => pattern.test(userMessage)) || words.length <= 4;

  if (!isFollowUp) {
    return { resolvedQuery: userMessage, detectedContext: null };
  }

  // Scan recent conversation history backwards (last 6 messages) for relevant context
  let inheritedContext: string | null = null;
  let inheritedKeywords: string[] = [];

  if (conversationHistory && conversationHistory.length > 0) {
    const recent = conversationHistory.slice(-6).reverse();
    // Prioritize user messages first as student questions define the true topic
    const orderedMsgs = [
      ...recent.filter(m => m.role === 'user'),
      ...recent.filter(m => m.role !== 'user')
    ];
    for (const msg of orderedMsgs) {
      const pastClean = cleanArabicForSearch(msg.content || '');
      
      let bestDeptMatch: any = null;
      let maxPastDeptLen = 0;
      for (const d of KNOWN_DEPARTMENTS) {
        for (const k of d.keywords) {
          const cleanK = cleanArabicForSearch(k);
          if (pastClean.includes(cleanK) && cleanK.length > maxPastDeptLen) {
            maxPastDeptLen = cleanK.length;
            bestDeptMatch = d;
          }
        }
      }
      if (bestDeptMatch) {
        inheritedContext = bestDeptMatch.canonical;
        inheritedKeywords = bestDeptMatch.keywords;
        break;
      }

      let bestTopicMatch: any = null;
      let maxPastTopicLen = 0;
      for (const t of KNOWN_BYLAW_TOPICS) {
        for (const k of t.keywords) {
          const cleanK = cleanArabicForSearch(k);
          if (pastClean.includes(cleanK) && cleanK.length > maxPastTopicLen) {
            maxPastTopicLen = cleanK.length;
            bestTopicMatch = t;
          }
        }
      }
      if (bestTopicMatch) {
        inheritedContext = bestTopicMatch.canonical;
        inheritedKeywords = bestTopicMatch.keywords;
        break;
      }
    }
  }

  // Fallback to student's saved department if query is asking about "شغلي", "قسمي", "تخصصي"
  if (!inheritedContext && student?.department) {
    const studentDeptNorm = normalizeArabic(student.department);
    const matchedStudentDept = KNOWN_DEPARTMENTS.find(d => 
      studentDeptNorm.includes(normalizeArabic(d.canonical)) ||
      d.keywords.some(k => studentDeptNorm.includes(normalizeArabic(k)))
    );
    if (matchedStudentDept) {
      inheritedContext = matchedStudentDept.canonical;
      inheritedKeywords = matchedStudentDept.keywords;
    }
  }

  if (inheritedContext) {
    // Augment the query with the inherited department or topic
    const additionalKeywords = inheritedKeywords.slice(0, 3).join(' ');
    const resolvedQuery = `${userMessage} ${inheritedContext} ${additionalKeywords}`;
    return { resolvedQuery, detectedContext: inheritedContext };
  }

  return { resolvedQuery: userMessage, detectedContext: null };
}

export interface CourseSearchResult {
  found: boolean;
  programName: string;
  levelName?: string;
  semesterName?: string;
  pageNumber?: number;
  content: string;
}

/**
 * High-precision course curriculum table lookup for any program, level, and semester.
 */
export function lookupCourses(query: string, studentDepartment?: string): CourseSearchResult | null {
  if (!coursesCatalog || coursesCatalog.length === 0) loadData();
  const norm = normalizeArabic(query);
  const cleanQ = cleanArabicForSearch(query);

  const courseKeywords = [
    'مقرر', 'مقررات', 'ماده', 'مواد', 'كورس', 'كورسات', 'منهج', 'مناهج',
    'خطه دراسيه', 'جدول مواد', 'اسماء المواد', 'مواد الترم', 'مواد السنه',
    'ساعات معتمده', 'متطلب', 'متطلبات سابقه'
  ];

  const hasCourseIntent = courseKeywords.some(k => norm.includes(k) || cleanQ.includes(cleanArabicForSearch(k)));

  const levelPatterns = [
    { name: 'المستوى الأول', match: /(?:المستو(?:ى|ي)\s+الاول|الفرق[هة]\s+الاول(?:ى|ي)|سن[هة]\s+اول(?:ى|ي)|فرق[هة]\s+اول(?:ى|ي)|\bاول(?:ى|ي)\b|level\s*1|lvl\s*1)/i },
    { name: 'المستوى الثاني', match: /(?:المستو(?:ى|ي)\s+(?:الثان|التان)(?:ي|ى)|الفرق[هة]\s+(?:الثاني|التاني)[هة]|سن[هة]\s+(?:تاني|ثاني)[هة]|فرق[هة]\s+(?:تاني|ثاني)[هة]|\b(?:تاني|ثاني)[هة]\b|\b(?:التاني|الثاني)[هة]\b|level\s*2|lvl\s*2)/i },
    { name: 'المستوى الثالث', match: /(?:المستو(?:ى|ي)\s+(?:الثالث|التالت)|الفرق[هة]\s+(?:الثالث|التالت)[هة]|سن[هة]\s+(?:تالت|ثالث)[هة]|فرق[هة]\s+(?:تالت|ثالث)[هة]|\b(?:تالت|ثالث)[هة]\b|\b(?:التالت|الثالث)[هة]\b|level\s*3|lvl\s*3)/i },
    { name: 'المستوى الرابع', match: /(?:المستو(?:ى|ي)\s+الرابع|الفرق[هة]\s+الرابع[هة]|سن[هة]\s+رابع[هة]|فرق[هة]\s+رابع[هة]|\bرابع[هة]\b|\bالرابع[هة]\b|level\s*4|lvl\s*4)/i },
  ];

  let matchedLevel: string | null = null;
  for (const lp of levelPatterns) {
    if (lp.match.test(norm) || lp.match.test(cleanQ)) {
      matchedLevel = lp.name;
      break;
    }
  }

  const semesterPatterns = [
    { name: 'الفصل الأول', match: /(?:الفصل\s+الاول|الترم\s+الاول|ترم\s+اول|فصل\s+اول|سمستر\s*1|semester\s*1)/i },
    { name: 'الفصل الثاني', match: /(?:الفصل\s+(?:الثان|التان)(?:ي|ى)|الترم\s+(?:الثان|التان)(?:ي|ى)|ترم\s+(?:تان|ثان)(?:ي|ى)|فصل\s+(?:تان|ثان)(?:ي|ى)|سمستر\s*2|semester\s*2)/i },
    { name: 'الفصل الصيفي', match: /(?:صيف(?:ي|ى)|سمر|فصل\s+صيف(?:ي|ى)|ترم\s+صيف(?:ي|ى))/i },
  ];

  let matchedSemester: string | null = null;
  for (const sp of semesterPatterns) {
    if (sp.match.test(norm) || sp.match.test(cleanQ)) {
      matchedSemester = sp.name;
      break;
    }
  }

  if (!hasCourseIntent && !matchedLevel && !matchedSemester) {
    return null;
  }

  let bestProg: any = null;
  let bestScore = 0;

  for (const prog of coursesCatalog) {
    let score = 0;
    const cleanProgName = cleanArabicForSearch(prog.name);
    if (cleanQ.includes(cleanProgName)) score += 100;

    for (const kw of prog.keywords) {
      const cleanKw = cleanArabicForSearch(kw);
      if (cleanQ.includes(cleanKw)) {
        score += cleanKw.length * 4;
      }
    }

    // Specialized domain prioritization
    if (cleanQ.includes('بترول') && prog.id === 'program_petroleum_geophysics') score += 150;
    if ((cleanQ.includes('حيوان') || cleanQ.includes('علم حيوان')) && cleanQ.includes('كيميا') && prog.id === 'program_zoology_chem') score += 150;
    if ((cleanQ.includes('نبات') || cleanQ.includes('علم نبات')) && cleanQ.includes('كيميا') && prog.id === 'program_botany_chem') score += 150;
    if ((cleanQ.includes('ميكرو') || cleanQ.includes('ميكروبيولوجي')) && cleanQ.includes('كيميا') && prog.id === 'program_microbiology_chem') score += 150;
    if (cleanQ.includes('جيولوجيا') && cleanQ.includes('كيميا') && prog.id === 'program_geology_chem') score += 150;
    if (cleanQ.includes('جيولوجيا') && cleanQ.includes('جيوفيزيا') && prog.id === 'program_geology_geophysics') score += 150;
    if (cleanQ.includes('فيزيا') && cleanQ.includes('كيميا') && prog.id === 'program_physics_chem') score += 150;
    if (cleanQ.includes('فيزيا') && cleanQ.includes('حاسب') && prog.id === 'program_physics_cs') score += 150;
    if (cleanQ.includes('احصاء') && cleanQ.includes('حاسب') && prog.id === 'program_stats_cs') score += 150;
    if (cleanQ.includes('رياض') && cleanQ.includes('حاسب') && prog.id === 'program_math_pure_cs') score += 150;
    if (cleanQ.includes('حاسب') && !cleanQ.includes('رياض') && !cleanQ.includes('فيزيا') && !cleanQ.includes('احصاء')) {
      if (prog.id === 'program_computer_science') score += 80;
    }
    if (cleanQ.includes('بايو') || cleanQ.includes('كيمياء حيوية') || cleanQ.includes('كيميا حيويه')) {
      if (prog.id === 'program_biochemistry') score += 80;
    }
    if (cleanQ.includes('كيمياء تطبيقية') || cleanQ.includes('كيميا تطبيقيه')) {
      if (prog.id === 'program_applied_chemistry') score += 80;
    }
    if (cleanQ.includes('فيزياء حيوية') || cleanQ.includes('فيزيا حيويه')) {
      if (prog.id === 'program_biophysics') score += 80;
    }

    if (score > bestScore) {
      bestScore = score;
      bestProg = prog;
    }
  }

  // Fallback to student department if score is too low or not found
  if ((!bestProg || bestScore < 10) && studentDepartment) {
    const cleanDept = cleanArabicForSearch(studentDepartment);
    for (const prog of coursesCatalog) {
      if (cleanDept.includes(cleanArabicForSearch(prog.name)) || cleanDept.includes(cleanArabicForSearch(prog.department))) {
        bestProg = prog;
        break;
      }
      for (const kw of prog.keywords) {
        if (cleanDept.includes(cleanArabicForSearch(kw))) {
          bestProg = prog;
          break;
        }
      }
      if (bestProg) break;
    }
  }

  if (!bestProg) return null;

  let content = '';
  let targetPages: number[] = [];

  // Helper to extract specific semester from level text
  const extractSemesterFromText = (levelText: string, semesterName?: string): string => {
    if (!semesterName) return levelText;
    const sem1Idx = levelText.search(/(?:الفصل\s+الأول|الفصل\s+الاول)/);
    const sem2Idx = levelText.search(/(?:الفصل\s+الثان(?:ي|ى)|الفصل\s+التان(?:ي|ى))/);

    if (semesterName === 'الفصل الأول' && sem1Idx !== -1) {
      if (sem2Idx !== -1 && sem2Idx > sem1Idx) {
        return levelText.substring(sem1Idx, sem2Idx).trim();
      }
      return levelText.substring(sem1Idx).trim();
    } else if (semesterName === 'الفصل الثاني' && sem2Idx !== -1) {
      return levelText.substring(sem2Idx).trim();
    }
    return levelText;
  };

  if (matchedLevel && bestProg.levels[matchedLevel]) {
    const lvl = bestProg.levels[matchedLevel];
    targetPages.push(lvl.pageNumber);
    const semesterSnippet = extractSemesterFromText(lvl.text, matchedSemester || undefined);
    content = `[جدول المقررات الرسمية المعتمدة لـ ${bestProg.name} - ${matchedLevel} ${matchedSemester ? `(${matchedSemester})` : ''} (صفحة ${lvl.pageNumber} من دليل الطالب)]:\n${semesterSnippet}`;
  } else {
    const parts: string[] = [];
    for (const [lvlName, lvlData] of Object.entries(bestProg.levels as Record<string, any>)) {
      targetPages.push(lvlData.pageNumber);
      const semText = extractSemesterFromText(lvlData.text, matchedSemester || undefined);
      parts.push(`[${bestProg.name} - ${lvlName} ${matchedSemester ? `(${matchedSemester})` : ''} (صفحة ${lvlData.pageNumber})]:\n${semText}`);
    }
    content = parts.join('\n\n');
  }

  return {
    found: true,
    programName: bestProg.name,
    levelName: matchedLevel || undefined,
    semesterName: matchedSemester || undefined,
    pageNumber: targetPages[0],
    content
  };
}

export interface ScheduleSearchResult {
  found: boolean;
  program: string;
  programName: string;
  level: string;
  levelName: string;
  page: number;
  pageNumber: number;
  pdfFile: string;
  sourceFile: string;
  day?: string;
  dayName?: string;
  content: string;
}

const SCHEDULE_KEYWORDS = [
  'جدول', 'جداول', 'مواعيد', 'ميعاد', 'محاضره', 'محاضرات',
  'سكشن', 'سكاشن', 'معمل', 'معامل', 'مدرج', 'قاعه', 'قاعات', 'مدرج', 'مدرجات',
  'عندي ايه', 'الساعه كام', 'مكان', 'فين', 'بكره', 'النهارده', 'السبت',
  'الاحد', 'الأحد', 'الاثنين', 'الإثنين', 'الثلاثاء', 'الاربعاء', 'الأربعاء', 'الخميس'
];

const SCHEDULE_DAYS_MAP = [
  { match: /السبت/i, canon: 'السبت' },
  { match: /(?:الأحد|الاحد)/i, canon: 'الأحد' },
  { match: /(?:الإثنين|الاثنين)/i, canon: 'الإثنين' },
  { match: /الثلاثاء/i, canon: 'الثلاثاء' },
  { match: /(?:الأربعاء|الاربعاء)/i, canon: 'الأربعاء' },
  { match: /الخميس/i, canon: 'الخميس' },
];

/**
 * High-precision schedule & lecture timetable lookup for Autumn 2026/2027.
 */
export function lookupSchedule(query: string, studentProfile?: any): ScheduleSearchResult | null {
  if (!schedulesCatalog || schedulesCatalog.length === 0) loadData();
  if (!schedulesCatalog || schedulesCatalog.length === 0) return null;
  const norm = normalizeArabic(query);
  const cleanQ = cleanArabicForSearch(query);

  const hasIntent = SCHEDULE_KEYWORDS.some(k => norm.includes(k) || cleanQ.includes(cleanArabicForSearch(k)));
  if (!hasIntent) return null;

  let targetDay: string | null = null;
  for (const d of SCHEDULE_DAYS_MAP) {
    if (d.match.test(query)) {
      targetDay = d.canon;
      break;
    }
  }

  if (!targetDay && (norm.includes('بكره') || norm.includes('غدا') || norm.includes('باكر'))) {
    const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const tomorrowIdx = (new Date().getDay() + 1) % 7;
    targetDay = dayNames[tomorrowIdx];
  } else if (!targetDay && (norm.includes('النهارده') || norm.includes('اليوم'))) {
    const dayNames = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    targetDay = dayNames[new Date().getDay()];
  }

  let targetLevelIdx: number | null = null;
  if (/اول(?:ى|ي)|level\s*1/i.test(query)) targetLevelIdx = 1;
  else if (/(?:تاني|ثاني)[هة]?|level\s*2/i.test(query)) targetLevelIdx = 2;
  else if (/(?:تالت|ثالث)[هة]?|level\s*3/i.test(query)) targetLevelIdx = 3;
  else if (/رابع[هة]?|level\s*4/i.test(query)) targetLevelIdx = 4;

  if (!targetLevelIdx && studentProfile?.academicYear) {
    const y = studentProfile.academicYear;
    if (y.includes('الأولى') || y.includes('اولى')) targetLevelIdx = 1;
    else if (y.includes('الثانية') || y.includes('تانية')) targetLevelIdx = 2;
    else if (y.includes('الثالثة') || y.includes('تالتة')) targetLevelIdx = 3;
    else if (y.includes('الرابعة') || y.includes('رابعة')) targetLevelIdx = 4;
  }
  if (!targetLevelIdx) targetLevelIdx = 2;

  let bestEntry: any = null;
  let bestScore = 0;

  for (const entry of schedulesCatalog) {
    if (entry.levelIndex !== targetLevelIdx) continue;

    let score = 0;
    const cleanProg = cleanArabicForSearch(entry.program);
    if (cleanQ.includes(cleanProg)) score += 100;

    for (const kw of entry.keywords || []) {
      const cleanKw = cleanArabicForSearch(kw);
      if (cleanQ.includes(cleanKw)) {
        score += cleanKw.length * 4;
      }
    }

    // Specific single programs
    if (cleanQ.includes('حاسب') && !cleanQ.includes('رياض') && !cleanQ.includes('فيزيا') && !cleanQ.includes('احصاء')) {
      if (entry.program.includes('علوم الحاسب (تخصص منفرد)')) score += 120;
    }
    if ((cleanQ.includes('حيويه') || cleanQ.includes('بايو') || cleanQ.includes('biochemistry')) && entry.program.includes('الكيمياء الحيوية (تخصص منفرد)')) score += 160;
    if ((cleanQ.includes('ميكرو') || cleanQ.includes('microbiology')) && entry.program.includes('الميكروبيولوجي (تخصص منفرد)')) score += 160;
    if (cleanQ.includes('تطبيقيه') && entry.program.includes('الكيمياء التطبيقية')) score += 160;
    if (cleanQ.includes('بترول') && entry.program.includes('البترول')) score += 160;

    // Dual programs
    if (cleanQ.includes('رياض') && cleanQ.includes('حاسب') && entry.program.includes('الرياضيات البحتة وعلوم الحاسب')) score += 160;
    if (cleanQ.includes('احصاء') && cleanQ.includes('حاسب') && entry.program.includes('الإحصاء الرياضي وعلوم الحاسب')) score += 160;
    if (cleanQ.includes('فيزيا') && cleanQ.includes('حاسب') && entry.program.includes('الفيزياء وعلوم الحاسب')) score += 160;
    if (cleanQ.includes('فيزيا') && cleanQ.includes('كيميا') && entry.program.includes('الفيزياء والكيمياء')) score += 160;
    if (cleanQ.includes('كيميا') && cleanQ.includes('حيويه') && entry.program.includes('الكيمياء الحيوية والكيمياء')) score += 160;
    if (cleanQ.includes('ميكرو') && cleanQ.includes('كيميا') && entry.program.includes('الميكروبيولوجي والكيمياء')) score += 160;
    if (cleanQ.includes('حيوان') && cleanQ.includes('كيميا') && entry.program.includes('علم الحيوان والكيمياء')) score += 160;
    if (cleanQ.includes('نبات') && cleanQ.includes('كيميا') && entry.program.includes('النبات والكيمياء')) score += 160;
    if (cleanQ.includes('حشرات') && cleanQ.includes('كيميا') && entry.program.includes('الحشرات والكيمياء')) score += 160;
    if (cleanQ.includes('جيولوجيا') && cleanQ.includes('كيميا') && entry.program.includes('الجيولوجيا والكيمياء')) score += 160;
    if (cleanQ.includes('جيولوجيا') && cleanQ.includes('جيوفيزيا') && entry.program.includes('الجيولوجيا والجيوفيزياء')) score += 160;

    // Level 1 Group match
    const groupMatch = query.match(/(?:مجموع[هة]|جروب|group)\s*(\d+)/i);
    if (groupMatch) {
      const groupNum = groupMatch[1];
      if (entry.program.includes(`مجموعة ${groupNum}`) || entry.program.includes(`(${groupNum})`)) {
        score += 200;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if ((!bestEntry || bestScore < 10) && studentProfile?.department) {
    const cleanDept = cleanArabicForSearch(studentProfile.department);
    for (const entry of schedulesCatalog) {
      if (entry.levelIndex !== targetLevelIdx) continue;
      if (cleanDept.includes(cleanArabicForSearch(entry.program)) || (entry.keywords || []).some((k: string) => cleanDept.includes(cleanArabicForSearch(k)))) {
        bestEntry = entry;
        break;
      }
    }
  }

  if (!bestEntry) return null;

  let content = '';
  if (targetDay && bestEntry.days && bestEntry.days[targetDay]) {
    const daySessions = bestEntry.days[targetDay];
    if (daySessions.length > 0) {
      const items = daySessions.map((s: any) => {
        const typeStr = s.type ? `[${s.type}]` : '';
        const codeStr = s.code ? `${s.code}` : '';
        const nameStr = s.name ? `(${s.name})` : '';
        const timeStr = s.time ? `الميعاد: ${s.time}` : '';
        return `• ${typeStr} ${codeStr} ${nameStr} ${timeStr}\n  البيان الموثق من الجدول: ${s.raw}`;
      }).join('\n\n');
      content = `[جدول محاضرات ${bestEntry.program} - ${bestEntry.level} - يوم (${targetDay})] (صفحة ${bestEntry.pageNumber} من ملف «${bestEntry.pdfFile}»):\n\n${items}`;
    } else {
      content = `[جدول ${bestEntry.program} - ${bestEntry.level} - يوم (${targetDay})] (صفحة ${bestEntry.pageNumber} من ملف «${bestEntry.pdfFile}»):\nلا توجد محاضرات أو سكاشن مجدولة في الجدول الرسمي لهذا اليوم (يوم إجازة أو لا توجد مقررات مسجلة).`;
    }
  } else {
    // Check if query is asking for a specific course
    const specificCourseMatches: string[] = [];
    for (const [dayName, daySessions] of Object.entries(bestEntry.days || {})) {
      if (Array.isArray(daySessions)) {
        for (const s of daySessions) {
          const matchCode = s.code && cleanQ.includes(cleanArabicForSearch(s.code));
          const matchName = s.name && cleanQ.includes(cleanArabicForSearch(s.name));
          const matchRaw = cleanArabicForSearch(s.raw).split(/\s+/).some(w => w.length > 3 && cleanQ.includes(w));
          if (matchCode || matchName) {
            specificCourseMatches.push(`يوم ${dayName}: [${s.type}] ${s.code || ''} ${s.name ? `(${s.name})` : ''} - الميعاد: ${s.time || ''}\n  البيان الموثق من الجدول: ${s.raw}`);
          }
        }
      }
    }

    if (specificCourseMatches.length > 0) {
      content = `[مواعيد المقرر المستعلم عنه بجدول ${bestEntry.program} - ${bestEntry.level} (صفحة ${bestEntry.pageNumber} من ملف «${bestEntry.pdfFile}»)]:\n\n${specificCourseMatches.join('\n\n')}`;
    } else {
      const parts: string[] = [];
      for (const [dayName, daySessions] of Object.entries(bestEntry.days || {})) {
        if (Array.isArray(daySessions) && daySessions.length > 0) {
          const dayLines = daySessions.map((s: any) => `  • ${s.raw}`).join('\n');
          parts.push(`يوم ${dayName}:\n${dayLines}`);
        }
      }
      content = `[الجدول الدراسي الأسبوعي الرسمي لـ ${bestEntry.program} - ${bestEntry.level} (فصل الخريف 2026/2027 - صفحة ${bestEntry.pageNumber} من ملف «${bestEntry.pdfFile}»)]:\n\n${parts.join('\n\n')}`;
    }
  }

  return {
    found: true,
    program: bestEntry.program,
    programName: bestEntry.program,
    level: bestEntry.level,
    levelName: bestEntry.level,
    page: bestEntry.pageNumber,
    pageNumber: bestEntry.pageNumber,
    pdfFile: bestEntry.pdfFile,
    sourceFile: bestEntry.pdfFile,
    day: targetDay || undefined,
    dayName: targetDay || undefined,
    content
  };
}

/**
 * Deep search across all 183 pages of «دليل الطالب.pdf» as well as structured topics
 * Supports conversational context resolution for indirect follow-up queries.
 */
export function searchGuide(
  query: string,
  maxResults = 3,
  options?: SearchGuideOptions
): { topics: GuideTopic[]; contextText: string; detectedContext?: string | null } {
  // Reload data if needed
  if (!guideKB || !guideKB.topics || guideKB.topics.length === 0) {
    loadData();
  }

  // Resolve conversational context if available
  const { resolvedQuery, detectedContext } = resolveContextualQuery(
    query,
    options?.conversationHistory,
    options?.student
  );

  const normalizedQuery = normalizeArabic(resolvedQuery);
  const rawWords = normalizedQuery.split(/\s+/).filter(w => w.length > 1);
  const nonStopWords = rawWords.filter(w => !GENERAL_STOP_WORDS.has(w));
  
  // Specific words exclude ubiquitous words like "كلية" and "لائحة" if other terms exist
  const specificWords = nonStopWords.filter(w => !INSTITUTIONAL_WORDS.has(w));
  const activeQueryWords = specificWords.length > 0 ? specificWords : nonStopWords;
  const stems = activeQueryWords.map(w => stripPrefix(w));

  // 1. Search structured topics
  const scoredTopics = (guideKB.topics || []).map((topic: any) => {
    let score = 0;
    const normTitle = normalizeArabic(topic.title);
    const normSummary = normalizeArabic(topic.summary);
    const normFullText = normalizeArabic(topic.fullText || '');
    const normKeywords = (topic.keywords || []).map((k: string) => normalizeArabic(k));

    if (normTitle.includes(normalizedQuery)) score += 40;
    if (normSummary.includes(normalizedQuery)) score += 25;

    for (let i = 0; i < activeQueryWords.length; i++) {
      const w = activeQueryWords[i];
      const stem = stems[i];

      // Exact keyword or stem match
      if (normKeywords.some((k: string) => k === w || stripPrefix(k) === stem)) score += 20;
      if (normTitle.includes(w) || normTitle.includes(stem)) score += 12;
      if (normSummary.includes(w) || normSummary.includes(stem)) score += 8;
      if (normFullText.includes(w)) score += 3;
    }

    return { topic: topic as GuideTopic, score };
  });

  scoredTopics.sort((a: any, b: any) => b.score - a.score);
  const matchedTopics: GuideTopic[] = scoredTopics.filter((s: any) => s.score > 0).slice(0, 2).map((s: any) => s.topic);

  // 2. Deep Full-Text Scan across ALL 183 Pages of the PDF
  const scoredPages: PageMatch[] = [];
  if (allPages && allPages.length > 0) {
    for (const pageItem of allPages) {
      const pageNum = pageItem.page;
      const pageText = pageItem.text || '';
      const normPageText = normalizeArabic(pageText);

      let pageScore = 0;

      // Exact phrase match inside page
      if (normalizedQuery.length > 4 && normPageText.includes(normalizedQuery)) {
        pageScore += 35;
      }

      // Exact term and stem occurrences
      for (let i = 0; i < activeQueryWords.length; i++) {
        const w = activeQueryWords[i];
        const stem = stems[i];

        // Specific whole-word or prefixed occurrence check
        const regex = new RegExp(`(?:^|[^\\u0621-\\u064A])(ال|و|ف|ب|ل|ك)?${stem}(?:[^\\u0621-\\u064A]|$)`, 'g');
        const matches = normPageText.match(regex);
        if (matches) {
          // Weight rare terms heavily
          const weight = (stem === 'غش' || stem === 'شرف' || stem === 'حرمان' || stem === 'انذار' || stem === 'مقاصه' || stem === 'بترول' || stem === 'تدريب') ? 15 : 4;
          pageScore += Math.min(matches.length * weight, 45);
        }
      }

      // Boost if page mentions specific articles / regulations
      if (/مادة\s*\(\s*\d+\s*\)/.test(pageText) && pageScore > 0) {
        pageScore += 5;
      }

      if (pageScore > 0) {
        // Extract relevant snippet around highest match
        let bestSnippet = '';
        if (activeQueryWords.length > 0) {
          const firstStem = stems[0];
          const matchIdx = normPageText.indexOf(firstStem);
          if (matchIdx !== -1) {
            const start = Math.max(0, matchIdx - 120);
            const end = Math.min(pageText.length, matchIdx + 680);
            bestSnippet = pageText.slice(start, end);
          }
        }
        if (!bestSnippet) {
          bestSnippet = pageText.slice(0, 700);
        }

        scoredPages.push({
          page: pageNum,
          score: pageScore,
          snippet: bestSnippet
        });
      }
    }
  }

  scoredPages.sort((a, b) => b.score - a.score);
  const topPages = scoredPages.slice(0, maxResults);

  // 3. Assemble rich context with strict token budget (< 4000 characters total)
  const contextParts: string[] = [];

  // Add contextual hint if query was expanded
  if (detectedContext) {
    contextParts.push(`🔍 [سياق السؤال التتابعي المسترجع من المحادثة]: استفسار الطالب يتبع سياق (${detectedContext}).`);
  }

  // 3.0 Direct weekly schedule / timetable lookup if question asks about schedule, lectures, times, or rooms
  const scheduleMatch = lookupSchedule(resolvedQuery, options?.student);
  if (scheduleMatch && scheduleMatch.found) {
    contextParts.push(scheduleMatch.content);
    return {
      topics: [],
      contextText: contextParts.join('\n\n------------------------\n\n'),
      detectedContext
    };
  }

  // 3.1 Direct course curriculum lookup if question asks about courses/levels/materials
  const courseMatch = lookupCourses(resolvedQuery, options?.student?.department);
  if (courseMatch && courseMatch.found) {
    contextParts.push(courseMatch.content);

    // If courses match is found, do NOT flood prompt with 6,000 characters of general topic text!
    // Include only a brief summary of matched topic to preserve strict TPM limits:
    if (matchedTopics.length > 0) {
      const t = matchedTopics[0];
      contextParts.push(`📚 [خلفية القسم: ${t.title} - صفحات: ${t.pages.join(', ')}]:\n${t.summary.slice(0, 300)}`);
    }
  } else {
    // General queries (Bylaws, GPA, Graduation rules, Excuses, etc.)
    if (topPages.length > 0) {
      for (const p of topPages.slice(0, 2)) {
        contextParts.push(`📄 [نص موثق من صفحة ${p.page} في دليل الطالب]:\n${p.snippet.slice(0, 400)}\n`);
      }
    }

    if (matchedTopics.length > 0) {
      for (const t of matchedTopics.slice(0, 2)) {
        const truncated = (t.fullText || '').slice(0, 1500);
        contextParts.push(`📚 [موضوع: ${t.title} - صفحات: ${t.pages.join(', ')}]:\nملخص: ${t.summary}\n${truncated}`);
      }
    }
  }

  // Fallback if zero matches
  if (contextParts.length === 0) {
    const defaultTopic = (guideKB.topics && guideKB.topics[0]) || { title: 'دليل الكلية', summary: '', fullText: '' };
    contextParts.push(`[دليل الطالب العام]:\n${defaultTopic.title}\n${defaultTopic.summary}\n${defaultTopic.fullText.slice(0, 1000)}`);
  }

  return {
    topics: matchedTopics.length > 0 ? matchedTopics : [(guideKB.topics[0] as GuideTopic)],
    contextText: contextParts.join('\n\n------------------------\n\n'),
    detectedContext
  };
}

export function getAllTopicsSummary() {
  if (!guideKB || !guideKB.topics) loadData();
  return (guideKB.topics || []).map((t: any) => ({
    id: t.id,
    title: t.title,
    pages: t.pages,
    summary: t.summary
  }));
}
