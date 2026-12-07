import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Student from '@/models/Student';
import Groq from 'groq-sdk';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { studentId, answers, questions } = body;
    
    let studentContext = 'طالب بكلية العلوم - جامعة عين شمس';
    let studentName = 'الطالب';
    
    if (studentId) {
      const student = await Student.findById(studentId);
      if (student) {
        studentName = student.name || 'الطالب';
        studentContext = `يدرس في كلية العلوم - جامعة عين شمس، قسم/شعبة: ${student.department || 'علوم عامة'}، الفرقة: ${student.academicYear || 'الأولى'}، اهتماماته: ${(student.interests || []).join('، ')}.`;
      }
    }

    const answersText = questions ? questions.map((q: any) => `السؤال: ${q.question}\nإجابته: ${answers[q.id] || 'لم يجب'}`).join('\n\n') : JSON.stringify(answers);

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const modelName = process.env.GROQ_MODEL || process.env.AI_MODEL || 'openai/gpt-oss-120b';

    const prompt = `أنت مستشار مهني بالذكاء الاصطناعي لطلاب كلية العلوم - جامعة عين شمس.
بيانات الطالب: ${studentName}، ${studentContext}

أجاب الطالب على الأسئلة الاستكشافية التالية:
${answersText}

بناءً على دراسته في كلية العلوم - جامعة عين شمس (برامج الكيمياء، الفيزياء، الحاسب، البيولوجي، الجيولوجيا، والبترول)، قم بتحليل شخصيته العلمية بدقة واقتراح أفضل 3 مسارات مهنية وعلمية حقيقية تتناسب معه تماماً في سوق العمل المصري والدولي.

أعد النتيجة بصيغة JSON فقط بهذا الشكل:
{
  "resultMessage": "تحليل شخصيته العلمية بالعامية المصرية الودية والمشجعة، مع ذكر كليته وقسمه...",
  "recommendations": [
    {
      "title": "اسم المسار المهني (مثال: أخصائي تحاليل طبية وكيمياء حيوية، مهندس ذكاء اصطناعي ومعلوماتية حيوية، جيولوجي استكشاف بترول ومعادن، كيميائي رقابة جودة دوائية QA/QC...)",
      "matchScore": "95%",
      "description": "شرح المسار ولماذا يناسبه وكيف تؤهله دراسته في كلية العلوم للوصول إليه"
    }
  ],
  "disclaimer": "ملاحظة: هذا الاستكشاف مبني على لوائح وبرامج كلية العلوم بجامعة عين شمس لإرشادك نحو مستقبلك المهني."
}`;

    const completion = await groq.chat.completions.create({
      model: modelName,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1400,
      response_format: { type: 'json_object' }
    });

    const rawContent = completion.choices[0]?.message?.content || '{}';
    const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
    const jsonString = jsonMatch ? jsonMatch[0] : '{}';
    const parsed = JSON.parse(jsonString);

    if (studentId) {
      await Student.findByIdAndUpdate(studentId, {
        careerProfile: {
          answers,
          topRecommendation: parsed.recommendations?.[0]?.title || 'غير محدد',
          recommendations: parsed.recommendations || [],
          updatedAt: new Date()
        }
      });
    }

    return NextResponse.json({
      success: true,
      resultMessage: parsed.resultMessage || 'تم تحليل ميولك واهتماماتك العلمية بنجاح!',
      recommendations: parsed.recommendations || [],
      disclaimer: parsed.disclaimer || 'ملاحظة: استكشاف مهني مخصص لطلاب كلية العلوم - جامعة عين شمس.'
    });
  } catch (error: any) {
    console.error('[Career Controller Error]:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
