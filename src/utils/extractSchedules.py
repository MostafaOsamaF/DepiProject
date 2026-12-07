import json
import re
import sys
import io
import pypdf

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

def strip_tashkeel(s):
    return re.sub(r'[\u064b-\u065f\u0640]', '', s)

# Load course catalog for official titles
code_to_name = {}
try:
    with open('src/data/coursesCatalog.json', 'r', encoding='utf-8') as f:
        catalog = json.load(f)
    for prog in catalog:
        for lvl_name, lvl_data in prog.get('levels', {}).items():
            text = lvl_data.get('text', '')
            for match in re.finditer(r'([A-Z]{3,4}\s*\d{3})\s+([^\n\d]{3,45})', text):
                c_code = re.sub(r'\s+', ' ', match.group(1).strip())
                raw_title = match.group(2).strip()
                clean_title = re.sub(r'\s+', ' ', re.sub(r'[0-9()\-]+', '', raw_title)).strip()
                if len(clean_title) > 2 and c_code not in code_to_name:
                    code_to_name[c_code] = clean_title
                no_space = c_code.replace(' ', '')
                if len(clean_title) > 2 and no_space not in code_to_name:
                    code_to_name[no_space] = clean_title
except Exception as e:
    print('Warning: could not load coursesCatalog.json:', e)

print(f"Loaded {len(code_to_name)} course code mappings.")

# Exact page mapping for Level 2
LEVEL2_MAP = {
    1: {'name': 'المستوى الثاني (غلاف الجدول)', 'dept': 'كلية العلوم', 'kw': []},
    2: {'name': 'برنامج الرياضيات (تخصص منفرد)', 'dept': 'قسم الرياضيات', 'kw': ['رياضيات', 'رياضة']},
    3: {'name': 'برنامج الرياضيات البحتة وعلوم الحاسب (تخصص مزدوج)', 'dept': 'قسم الرياضيات وعلوم الحاسب', 'kw': ['رياضيات وحاسب', 'حاسب ورياضيات', 'بحتة وحاسب']},
    4: {'name': 'برنامج الإحصاء الرياضي وعلوم الحاسب (تخصص مزدوج)', 'dept': 'قسم الإحصاء وعلوم الحاسب', 'kw': ['احصاء وحاسب', 'حاسب واحصاء']},
    5: {'name': 'برنامج علوم الحاسب (تخصص منفرد)', 'dept': 'قسم علوم الحاسب', 'kw': ['علوم حاسب', 'حاسب', 'كمبيوتر', 'برمجة', 'cs']},
    6: {'name': 'برنامج الفيزياء (تخصص منفرد)', 'dept': 'قسم الفيزياء', 'kw': ['فيزياء', 'فيزيا']},
    7: {'name': 'برنامج الفيزياء الحيوية (تخصص منفرد)', 'dept': 'قسم الفيزياء الحيوية', 'kw': ['فيزياء حيوية', 'بايوفيزيكس']},
    8: {'name': 'برنامج الفيزياء والكيمياء (تخصص مزدوج)', 'dept': 'قسم الفيزياء والكيمياء', 'kw': ['فيزياء وكيمياء', 'كيمياء وفيزياء']},
    9: {'name': 'برنامج الفيزياء وعلوم الحاسب (تخصص مزدوج)', 'dept': 'قسم الفيزياء وعلوم الحاسب', 'kw': ['فيزياء وحاسب', 'حاسب وفيزياء']},
    10: {'name': 'برنامج الكيمياء (تخصص منفرد)', 'dept': 'قسم الكيمياء', 'kw': ['كيمياء', 'كيميا']},
    11: {'name': 'برنامج الكيمياء التطبيقية (تخصص منفرد)', 'dept': 'قسم الكيمياء التطبيقية', 'kw': ['كيمياء تطبيقية']},
    12: {'name': 'برنامج النبات (تخصص منفرد)', 'dept': 'قسم علم النبات', 'kw': ['نبات', 'علم النبات']},
    13: {'name': 'برنامج النبات والكيمياء (تخصص مزدوج)', 'dept': 'قسم النبات والكيمياء', 'kw': ['نبات وكيمياء']},
    14: {'name': 'برنامج علم الحيوان (تخصص منفرد)', 'dept': 'قسم علم الحيوان', 'kw': ['حيوان', 'علم الحيوان']},
    15: {'name': 'برنامج علم الحيوان والكيمياء (تخصص مزدوج)', 'dept': 'قسم علم الحيوان والكيمياء', 'kw': ['حيوان وكيمياء']},
    16: {'name': 'برنامج علم الحشرات (تخصص منفرد)', 'dept': 'قسم علم الحشرات', 'kw': ['حشرات', 'علم الحشرات']},
    17: {'name': 'برنامج الحشرات والكيمياء (تخصص مزدوج)', 'dept': 'قسم الحشرات والكيمياء', 'kw': ['حشرات وكيمياء']},
    18: {'name': 'برنامج الكيمياء الحيوية (تخصص منفرد)', 'dept': 'قسم الكيمياء الحيوية', 'kw': ['كيمياء حيوية', 'بايو', 'biochemistry']},
    19: {'name': 'برنامج الكيمياء الحيوية والكيمياء (تخصص مزدوج)', 'dept': 'قسم الكيمياء الحيوية والكيمياء', 'kw': ['كيمياء حيوية وكيمياء']},
    20: {'name': 'برنامج الميكروبيولوجي (تخصص منفرد)', 'dept': 'قسم الميكروبيولوجي', 'kw': ['ميكروبيولوجي', 'ميكرو']},
    21: {'name': 'برنامج الميكروبيولوجي والكيمياء (تخصص مزدوج)', 'dept': 'قسم الميكروبيولوجي والكيمياء', 'kw': ['ميكروبيولوجي وكيمياء']},
    22: {'name': 'برنامج الجيولوجيا (تخصص منفرد)', 'dept': 'قسم الجيولوجيا', 'kw': ['جيولوجيا']},
    23: {'name': 'برنامج الجيولوجيا والجيوفيزياء (تخصص مزدوج)', 'dept': 'قسم الجيولوجيا والجيوفيزياء', 'kw': ['جيولوجيا وجيوفيزياء']},
    24: {'name': 'برنامج الجيولوجيا والكيمياء (تخصص مزدوج)', 'dept': 'قسم الجيولوجيا والكيمياء', 'kw': ['جيولوجيا وكيمياء']},
    25: {'name': 'برنامج الجيوفيزياء (تخصص منفرد)', 'dept': 'قسم الجيوفيزياء', 'kw': ['جيوفيزياء']},
}

LEVEL3_4_MAP = {
    1: {'name': 'غلاف جدول المستوى', 'dept': 'كلية العلوم', 'kw': []},
    2: {'name': 'برنامج الرياضيات (تخصص منفرد)', 'dept': 'قسم الرياضيات', 'kw': ['رياضيات', 'رياضة']},
    3: {'name': 'برنامج الرياضيات البحتة وعلوم الحاسب (تخصص مزدوج)', 'dept': 'قسم الرياضيات وعلوم الحاسب', 'kw': ['رياضيات وحاسب', 'حاسب ورياضيات', 'بحتة وحاسب']},
    4: {'name': 'برنامج الإحصاء الرياضي وعلوم الحاسب (تخصص مزدوج)', 'dept': 'قسم الإحصاء وعلوم الحاسب', 'kw': ['احصاء وحاسب', 'حاسب واحصاء']},
    5: {'name': 'برنامج علوم الحاسب (تخصص منفرد)', 'dept': 'قسم علوم الحاسب', 'kw': ['علوم حاسب', 'حاسب', 'كمبيوتر', 'برمجة', 'cs']},
    6: {'name': 'برنامج الفيزياء (تخصص منفرد)', 'dept': 'قسم الفيزياء', 'kw': ['فيزياء', 'فيزيا']},
    7: {'name': 'برنامج الفيزياء الحيوية (تخصص منفرد)', 'dept': 'قسم الفيزياء الحيوية', 'kw': ['فيزياء حيوية', 'بايوفيزيكس']},
    8: {'name': 'برنامج الفيزياء والكيمياء (تخصص مزدوج)', 'dept': 'قسم الفيزياء والكيمياء', 'kw': ['فيزياء وكيمياء', 'كيمياء وفيزياء']},
    9: {'name': 'برنامج الفيزياء وعلوم الحاسب (تخصص مزدوج)', 'dept': 'قسم الفيزياء وعلوم الحاسب', 'kw': ['فيزياء وحاسب', 'حاسب وفيزياء']},
    10: {'name': 'برنامج الكيمياء (تخصص منفرد)', 'dept': 'قسم الكيمياء', 'kw': ['كيمياء', 'كيميا']},
    11: {'name': 'برنامج الكيمياء التطبيقية (تخصص منفرد)', 'dept': 'قسم الكيمياء التطبيقية', 'kw': ['كيمياء تطبيقية']},
    12: {'name': 'برنامج النبات (تخصص منفرد)', 'dept': 'قسم علم النبات', 'kw': ['نبات', 'علم النبات']},
    13: {'name': 'برنامج النبات والكيمياء (تخصص مزدوج)', 'dept': 'قسم النبات والكيمياء', 'kw': ['نبات وكيمياء']},
    14: {'name': 'برنامج علم الحيوان (تخصص منفرد)', 'dept': 'قسم علم الحيوان', 'kw': ['حيوان', 'علم الحيوان']},
    15: {'name': 'برنامج علم الحيوان والكيمياء (تخصص مزدوج)', 'dept': 'قسم علم الحيوان والكيمياء', 'kw': ['حيوان وكيمياء']},
    16: {'name': 'برنامج علم الحشرات (تخصص منفرد)', 'dept': 'قسم علم الحشرات', 'kw': ['حشرات', 'علم الحشرات']},
    17: {'name': 'برنامج الحشرات والكيمياء (تخصص مزدوج)', 'dept': 'قسم الحشرات والكيمياء', 'kw': ['حشرات وكيمياء']},
    18: {'name': 'برنامج الكيمياء الحيوية (تخصص منفرد)', 'dept': 'قسم الكيمياء الحيوية', 'kw': ['كيمياء حيوية', 'بايو', 'biochemistry']},
    19: {'name': 'برنامج الكيمياء الحيوية والكيمياء (تخصص مزدوج)', 'dept': 'قسم الكيمياء الحيوية والكيمياء', 'kw': ['كيمياء حيوية وكيمياء']},
    20: {'name': 'برنامج الميكروبيولوجي (تخصص منفرد)', 'dept': 'قسم الميكروبيولوجي', 'kw': ['ميكروبيولوجي', 'ميكرو']},
    21: {'name': 'برنامج الميكروبيولوجي والكيمياء (تخصص مزدوج)', 'dept': 'قسم الميكروبيولوجي والكيمياء', 'kw': ['ميكروبيولوجي وكيمياء']},
    22: {'name': 'برنامج الجيولوجيا (تخصص منفرد)', 'dept': 'قسم الجيولوجيا', 'kw': ['جيولوجيا']},
    23: {'name': 'برنامج الجيولوجيا والجيوفيزياء (تخصص مزدوج)', 'dept': 'قسم الجيولوجيا والجيوفيزياء', 'kw': ['جيولوجيا وجيوفيزياء']},
    24: {'name': 'برنامج الجيولوجيا والكيمياء (تخصص مزدوج)', 'dept': 'قسم الجيولوجيا والكيمياء', 'kw': ['جيولوجيا وكيمياء']},
    25: {'name': 'برنامج الجيوفيزياء (تخصص منفرد)', 'dept': 'قسم الجيوفيزياء', 'kw': ['جيوفيزياء']},
    26: {'name': 'برنامج جيوفيزياء البترول', 'dept': 'قسم الجيوفيزياء', 'kw': ['بترول', 'جيوفيزياء بترول']},
}

DAY_PATTERNS = [
    ('السبت', re.compile(r'(?:السبت|انظجذ|اىطجذ)')),
    ('الأحد', re.compile(r'(?:الأحد|الاحد|األحذ|الأحذ)')),
    ('الإثنين', re.compile(r'(?:الإثنين|الاثنين|الإث|اإلث|االثني|اإلثني)')),
    ('الثلاثاء', re.compile(r'(?:الثلاثاء|انثلاثبء|اىزلازبء|انثلازبء)')),
    ('الأربعاء', re.compile(r'(?:الأربعاء|الاربعاء|الارثعبء|الارثؼبء|الأرثؼبء|االرثعبء)')),
    ('الخميس', re.compile(r'(?:الخميس|انخض|انخيظ|انحظ|اىخيظ|انخميس)')),
]

def detect_day(text):
    clean = strip_tashkeel(text)
    for canon, rx in DAY_PATTERNS:
        if rx.search(clean):
            return canon
    return None

FILES = [
    {
        'level': 'المستوى الأول',
        'levelIndex': 1,
        'pdfFile': '1- First Level -   Autumn  2026-2027.pdf'
    },
    {
        'level': 'المستوى الثاني',
        'levelIndex': 2,
        'pdfFile': '2- Second Level - Autumn - 9--9-2026.pdf'
    },
    {
        'level': 'المستوى الثالث',
        'levelIndex': 3,
        'pdfFile': '3- Third Level - Autumn -9-9-2026.pdf'
    },
    {
        'level': 'المستوى الرابع',
        'levelIndex': 4,
        'pdfFile': '4- Fourth Level - Autumn -7-9-2026.pdf'
    }
]

def parse_page_days(raw_text):
    lines = [l.strip() for l in raw_text.split('\n') if l.strip()]
    days_data = {
        'السبت': [],
        'الأحد': [],
        'الإثنين': [],
        'الثلاثاء': [],
        'الأربعاء': [],
        'الخميس': []
    }

    current_day = None

    for line in lines:
        if any(h in line for h in ['مكتت وكيم', 'Office of', 'عميذ', 'مرسى', 'مرسي', 'اليـــوم', 'انُـــىو', 'اىيـــً٘', 'وك ُم انكه ُخ', 'قبئى ثأع']):
            continue

        matched_day = detect_day(line)
        if matched_day:
            current_day = matched_day

        has_code = re.search(r'([A-Z]{3,4}\s*\d{3})', line)
        has_time = re.search(r'(\d{1,2}\s*[-–]\s*\d{1,2})', line)
        has_sess_kw = any(w in line for w in ['محاضرة', 'تمارين', 'عملي', 'معمل', 'يحبضزح', 'رًبرٍَ', 'عًهٍ', 'عممي', 'فصل', 'مدرج', 'قاعة'])

        if current_day and (has_code or has_time or has_sess_kw):
            code = has_code.group(1).strip() if has_code else None
            if code:
                code = re.sub(r'\s+', ' ', code)

            time_str = has_time.group(1).replace(' ', '') if has_time else ''

            sess_type = 'محاضرة'
            if any(w in line for w in ['تمارين', 'ت.', 'رًبرٍَ', 'ث.']):
                sess_type = 'تمارين'
            elif any(w in line for w in ['عملي', 'معمل', 'عًهً', 'عًهٍ', 'عممى', 'عممي']):
                sess_type = 'عملي / معمل'

            course_name = ''
            if code and code in code_to_name:
                course_name = code_to_name[code]
            elif code and code.replace(' ', '') in code_to_name:
                course_name = code_to_name[code.replace(' ', '')]

            days_data[current_day].append({
                'raw': line,
                'type': sess_type,
                'code': code,
                'time': time_str,
                'name': course_name
            })

    return days_data

all_schedules = []

for item in FILES:
    lvl_name = item['level']
    lvl_idx = item['levelIndex']
    pdf_file = item['pdfFile']

    reader = pypdf.PdfReader(pdf_file)
    print(f"Processing {lvl_name} ({len(reader.pages)} pages) from {pdf_file}...")

    for p_idx in range(len(reader.pages)):
        page_num = p_idx + 1
        page_text = reader.pages[p_idx].extract_text() or ''

        prog_info = None
        if lvl_idx == 1:
            if page_num == 1:
                prog_info = {'name': 'المستوى الأول (غلاف الجدول)', 'dept': 'شعبة عامة', 'kw': ['اولى', 'المستوى الاول']}
            elif page_num <= 6:
                prog_info = {'name': f'شعبة العلوم الطبيعية (مجموعة {page_num - 1})', 'dept': 'شعبة العلوم الطبيعية', 'kw': ['طبيعي', 'طبيعية', 'رياضيات', 'فيزياء', f'مجموعة {page_num - 1}']}
            elif page_num <= 11:
                prog_info = {'name': f'شعبة العلوم البيولوجية (مجموعة {page_num - 6})', 'dept': 'شعبة العلوم البيولوجية', 'kw': ['بيولوجي', 'بيولوجية', 'احياء', 'كيمياء', f'مجموعة {page_num - 6}']}
            elif page_num == 12:
                prog_info = {'name': 'برنامج الجيولوجيا (المستوى الأول)', 'dept': 'قسم الجيولوجيا', 'kw': ['جيولوجيا', 'علوم جيولوجية']}
            elif page_num == 13:
                prog_info = {'name': 'برنامج الجيوفيزياء (المستوى الأول)', 'dept': 'قسم الجيوفيزياء', 'kw': ['جيوفيزياء']}
        elif lvl_idx == 2:
            prog_info = LEVEL2_MAP.get(page_num, {'name': f'برنامج المستوى الثاني (صفحة {page_num})', 'dept': 'كلية العلوم', 'kw': []})
        else: # 3 and 4
            prog_info = LEVEL3_4_MAP.get(page_num, {'name': f'برنامج المستوى {lvl_idx} (صفحة {page_num})', 'dept': 'كلية العلوم', 'kw': []})

        prog_name = prog_info['name']
        dept_name = prog_info['dept']
        keywords = list(set(prog_info['kw'] + [prog_name.lower()]))

        days_sessions = parse_page_days(page_text)

        entry = {
            'id': f"sched_{lvl_idx}_{page_num}",
            'level': lvl_name,
            'levelIndex': lvl_idx,
            'program': prog_name,
            'department': dept_name,
            'pageNumber': page_num,
            'pdfFile': pdf_file,
            'semester': 'فصل الخريف 2026/2027',
            'keywords': keywords,
            'days': days_sessions,
            'rawText': page_text.strip()
        }
        all_schedules.append(entry)

out_path = 'src/data/schedulesCatalog.json'
with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(all_schedules, f, ensure_ascii=False, indent=2)

print(f"Successfully processed {len(all_schedules)} schedule entries into {out_path}!")
