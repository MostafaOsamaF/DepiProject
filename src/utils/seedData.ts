import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Challenge from '../models/Challenge';
import Student from '../models/Student';

dotenv.config({ path: '.env.local' });

export const scienceChallenges50 = [
  // 1-10: استكشاف معالم ومباني كلية العلوم
  {
    title: "استكشف متحف الجيولوجيا العريق بكلية العلوم",
    description: "متحف الجيولوجيا في علوم عين شمس كنز حقيقي! زوره وشوف الحفريات والصخور النادرة.",
    category: "معالم الكلية",
    points: 20,
    isActive: true
  },
  {
    title: "حدد مكان معمل الكيمياء العامة ومدرجك",
    description: "اعرف مكان معمل الكيمياء ومدرج (1) أو مدرجك التابع لشعبتك عشان متتأخرش في أول سكشن.",
    category: "معالم الكلية",
    points: 15,
    isActive: true
  },
  {
    title: "صورة تذكارية أمام مبنى كلية العلوم التاريخي",
    description: "التقط صورة سيلفي تذكارية أمام بوابة كلية العلوم - جامعة عين شمس.",
    category: "معالم الكلية",
    points: 15,
    isActive: true
  },
  {
    title: "استكشف قسم علوم الحاسب والرياضيات",
    description: "زور مبنى قسم الرياضيات وعلوم الحاسب وشوف معامل الكمبيوتر ومدرجات القسم.",
    category: "معالم الكلية",
    points: 15,
    isActive: true
  },
  {
    title: "زور حديقة النباتات أو قسم علم النبات",
    description: "قسم النبات يضم عينات ونباتات علمية مميزة، مر عليه وشوف أبحاث القسم.",
    category: "معالم الكلية",
    points: 15,
    isActive: true
  },
  {
    title: "اكتشف مكتبة كلية العلوم المركزية",
    description: "زور مكتبة الكلية واعرف إزاي تستعير أو تقرأ مراجع علمية متخصصة.",
    category: "معالم الكلية",
    points: 20,
    isActive: true
  },
  {
    title: "اعرف مكان شؤون الطلاب وخزينة الكلية",
    description: "مكان شؤون الطلاب حيوي جداً لاستخراج الكارنيهات والشهادات وتأكيد القيد.",
    category: "معالم الكلية",
    points: 10,
    isActive: true
  },
  {
    title: "شاهد معمل الفيزياء وأجهزة القياس",
    description: "مر على معمل الفيزياء وشوف تجارب الضوء والكهربية والعدسات.",
    category: "معالم الكلية",
    points: 15,
    isActive: true
  },
  {
    title: "استكشف قسم الحشرات والمجموعات المحنطة",
    description: "قسم الحشرات يضم واحدة من أقدم مجموعات الحشرات الطبية والزراعية بمصر!",
    category: "معالم الكلية",
    points: 20,
    isActive: true
  },
  {
    title: "اعرف مكان رعاية الشباب والأنشطة الطلابية",
    description: "مقر رعاية الشباب هو بوابتك للأنشطة الرياضية والرحلات والأسر والمسابقات.",
    category: "معالم الكلية",
    points: 10,
    isActive: true
  },

  // 11-20: تحديات لائحة الساعات المعتمدة ودليل الطالب
  {
    title: "تحدي شروط مرتبة الشرف من الدليل",
    description: "اسأل المساعد الذكي عن شروط مرتبة الشرف (مادة 14) واعرف المعدل التراكمي المطلوب.",
    category: "تحدي اللائحة",
    points: 15,
    isActive: true
  },
  {
    title: "تحدي نسبة الـ 15% غياب والحرمان",
    description: "اسأل المساعد عن المادة (12) واعرف عقوبة تجاوز 15% غياب بدون عذر مقبول.",
    category: "تحدي اللائحة",
    points: 15,
    isActive: true
  },
  {
    title: "تحدي ساعات التخرج للمنفرد والمزدوج",
    description: "اسأل المساعد عن الفرق بين ساعات تخرج التخصص المنفرد (134) والمزدوج (140) في مادة (5).",
    category: "تحدي اللائحة",
    points: 15,
    isActive: true
  },
  {
    title: "تحدي التدريب الميداني الصيفي (مادة 17)",
    description: "اعرف مدة التدريب الصيفي الإجباري بين المستوى الثالث والرابع وكيف يرتبط بمشروع التخرج.",
    category: "تحدي اللائحة",
    points: 15,
    isActive: true
  },
  {
    title: "تحدي جدول التقديرات والـ GPA (مادة 13)",
    description: "اسأل المساعد: 'تقدير جيد جداً B+ بيبدأ من كام في المية ونقاطه كام؟'.",
    category: "تحدي اللائحة",
    points: 15,
    isActive: true
  },
  {
    title: "تحدي الإنذار الأكاديمي (مادة 15)",
    description: "اعرف متى يوجه للطالب إنذار أكاديمي وما هو الحد الأدنى للـ GPA المسموح به.",
    category: "تحدي اللائحة",
    points: 15,
    isActive: true
  },
  {
    title: "تحدي مهلة الحذف والإضافة والانسحاب",
    description: "اسأل المساعد عن المدة المسموح بها لحذف أو إضافة مقرر بعد بدء الفصل الدراسي.",
    category: "تحدي اللائحة",
    points: 15,
    isActive: true
  },
  {
    title: "تحدي شروط تعديل مسار التخصص (مادة 10)",
    description: "اعرف ما هي شروط التحويل من قسم لآخر داخل كلية العلوم بحسب اللائحة.",
    category: "تحدي اللائحة",
    points: 15,
    isActive: true
  },
  {
    title: "تحدي خطوات تقديم العذر الطبي",
    description: "اعرف من الدليل خطوات اعتماد العذر المرضي في حالة الغياب عن الامتحانات.",
    category: "تحدي اللائحة",
    points: 15,
    isActive: true
  },
  {
    title: "تحدي الفصل الصيفي وشروط التسجيل",
    description: "اسأل المساعد عن قواعد فتح الفصل الصيفي والحد الأقصى للساعات المسموحة فيه.",
    category: "تحدي اللائحة",
    points: 15,
    isActive: true
  },

  // 21-30: تحديات علمية سريعة وخفيفة (Science Fun Trivia)
  {
    title: "تحدي الـ 5 عناصر كيميائية في 10 ثواني",
    description: "سمّي 5 عناصر من الجدول الدوري مع رموزها الكيميائية لزميلك بسرعة بدون ما تبص في الموبايل!",
    category: "تحدي علمي",
    points: 20,
    isActive: true
  },
  {
    title: "اشرح ظاهرة التوتر السطحي في جملة واحدة",
    description: "اشرح لزميلك ليه الحشرات بتقدر تمشي على سطح الماء بأسلوب علمي بسيط.",
    category: "تحدي علمي",
    points: 20,
    isActive: true
  },
  {
    title: "تحدي كود 'Hello Faculty of Science'",
    description: "اكتب كود طباعة جملة علمية بأي لغة برمجة (بايثون، C++، جافا) على ورقة وشاركها.",
    category: "تحدي علمي",
    points: 20,
    isActive: true
  },
  {
    title: "لغز الفرق بين DNA و RNA",
    description: "اذكر لزميلك 3 فروق علمية جوهرية بين الحمض النووي DNA و RNA.",
    category: "تحدي علمي",
    points: 20,
    isActive: true
  },
  {
    title: "تحدي أنواع الصخور الجيولوجية الثلاثة",
    description: "سمّي الأنواع الرئيسية الثلاثة للصخور (نارية، رسوبية، متحولة) مع مثال لصخر لكل نوع.",
    category: "تحدي علمي",
    points: 20,
    isActive: true
  },
  {
    title: "تحدي سرعة الضوء وسرعة الصوت",
    description: "قول لزميلك سرعة الضوء وسرعة الصوت في الهواء، وليه بنشوف البرق قبل ما نسمع الرعد!",
    category: "تحدي علمي",
    points: 15,
    isActive: true
  },
  {
    title: "تحدي حساب الـ Molarity في دقيقة",
    description: "قول لزميلك تعريف المولارية (Molarity) ووحدتها المستخدمة في المعامل الكيميائية.",
    category: "تحدي علمي",
    points: 15,
    isActive: true
  },
  {
    title: "اذكر 3 كائنات دقيقة مفيدة للبشرية",
    description: "سمّي 3 أنواع من البكتيريا أو الفطريات المفيدة في صناعة الأدوية أو الأغذية.",
    category: "تحدي علمي",
    points: 20,
    isActive: true
  },
  {
    title: "تحدي البت والبايت (Bit vs Byte)",
    description: "اشرح لزميلك في 15 ثانية الفرق بين البت والبايت والكيلوبايت في علوم الحاسب.",
    category: "تحدي علمي",
    points: 15,
    isActive: true
  },
  {
    title: "تحدي النانوتكنولوجي",
    description: "ما هو مقياس النانومتر؟ واذكر تطبيقاً واحداً للنانو في العلوم الحديثة أو الطب.",
    category: "تحدي علمي",
    points: 20,
    isActive: true
  },

  // 31-40: التواصل والزمالة والتعارف في كلية العلوم
  {
    title: "اتعرف على زميل من شعبة مختلفة عن شعبتك",
    description: "لو إنت علوم طبيعية اتعرف على طالب من بيولوجي أو جيولوجيا أو العكس، وتبادلوا أرقامكم!",
    category: "تواصل وزمالة",
    points: 20,
    isActive: true
  },
  {
    title: "اسأل طالب فرقة رابعة عن نصيحة ذهبية",
    description: "روح لطالب في سنة رابعة واسأله: 'إيه أكتر نصيحة تنصحني بيها عشان أجيب تقدير عالي؟'.",
    category: "تواصل وزمالة",
    points: 25,
    isActive: true
  },
  {
    title: "حيّي معيد أو مشرف معمل بابتسامة",
    description: "سلم على أحد المعيدين أو مشرفي المعامل بالكلية باحترام وتمنى له يوماً دراسياً سعيداً.",
    category: "تواصل وزمالة",
    points: 20,
    isActive: true
  },
  {
    title: "كوّن فريق مذاكرة من 3 طلاب",
    description: "اتفق مع 2 من زملائك على تكوين جروب مذاكرة لتبادل المحاضرات والمذكرات.",
    category: "تواصل وزمالة",
    points: 25,
    isActive: true
  },
  {
    title: "ساعد طالباً تائهاً في الوصول لمدرجه",
    description: "لو لقيت طالب جديد محتار في مكان سكشن أو معمل، ساعده ووجهه للمكان الصحيح.",
    category: "تواصل وزمالة",
    points: 25,
    isActive: true
  },
  {
    title: "صورة جماعية مع 3 من زملاء شعبتك",
    description: "التقط صورة للذكرى مع 3 من زملائك الجدد في رحاب كلية العلوم.",
    category: "تواصل وزمالة",
    points: 20,
    isActive: true
  },
  {
    title: "اسأل طالب كيمياء حيوية عن أبحاثه",
    description: "افتح حواراً سريعاً مع طالب بايو أو ميكرو عن أحدث تجربة معملية اشتغل عليها.",
    category: "تواصل وزمالة",
    points: 20,
    isActive: true
  },
  {
    title: "شارك معلومة لائحية مفيدة على جروب دفعتك",
    description: "شارك معلومة من الدليل (زي ساعات التخرج أو قواعد الغياب) مع زملائك لتوعيتهم.",
    category: "تواصل وزمالة",
    points: 15,
    isActive: true
  },
  {
    title: "شجّع زميلاً متوتراً من الدراسة",
    description: "كلم زميلاً قلقاً من ضغط الكلية وشجعه إن كلية العلوم بتخرّج علماء ومستقبلها واعد.",
    category: "تواصل وزمالة",
    points: 20,
    isActive: true
  },
  {
    title: "اتعرف على طالب من قسم الجيولوجيا أو البترول",
    description: "اسأله عن الرحلات الحقلية واستكشاف الآبار والصخور وكيف تبدو دراستهم.",
    category: "تواصل وزمالة",
    points: 20,
    isActive: true
  },

  // 41-50: مهارات وتفكير علمي للمستقبل
  {
    title: "اكتب فكرة مشروع تخرج خيالي يخدم مصر",
    description: "في سطرين، اكتب فكرة تطبيق علمي أو بحثي في تخصصك لحل مشكلة واقعية.",
    category: "تفكير علمي",
    points: 25,
    isActive: true
  },
  {
    title: "دوّن مصطلحاً علمياً جديداً تعلمته اليوم",
    description: "اكتب مصطلحاً علمياً أو طبياً أو برمجياً سمعته لأول مرة اليوم في نوتة موبايلك.",
    category: "تفكير علمي",
    points: 15,
    isActive: true
  },
  {
    title: "ارسم خلية نباتية أو حيوانية سريعة في 30 ثانية",
    description: "ارسم كروكي سريع لخلية مع النواة والميتوكوندريا على ورقة ووريها لصديقك.",
    category: "تفكير علمي",
    points: 20,
    isActive: true
  },
  {
    title: "اعرف اسم عميد كلية العلوم الحالي ووكلائه",
    description: "شوف لوحة الشرف في مدخل الكلية واعرف قيادات الكلية وعميدها الحالي.",
    category: "تفكير علمي",
    points: 15,
    isActive: true
  },
  {
    title: "اكتب اسمك بالحروف اللاتينية والكيميائية",
    description: "حاول تشكّل حروف اسمك من رموز عناصر الجدول الدوري (مثلاً: Mo-S-Ta-Fa)! ممتعة جداً!",
    category: "تفكير علمي",
    points: 25,
    isActive: true
  },
  {
    title: "لخص في 15 ثانية دور قسمك في خدمة المجتمع",
    description: "احكي لزميلك إزاي تخصصك (كيمياء، حاسب، بيولوجي، جيولوجيا...) بيغير حياة الناس.",
    category: "تفكير علمي",
    points: 20,
    isActive: true
  },
  {
    title: "ابحث عن نبات طبي مصري واستخداماته",
    description: "ابحث سريعاً عن نبات طبي مصري (زي حبة البركة أو البابونج) وتأثيره الدوائي.",
    category: "تفكير علمي",
    points: 15,
    isActive: true
  },
  {
    title: "اقرأ أحدث إعلان رسمي على لوحة إعلانات قسمك",
    description: "زور لوحة إعلانات قسمك واعرف مواعيد السكاشن أو الجداول الرسمية المعلنة.",
    category: "تفكير علمي",
    points: 15,
    isActive: true
  },
  {
    title: "تحدي لغز رياضي سريع مع طالب رياضيات",
    description: "اطلب من طالب قسم الرياضيات لغز منطقي أو مسألة رياضية ذكية وحاول تحلها معاه.",
    category: "تفكير علمي",
    points: 20,
    isActive: true
  },
  {
    title: "استكشف كارييرك عبر AI Career Explorer",
    description: "افتح مكتشف الكاريير في المنصة، جاوب على الأسئلة الثلاثة، واعرف مسارك الوظيفي المستقبلي!",
    category: "تفكير علمي",
    points: 25,
    isActive: true
  }
];

const mockScienceStudents = [
  {
    name: "مصطفى",
    faculty: "كلية العلوم - جامعة عين شمس",
    department: "قسم علوم الحاسب",
    academicYear: "الفرقة الثانية",
    interests: ["البرمجة وعلوم الحاسب والـ AI", "Gaming & Tech"],
    points: 65,
    isOnboardingComplete: true
  },
  {
    name: "سارة",
    faculty: "كلية العلوم - جامعة عين شمس",
    department: "قسم الكيمياء الحيوية",
    academicYear: "الفرقة الثالثة",
    interests: ["التحاليل الطبية والبيولوجية", "البحث العلمي والأكاديمي"],
    points: 80,
    isOnboardingComplete: true
  },
  {
    name: "أحمد",
    faculty: "كلية العلوم - جامعة عين شمس",
    department: "شعبة العلوم الطبيعية",
    academicYear: "الفرقة الأولى",
    interests: ["البرمجة وعلوم الحاسب والـ AI", "الفيزياء الطبية والأشعة"],
    points: 35,
    isOnboardingComplete: true
  },
  {
    name: "مريم",
    faculty: "كلية العلوم - جامعة عين شمس",
    department: "قسم الجيولوجيا",
    academicYear: "الفرقة الرابعة",
    interests: ["البترول والجيولوجيا والطاقة", "البحث العلمي والأكاديمي"],
    points: 90,
    isOnboardingComplete: true
  },
  {
    name: "يوسف",
    faculty: "كلية العلوم - جامعة عين شمس",
    department: "قسم الميكروبيولوجي",
    academicYear: "الفرقة الثانية",
    interests: ["التحاليل الطبية والبيولوجية", "الصناعات الكيميائية والدوائية"],
    points: 40,
    isOnboardingComplete: true
  }
];

async function seedData() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sfe_ai';
    await mongoose.connect(mongoUri);
    console.log('[Seed Script] Connected to MongoDB for Faculty of Science.');

    await Challenge.deleteMany({});
    await Challenge.insertMany(scienceChallenges50);
    console.log(`[Seed Script] Inserted all ${scienceChallenges50.length} curated Science challenges!`);

    await Student.deleteMany({ name: { $in: ["مصطفى", "سارة", "أحمد", "مريم", "يوسف"] } });
    await Student.insertMany(mockScienceStudents);
    console.log('[Seed Script] Inserted mock Science students.');

    console.log('[Seed Script] Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  seedData();
}

module.exports = seedData;
