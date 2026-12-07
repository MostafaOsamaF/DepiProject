import { lookupSchedule, searchGuide } from '../services/guideSearchService';
import aiService from '../services/aiService';

async function runTests() {
  console.log('=== TEST 1: CS Level 2 - Monday Schedule ===');
  const studentCS2 = {
    name: 'مصطفى',
    department: 'قسم علوم الحاسب',
    academicYear: 'الفرقة الثانية',
  };

  const res1 = lookupSchedule('عندي ايه يوم الإثنين؟', studentCS2);
  console.log('Found:', res1?.found);
  console.log('Program:', res1?.programName, 'Level:', res1?.levelName, 'Day:', res1?.dayName);
  console.log('Page:', res1?.pageNumber, 'File:', res1?.sourceFile);
  console.log('Content:\n', res1?.content);

  console.log('\n=== TEST 2: Search for specific course (COMP 207 / Algorithms) ===');
  const res2 = lookupSchedule('محاضرة تحليل وتصميم الخوارزميات فين والساعة كام؟', studentCS2);
  console.log('Found:', res2?.found);
  console.log('Program:', res2?.programName);
  console.log('Content:\n', res2?.content);

  console.log('\n=== TEST 3: Biochemistry Level 3 - Sunday ===');
  const res3 = lookupSchedule('جدول كيمياء حيوية سنة تالتة يوم الأحد', {});
  console.log('Found:', res3?.found);
  console.log('Program:', res3?.programName, 'Level:', res3?.levelName, 'Day:', res3?.dayName);
  console.log('Content:\n', res3?.content);

  console.log('\n=== TEST 4: Level 1 Natural Sciences Group 1 ===');
  const res4 = lookupSchedule('جدول سنة اولى علوم طبيعية مجموعة 1 يوم الأحد', {});
  console.log('Found:', res4?.found);
  console.log('Program:', res4?.programName, 'Level:', res4?.levelName);
  console.log('Content:\n', res4?.content);

  console.log('\n=== TEST 5: searchGuide Integration ===');
  const searchRes = searchGuide('جدول سنة تانية حاسب يوم الإثنين', 2, { student: studentCS2 });
  console.log('Context Text length:', searchRes.contextText.length);
  console.log('Context snippet:\n', searchRes.contextText.slice(0, 500));

  console.log('\n=== TEST 6: AI Live Response via Groq ===');
  try {
    const aiRes = await aiService.generateAIResponse({
      student: studentCS2,
      userMessage: 'عندي ايه يوم الإثنين يا مساعد؟ والمحاضرات في أي قاعة؟',
      conversationHistory: []
    });
    console.log('AI Reply:\n', aiRes.reply);
  } catch (err: any) {
    console.error('AI Error:', err);
  }
}

runTests().catch(console.error);
