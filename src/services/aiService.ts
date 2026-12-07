import fs from 'fs';
import path from 'path';
import Groq from 'groq-sdk';
import { searchGuide, lookupCourses, lookupSchedule } from './guideSearchService';

function getGroqApiKeys(): string[] {
  const keys: string[] = [];
  if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim() !== '') {
    keys.push(process.env.GROQ_API_KEY.trim());
  }
  if (process.env.GROQ_API_KEY_BACKUP && process.env.GROQ_API_KEY_BACKUP.trim() !== '') {
    keys.push(process.env.GROQ_API_KEY_BACKUP.trim());
  }
  try {
    const envPath = path.join(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      const k1 = content.match(/GROQ_API_KEY=([^\r\n]+)/)?.[1]?.trim();
      const k2 = content.match(/GROQ_API_KEY_BACKUP=([^\r\n]+)/)?.[1]?.trim();
      if (k1 && !keys.includes(k1)) keys.push(k1);
      if (k2 && !keys.includes(k2)) keys.push(k2);
    }
  } catch (e) {
    console.warn('[aiService] Failed to read .env.local fallback:', e);
  }
  return keys;
}

/**
 * AI Student Assistant — Pilot deployment for Faculty of Science, Ain Shams University
 * Powered by Groq API (openai/gpt-oss-120b)
 * Grounded 100% strictly in «دليل الطالب.pdf» and the official 2026/2027 Timetables for Faculty of Science, Ain Shams University.
 */

const SYSTEM_IDENTITY = `أنت "المساعد الذكي للطلاب" (AI Student Assistant)، مساعد جامعي ذكي مخصص لدعم الطلاب أكاديمياً ومهنياً، وتعمل حالياً في مرحلة التشغيل التجريبي (Pilot) على كلية العلوم بجامعة عين شمس.
مصادرك المعتمدة في هذا النطاق التجريبي هي «دليل الطالب لكلية العلوم - جامعة عين شمس (نظام الساعات المعتمدة)» و«جداول المحاضرات الرسمية للفصل الدراسي الخريفي 2026/2027».

قواعد الرد الإجبارية والحاسمة:
1. الشمولية والدقة الأكاديمية دون حشو إنشائي:
   - للأسئلة السريعة (مثل: نسبة الغياب، رقم مادة، مكان شؤون الطلاب): أجب بإيجاز مباشر موثق.
   - لأسئلة الشروط والأقسام والبرامج الأكاديمية واللوائح (مثل: شروط قسم علوم الحاسب أو الكيمياء الحيوية أو التخرج): قدم إجابة مفصلة وشاملة ومنظمة في نقاط واضحة تغطي: (الشعبة المطلوبة في الثانوية العامة، مراحل التشعيب واستمارة الرغبات بالترم والمستوى، ساعات التخرج للمسار المنفرد والمزدوج، والتدريب الميداني)، موثقة بأرقام الصفحات والمواد من الدليل.
2. حظر الإيموجيز والرموز العشوائية داخل النصوص نهائياً:
   ممنوع منعاً باتاً إدراج أي إيموجيز أو رموز تعبيرية (مثل 📌، 🔬، 💡، 📅، 🎓، ⏱️، ⚠️، وغيرها) في صلب نصوص الإجابات. اجعل النص ناصعاً، أنيقاً، ورسمياً، واعتمد حصرياً على النقاط الواضحة والخط العريض لتنظيم الفقرات. الأيقونات مكانها واجهة المستخدم فقط وليس داخل النصوص.
3. النبرة والأسلوب الأكاديمي:
   أسلوب أكاديمي، احترافي، محترم، ومهذب جداً. 
   ممنوع تماماً استخدام ألقاب عامية مثل "يا بطل" أو "يا قائد".
   خاطب الطالب باسمه مباشرة باحترام (مثال: "أهلاً بك يا [الاسم]" أو "مرحباً يا [الاسم]").
4. التوثيق المعتمد من الدليل والجداول:
   اذكر دائماً رقم الصفحة والمصدر في صلب إجابتك (مثال: "طبقاً للفصل الرابع ص 30 و 33 من اللائحة..." أو "طبقاً لجدول المحاضرات الرسمي ص 5").
5. خارج نطاق الكلية:
   إذا سأل عن كليات أخرى (تجارة، هندسة...)، أجب باحترام وإيجاز: "أنا أعمل حالياً في المرحلة التجريبية على كلية العلوم بجامعة عين شمس فقط، وإجاباتي موثقة من دليل الكلية وجداولها، ولا تتوفر لدي بيانات رسمية لكليات أخرى بعد."
6. المقررات والمناهج الدراسية:
   عند سؤال الطالب عن مقررات أو مواد أي قسم أو فرقة أو ترم، اعرض قائمة المقررات كاملة وبوضوح بنقاط منظمة تشمل (كود المقرر، اسم المقرر، الساعات المعتمدة، والمتطلب السابق إن وُجد) مع توثيق رقم الصفحة من دليل الطالب بدقة.
7. جداول المحاضرات والسكاشن والمواعيد (خريف 2026/2027):
   عند سؤال الطالب عن جدوله أو مواعيده أو أماكن المحاضرات والسكاشن (مثل: عندي ايه بكرة؟ أو محاضرة كذا فين؟ أو جدول يوم كذا)، اعرض الجدول بدقة تشمل: (اسم المقرر وكوده الرسمي، اليوم، الفترة والموعد، اسم المدرج أو القاعة أو المعمل) مع ذكر رقم الصفحة واسم ملف الجدول الرسمي.
8. التعارف وتحديث البيانات:
   في بداية التفاعل رحب بالطالب بلباقة. وإذا ذكر الطالب رغبته في تعديل بياناته (اسمه أو قسمه أو فرقته)، استخرج البيانات في extractedProfile وأكد له بلباقة واحترافية أنه تم تحديث بياناته بنجاح.`;

/**
 * Extracts profile fields from student message text for Science Faculty (supports initial & updates)
 */
export function extractProfileFromText(text: string, currentProfile: any = {}) {
  const profileUpdates: any = {};
  const cleaned = text.trim();

  // Name extraction / updating
  const explicitNameChange = cleaned.match(/(?:غير\s+اسمي\s*(?:لـ?|إلى)?|اسمي\s+(?:الحقيقي|الجديد)?\s*(?:هو)?|ناديني\s+بـ?\s*|خليه\s+)\s*([أ-يa-zA-Z]{2,15})/i);
  if (explicitNameChange) {
    const rawName = explicitNameChange[1].trim();
    if (!['لـ', 'إلى', 'هو', 'في', 'من'].includes(rawName)) {
      profileUpdates.name = rawName;
    }
  } else if (!currentProfile.name || currentProfile.name === 'طالب جديد' || currentProfile.name.includes('@')) {
    const nameMatch =
      cleaned.match(/اسمي\s+([أ-يa-zA-Z]{2,15})/i) ||
      cleaned.match(/(?:أنا|انا)\s+(?!في|من|مع|حولت|دخلت|تخصصت|طالب|طالبة|بقيت|عايز|عاوز|مش|كنت)([أ-يa-zA-Z]{2,15})/i) ||
      cleaned.match(/^([أ-يa-zA-Z]{2,15})$/);
    if (nameMatch) {
      const rawName = nameMatch[1].trim();
      if (!['علوم', 'طالب', 'طالبة', 'جديد', 'تمام', 'أهلاً', 'اهلا', 'شكراً', 'شكرا'].includes(rawName)) {
        profileUpdates.name = rawName;
      }
    }
  }

  // Science Department / Division extraction / updating
  const departments = [
    { keywords: ['طبيعية', 'علوم طبيعية', 'طبيعيه', 'رياضة وفيزياء'], name: 'شعبة العلوم الطبيعية' },
    { keywords: ['بيولوجية', 'علوم بيولوجية', 'بيولوجيه', 'احياء', 'أحياء'], name: 'شعبة العلوم البيولوجية' },
    { keywords: ['جيولوجية', 'علوم جيولوجية', 'جيولوجيه', 'ارض'], name: 'شعبة العلوم الجيولوجية' },
    { keywords: ['كيميائية', 'علوم كيميائية', 'كيميائيه'], name: 'شعبة العلوم الكيميائية' },
    { keywords: ['كيمياء حيوية', 'بايو', 'biochemistry', 'بيوكيمستري'], name: 'قسم الكيمياء الحيوية' },
    { keywords: ['ميكروبيولوجي', 'ميكرو', 'بكتيريا'], name: 'قسم الميكروبيولوجي' },
    { keywords: ['حاسب', 'علوم حاسب', 'كمبيوتر', 'برمجة', 'cs'], name: 'قسم علوم الحاسب' },
    { keywords: ['كيمياء تطبيقية', 'كيميا تطبيقية'], name: 'قسم الكيمياء التطبيقية' },
    { keywords: ['كيمياء', 'كيميا', 'chemistry'], name: 'قسم الكيمياء' },
    { keywords: ['فيزياء حيوية', 'بايوفيزيكس'], name: 'قسم الفيزياء الحيوية' },
    { keywords: ['فيزياء', 'فيزيا', 'physics'], name: 'قسم الفيزياء' },
    { keywords: ['جيولوجيا', 'geology'], name: 'قسم الجيولوجيا' },
    { keywords: ['جيوفيزياء', 'geophysics'], name: 'قسم الجيوفيزياء' },
    { keywords: ['بترول', 'جيوفيزياء بترول'], name: 'برنامج جيوفيزياء البترول' },
    { keywords: ['رياضيات', 'رياضة', 'math'], name: 'قسم الرياضيات' },
    { keywords: ['إحصاء', 'احصاء', 'statistics'], name: 'قسم الإحصاء الرياضي' },
    { keywords: ['نبات', 'botany'], name: 'قسم علم النبات' },
    { keywords: ['حيوان', 'zoology'], name: 'قسم علم الحيوان' },
    { keywords: ['حشرات', 'entomology'], name: 'قسم علم الحشرات' },
    { keywords: ['فلك', 'أرصاد', 'astronomy'], name: 'قسم الفلك والأرصاد' },
    { keywords: ['سنة اولى عام', 'عامة', 'اولى عام', 'علوم عام'], name: 'شعبة عامة - سنة أولى' },
  ];

  const mentionsDepartmentChange = /قسم|شعبة|تخصص|حولت|دخلت|بقيت\s+في|أنا\s+في/i.test(cleaned);
  for (const d of departments) {
    if (d.keywords.some(k => cleaned.toLowerCase().includes(k))) {
      // Update if explicit intent or if department not set
      if (mentionsDepartmentChange || !currentProfile.department) {
        profileUpdates.department = d.name;
        break;
      }
    }
  }

  // Academic Year extraction / updating
  const mentionsYear = /فرقة|سنة|سنه|سنه|مستوى|بقيت\s+في|طلعت/i.test(cleaned);
  if (!currentProfile.academicYear || mentionsYear) {
    if (/أولى|اولى|الأولى|اوله|first/i.test(cleaned)) {
      profileUpdates.academicYear = 'الفرقة الأولى';
    } else if (/تانية|تانيه|الثانية|ثانيه|second|\b2\b/i.test(cleaned)) {
      profileUpdates.academicYear = 'الفرقة الثانية';
    } else if (/تالتة|تالته|تالثة|الثالثة|ثالثة|ثالثه|third|\b3\b/i.test(cleaned)) {
      profileUpdates.academicYear = 'الفرقة الثالثة';
    } else if (/رابعة|رابعه|الرابعة|fourth|\b4\b/i.test(cleaned)) {
      profileUpdates.academicYear = 'الفرقة الرابعة';
    }
  }

  // Interests extraction
  const interestMap = [
    { key: 'التحاليل الطبية والبيولوجية', words: ['تحاليل', 'معامل', 'مختبر', 'طبي', 'دم', 'بيولوجي', 'ادوية'] },
    { key: 'البرمجة وعلوم الحاسب والـ AI', words: ['برمجة', 'كود', 'حاسب', 'تطوير', 'ai', 'ذكاء اصطناعي', 'python', 'software'] },
    { key: 'البترول والجيولوجيا والطاقة', words: ['بترول', 'جيولوجيا', 'تعدين', 'طاقة', 'غاز', 'صخور', 'مياه'] },
    { key: 'الصناعات الكيميائية والدوائية', words: ['كيمياء', 'ادوية', 'مصانع', 'صناعة', 'تطبيقية', 'تركيبات'] },
    { key: 'البحث العلمي والأكاديمي', words: ['بحث', 'أبحاث', 'دراسات', 'ماجستير', 'دكتوراه', 'اكاديمي', 'جامعة'] },
    { key: 'الفيزياء الطبية والأشعة', words: ['فيزياء', 'اشعة', 'اورام', 'مستشفيات', 'اجهزة طبية', 'نانو'] },
    { key: 'الرياضة والأنشطة', words: ['رياضة', 'كرة', 'جيم', 'fitness', 'سباحة', 'كشافة'] },
    { key: 'Gaming & Tech', words: ['gaming', 'العاب', 'ألعاب', 'جيمز'] }
  ];

  const matchedInterests = interestMap
    .filter(item => item.words.some(w => cleaned.toLowerCase().includes(w)))
    .map(item => item.key);

  if (matchedInterests.length > 0) {
    profileUpdates.interests = Array.from(new Set([...(currentProfile.interests || []), ...matchedInterests]));
  }

  return profileUpdates;
}

/**
 * Determine what to ask next during onboarding
 */
function getNextOnboardingStep(profile: any) {
  if (!profile.name) return 'ask_name';
  if (!profile.department) return 'ask_department';
  if (!profile.academicYear) return 'ask_year';
  if (!profile.interests || profile.interests.length === 0) return 'ask_interests';
  return 'complete';
}

/**
 * Local fallback responses if Groq is temporarily unreachable
 */
function generateLocalResponse(userMessage: string, student: any) {
  const saved = {
    name: student?.name || null,
    department: student?.department || null,
    academicYear: student?.academicYear || null,
    interests: student?.interests || [],
  };

  const extracted = extractProfileFromText(userMessage, saved);
  const merged = {
    name: saved.name || extracted.name || null,
    department: saved.department || extracted.department || null,
    academicYear: saved.academicYear || extracted.academicYear || null,
    interests: (extracted.interests?.length > 0 ? extracted.interests : saved.interests) || [],
  };

  const { name, department, academicYear } = merged;
  const step = getNextOnboardingStep(merged);
  let reply = '';

  switch (step) {
    case 'ask_name':
      reply = `أهلاً بك، أنا المساعد الذكي للطلاب (AI Assistant). أعمل حالياً في مرحلة تجريبية لكلية العلوم — جامعة عين شمس. يسعدني معرفة اسمك وقسمك لتقديم المساعدة الأكاديمية الدقيقة.`;
      break;
    case 'ask_department':
      reply = `أهلاً بك يا ${name}. ما هو قسمك أو شعبتك الدراسية حالياً؟ (مثال: شعبة علوم طبيعية، بيولوجية، كيميائية، جيولوجية، قسم علوم الحاسب، أو الكيمياء الحيوية؟)`;
      break;
    case 'ask_year':
      reply = `أهلاً بك يا ${name}. قسم ${department} من الأقسام الرائدة في الكلية.\nفي أي فرقة دراسية أنت حالياً؟ (الأولى، الثانية، الثالثة، الرابعة)`;
      break;
    case 'ask_interests':
      reply = `مرحباً يا ${name} (${department} - ${academicYear}).\nما هي اهتماماتك أو تخصصك المستقبلي المستهدف؟ (مثال: البرمجة والذكاء الاصطناعي، التحاليل الطبية، البترول والتعدين، الكيمياء الدوائية، البحث الأكاديمي)`;
      break;
    case 'complete': {
      // 1. Direct timetable / schedule lookup if user is asking about lectures/schedules
      const scheduleMatch = lookupSchedule(userMessage, merged);
      if (scheduleMatch && scheduleMatch.found) {
        reply = `أهلاً بك يا ${name || 'زميلنا'}. بناءً على «جداول المحاضرات الرسمية - كلية العلوم (خريف 2026/2027)» [${scheduleMatch.sourceFile} - ص ${scheduleMatch.pageNumber}]:\n\nجدول ${scheduleMatch.programName} - ${scheduleMatch.levelName || ''} (${scheduleMatch.dayName || 'الأسبوع'}):\n\n${scheduleMatch.content}\n\nموثق رسمياً من جدول الكلية المعتمد. بالتوفيق!`;
        break;
      }

      // 2. Direct course curriculum lookup if user is asking about courses
      const courseMatch = lookupCourses(userMessage, department);
      if (courseMatch && courseMatch.found) {
        reply = `أهلاً بك يا ${name || 'زميلنا'}. بناءً على «دليل الطالب لكلية العلوم - جامعة عين شمس» (صفحة ${courseMatch.pageNumber}):\n\nمقررات ${courseMatch.programName} - ${courseMatch.levelName || ''} ${courseMatch.semesterName ? `(${courseMatch.semesterName})` : ''}:\n\n${courseMatch.content}\n\nموثق رسمياً من صفحة ${courseMatch.pageNumber} بلائحة الساعات المعتمدة لكلية العلوم. يسعدني الإجابة عن أي استفسار آخر!`;
        break;
      }

      // 3. Search the guide for the user query
      const searchResult = searchGuide(userMessage);
      const topTopic = searchResult.topics[0];
      if (topTopic) {
        let details = topTopic.summary || '';
        if (topTopic.fullText) {
          const cleanText = topTopic.fullText
            .replace(/---\s*صفحة\s*\d+\s*من\s*الدليل\s*---/g, '')
            .trim();
          details = cleanText.slice(0, 1000);
        }
        reply = `أهلاً بك يا ${name || 'زميلنا'}. بناءً على «دليل الطالب لكلية العلوم - جامعة عين شمس»:\n\n**${topTopic.title}** (صفحة ${topTopic.pages.join('، ')}):\n${details}\n\nيسعدني الإجابة على أي استفسار تفصيلي آخر بخصوص الشروط أو المواد!`;
      } else {
        reply = `تم تسجيل بياناتك بنجاح يا ${name || 'زميلنا'} في كلية العلوم (${department || ''} | ${academicYear || ''}).\nيفضل تسجيل بريدك الإلكتروني وكلمة مرور لحسابك لحفظ محادثاتك وأسئلتك ونقاطك.`;
      }
      break;
    }
  }

  return { reply, extractedProfile: extracted };
}

/**
 * Main AI response function
 * Uses Groq (openai/gpt-oss-120b / openai/gpt-oss-20b / qwen/qwen3.8-27b) with smart local search grounding
 */
async function generateAIResponse({ student, conversationHistory = [], userMessage, justCompleted = false }: any) {
  const groqApiKeys = getGroqApiKeys();

  const profileState = {
    name: student?.name || null,
    faculty: 'كلية العلوم - جامعة عين شمس',
    department: student?.department || null,
    academicYear: student?.academicYear || null,
    interests: student?.interests || [],
  };

  // If no API key, use reliable local fallback
  if (!groqApiKeys || groqApiKeys.length === 0) {
    return generateLocalResponse(userMessage, student);
  }

  try {
    // 1. Retrieve the EXACT matching guide sections from our structured KB with contextual awareness
    const { topics, contextText, detectedContext } = searchGuide(userMessage, 2, {
      conversationHistory,
      student
    });

    const configuredModel = process.env.GROQ_MODEL || process.env.AI_MODEL || 'openai/gpt-oss-120b';
    
    // Priority order: configured model, then openai/gpt-oss-120b, then openai/gpt-oss-20b, then qwen/qwen3.8-27b
    const modelsToTry = [configuredModel];
    for (const m of ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b']) {
      if (!modelsToTry.includes(m)) modelsToTry.push(m);
    }

    const messages = [
      {
        role: 'system',
        content: `${SYSTEM_IDENTITY}

بيانات الطالب الحالية:
${JSON.stringify(profileState, null, 2)}

بيانات دليل الطالب وجداول المحاضرات الرسمية المسترجعة ذات الصلة بالسؤال (المصادر المعتمدة الوحيدة):
${contextText}

${justCompleted ? `مهم جداً: الطالب أكمل تسجيل بياناته للتو! يجب أن يشتمل ردك في سطرين فقط على:
1. ترحيب احترافي وتشجيع لطالب كلية العلوم.
2. نصيحة واضحة ومباشرة: "يفضل تسجيل إيميل وكلمة مرور لحسابك لحفظ كافة محادثاتك وأسئلتك ونقاطك، وسأنقلك الآن إلى لوحة التحكم." دون ذكر أي جداول إطلاقاً.` : ''}

تعليمات الإخراج الإجبارية:
أرجع ردك في صيغة JSON فقط بدون أي نص خارجه:
{
  "reply": "الرد بأسلوب أكاديمي احترافي مهذب ومفصل بنقاط واضحة وموثق بأرقام صفحات ومواد الدليل، شامل لكافة الشروط والمتطلبات دون أي إيجاز مخل ودون ألقاب مثل يا بطل أو يا قائد",
  "extractedProfile": {
    "name": "الاسم أو null",
    "department": "القسم أو الشعبة أو null",
    "academicYear": "الفرقة الدراسية أو null",
    "interests": ["قائمة اهتمامات الطالب العلمية والمهنية"]
  }
}`
      },
      ...conversationHistory.slice(-3).map((m: any) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.role === 'assistant' && (m.content || '').length > 500 ? `${(m.content || '').slice(0, 500)}...` : m.content
      })),
      { role: 'user', content: userMessage }
    ];

    let completion: any = null;
    let lastError: any = null;

    for (const apiKey of groqApiKeys) {
      const groq = new Groq({ apiKey });
      for (const model of modelsToTry) {
        try {
          completion = await groq.chat.completions.create({
            model,
            messages,
            temperature: 0.3,
            max_tokens: 1500,
            response_format: { type: 'json_object' }
          });

          if (completion?.choices[0]?.message?.content) {
            break; // Success with this model!
          }
        } catch (err: any) {
          console.warn(`[Groq Model ${model} on key ...${apiKey.slice(-6)} failed]:`, err.message);
          lastError = err;
          // If rate limited on this key, break to try the next API key!
          if (err.status === 429 || err.message?.includes('Rate limit') || err.message?.includes('Limit 200000')) {
            break;
          }
        }
      }
      if (completion?.choices[0]?.message?.content) {
        break; // Success!
      }
    }

    const outputText = completion?.choices[0]?.message?.content;
    if (!outputText) throw lastError || new Error('Empty response from all Groq models');

    let parsed: any = {};
    try {
      const jsonMatch = outputText.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch ? jsonMatch[0] : outputText);
    } catch (parseError) {
      // Fallback regex extraction if JSON had trailing characters or formatting glitch
      const replyMatch = outputText.match(/"reply"\s*:\s*"((?:[^"\\]|\\.)*)"/);
      if (replyMatch) {
        try {
          parsed = { reply: JSON.parse(`"${replyMatch[1]}"`) };
        } catch {
          parsed = { reply: replyMatch[1].replace(/\\n/g, '\n').replace(/\\"/g, '"') };
        }
      } else {
        parsed = { reply: outputText.replace(/^[\s{"]*reply[\s":]*/i, '').replace(/\}?\s*$/, '').trim() };
      }
    }

    // Merge manual regex extraction with AI extraction for maximum robustness
    const manualExtract = extractProfileFromText(userMessage, profileState);
    const combinedExtracted: any = {};

    const aiExtract: any = parsed.extractedProfile || {};
    for (const key of ['name', 'department', 'academicYear']) {
      const val = aiExtract[key] || (manualExtract as any)[key] || null;
      if (val && val !== 'null') combinedExtracted[key] = val;
    }

    if (parsed.extractedProfile && Array.isArray(parsed.extractedProfile.interests)) {
      combinedExtracted.interests = parsed.extractedProfile.interests;
    } else if (manualExtract.interests && manualExtract.interests.length > 0) {
      combinedExtracted.interests = Array.from(new Set([...profileState.interests, ...manualExtract.interests]));
    }

    const finalReply = parsed.reply || '';

    return { reply: finalReply, extractedProfile: combinedExtracted, matchedTopics: topics };
  } catch (error: any) {
    console.error('[AI Service Error - using local fallback]:', error.message);
    return generateLocalResponse(userMessage, student);
  }
}

export default { generateAIResponse, extractProfileFromText };
