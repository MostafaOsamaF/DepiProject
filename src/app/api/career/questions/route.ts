import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Student from '@/models/Student';
import Groq from 'groq-sdk';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('studentId');
    
    let context = 'طالب جديد بكلية العلوم - جامعة عين شمس.';
    if (studentId) {
      const student = await Student.findById(studentId);
      if (student) {
        context = `الطالب اسمه ${student.name || 'طالب علوم'}، يدرس في كلية العلوم - جامعة عين شمس، قسم/شعبة: ${student.department || 'العلوم العامة'}، في ${student.academicYear || 'الفرقة الأولى'}. اهتماماته: ${(student.interests || []).join('، ')}.`;
      }
    }

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const modelName = process.env.GROQ_MODEL || process.env.AI_MODEL || 'openai/gpt-oss-120b';

    const prompt = `أنت مستشار مهني بالذكاء الاصطناعي متخصص حصرياً في توجيه طلاب كلية العلوم - جامعة عين شمس (Faculty of Science, Ain Shams University).
بيانات الطالب:
${context}

قم بتأليف 3 أسئلة اختيارات (Multiple Choice) لاكتشاف المسار المهني والعلمي الأنسب لطالب كلية العلوم بالتحديد:
- مسارات المعامل والتحاليل الطبية والبيولوجية والأدوية.
- مسارات علوم الحاسب والذكاء الاصطناعي والمعلوماتية الحيوية (Bioinformatics).
- مسارات شركات البترول والغاز والجيولوجيا والتعدين.
- مسارات الكيمياء التطبيقية ومصانع الأدوية والرقابة على الجودة (QC/QA).
- مسارات الفيزياء الطبية والأجهزة والأشعة ومراكز الأورام.
- مسار البحث العلمي والأكاديمي.

الأسئلة يجب أن تكون مبتكرة، ممتعة، علمية وواقعية تناسب كلية العلوم بجامعة عين شمس، وكل سؤال يحتوي على 3 أو 4 خيارات.

أعد النتيجة بصيغة JSON فقط بهذا الشكل الصارم:
{
  "questions": [
    {
      "id": "q1",
      "question": "نص السؤال الأول هنا",
      "options": [
        { "id": "A", "label": "الخيار الأول" },
        { "id": "B", "label": "الخيار الثاني" },
        { "id": "C", "label": "الخيار الثالث" }
      ]
    }
  ]
}`;

    const completion = await groq.chat.completions.create({
      model: modelName,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1200,
      response_format: { type: 'json_object' }
    });

    const rawContent = completion.choices[0]?.message?.content || '{"questions": []}';
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    const jsonString = jsonMatch ? jsonMatch[0] : '{"questions": []}';
    const parsed = JSON.parse(jsonString);
    
    return NextResponse.json({ success: true, questions: parsed.questions });
  } catch (error: any) {
    console.error('[Career Explorer Questions Error]:', error);
    // Fallback questions for Science Faculty
    const fallbackQuestions = [
      {
        id: "q1",
        question: "لو خيّروك تقضي يوم كامل في كلية العلوم، تختار تقضيه فين؟",
        options: [
          { id: "A", label: "في معمل الكيمياء أو البيولوجي وسط الكواشف والتحاليل الدقيقة" },
          { id: "B", label: "في معمل الحاسبات والبرمجة بنبني نماذج ذكاء اصطناعي وداتا" },
          { id: "C", label: "في رحلة حقلية جيولوجية أو استكشاف صخور ومعادن وآبار" },
          { id: "D", label: "في معمل الفيزياء والأجهزة المتطورة والنانوتكنولوجي" }
        ]
      },
      {
        id: "q2",
        question: "إيه التحدي الأكبر اللي نفسك تساهم في حله بعد التخرج؟",
        options: [
          { id: "A", label: "تطوير علاج أو دواء جديد وتشخيص الأمراض المستعصية" },
          { id: "B", label: "بناء سيستم برمجي ذكي يخدم العلوم والأبحاث" },
          { id: "C", label: "استكشاف مصادر طاقة ومعادن ومياه جوفية لمستقبل مصر" },
          { id: "D", label: "البحث الأكاديمي واكتشاف نظريات وتطبيقات علمية جديدة" }
        ]
      },
      {
        id: "q3",
        question: "بيئة العمل المثالية بالنسبة لك بعد تخرجك من علوم عين شمس؟",
        options: [
          { id: "A", label: "مستشفى كبير أو معمل تحاليل طبي أو شركة أدوية مرموقة" },
          { id: "B", label: "شركة تكنولوجيا وبرمجيات أو Remote Work من البيت" },
          { id: "C", label: "مواقع شركات البترول والتعدين والمشاريع القومية الكبرى" },
          { id: "D", label: "مراكز بحوث وجامعات وهيئات علمية دولية" }
        ]
      }
    ];

    return NextResponse.json({ success: true, questions: fallbackQuestions });
  }
}
