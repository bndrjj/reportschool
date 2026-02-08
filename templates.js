// ===== Ready-Made Templates =====

const TEMPLATES = [
    {
        id: 'template-1',
        title: 'تقرير زيارة صفية',
        icon: 'fas fa-chalkboard-teacher',
        design: {
            headerStyle: 'basic',
            fontFamily: 'Cairo',
            fontSize: 'medium',
            colorScheme: 'blue-professional'
        },
        content: [
            {
                type: 'heading',
                text: 'بيانات الزيارة'
            },
            {
                type: 'iconBoxes',
                count: 3,
                boxes: [
                    { icon: 'user', title: 'المعلم/ة', content: '[اسم المعلم]' },
                    { icon: 'book', title: 'المادة', content: '[اسم المادة]' },
                    { icon: 'calendar', title: 'التاريخ', content: '[التاريخ]' }
                ]
            },
            {
                type: 'heading',
                text: 'نقاط القوة'
            },
            {
                type: 'checkList',
                items: [
                    { text: 'التخطيط الجيد للدرس', checked: false },
                    { text: 'استخدام استراتيجيات تدريس متنوعة', checked: false },
                    { text: 'إدارة الصف بفعالية', checked: false },
                    { text: 'التفاعل الإيجابي مع الطلاب', checked: false }
                ]
            },
            {
                type: 'heading',
                text: 'التوصيات'
            },
            {
                type: 'paragraph',
                text: '[أدخل التوصيات هنا]'
            }
        ]
    },
    {
        id: 'template-2',
        title: 'شهادة تقدير',
        icon: 'fas fa-award',
        design: {
            headerStyle: 'light',
            fontFamily: 'El Messiri',
            fontSize: 'large',
            colorScheme: 'green-modern'
        },
        content: [
            {
                type: 'heading',
                text: 'شهادة تقدير وعرفان'
            },
            {
                type: 'paragraph',
                text: 'تتقدم إدارة المدرسة بأسمى آيات الشكر والتقدير للأستاذ/ة'
            },
            {
                type: 'heading',
                text: '[اسم المكرم/ة]'
            },
            {
                type: 'paragraph',
                text: 'وذلك لجهوده المميزة في [المجال]'
            },
            {
                type: 'paragraph',
                text: 'نسأل الله أن يجعل ذلك في ميزان حسناته'
            }
        ]
    },
    {
        id: 'template-3',
        title: 'تقرير إنجاز',
        icon: 'fas fa-chart-line',
        design: {
            headerStyle: 'basic',
            fontFamily: 'Cairo',
            fontSize: 'medium',
            colorScheme: 'gray-formal'
        },
        content: [
            {
                type: 'heading',
                text: 'ملخص الإنجازات'
            },
            {
                type: 'contentBoxes',
                boxes: [
                    { title: 'الفترة', content: '[الفترة الزمنية]' },
                    { title: 'القسم', content: '[اسم القسم]' }
                ]
            },
            {
                type: 'heading',
                text: 'الإنجازات الرئيسية'
            },
            {
                type: 'list',
                ordered: false,
                items: [
                    '[الإنجاز الأول]',
                    '[الإنجاز الثاني]',
                    '[الإنجاز الثالث]'
                ]
            },
            {
                type: 'heading',
                text: 'الإحصائيات'
            },
            {
                type: 'table',
                headers: ['البند', 'العدد', 'النسبة'],
                rows: [
                    ['البرامج المنفذة', '0', '0%'],
                    ['المستفيدون', '0', '0%'],
                    ['نسبة الرضا', '0', '0%']
                ]
            }
        ]
    },
    {
        id: 'template-4',
        title: 'خطة عمل',
        icon: 'fas fa-tasks',
        design: {
            headerStyle: 'basic',
            fontFamily: 'Cairo',
            fontSize: 'medium',
            colorScheme: 'aqua-vibrant'
        },
        content: [
            {
                type: 'heading',
                text: 'الأهداف'
            },
            {
                type: 'list',
                ordered: true,
                items: [
                    '[الهدف الأول]',
                    '[الهدف الثاني]',
                    '[الهدف الثالث]'
                ]
            },
            {
                type: 'heading',
                text: 'خطة التنفيذ'
            },
            {
                type: 'table',
                headers: ['المهمة', 'المسؤول', 'الموعد', 'الحالة'],
                rows: [
                    ['[المهمة الأولى]', '[الاسم]', '[التاريخ]', '[الحالة]'],
                    ['[المهمة الثانية]', '[الاسم]', '[التاريخ]', '[الحالة]'],
                    ['[المهمة الثالثة]', '[الاسم]', '[التاريخ]', '[الحالة]']
                ]
            },
            {
                type: 'heading',
                text: 'الملاحظات'
            },
            {
                type: 'paragraph',
                text: '[أدخل الملاحظات هنا]'
            }
        ]
    },
    {
        id: 'template-5',
        title: 'محضر اجتماع',
        icon: 'fas fa-users',
        design: {
            headerStyle: 'basic',
            fontFamily: 'Tajawal',
            fontSize: 'medium',
            colorScheme: 'blue-dark'
        },
        content: [
            {
                type: 'iconBoxes',
                count: 3,
                boxes: [
                    { icon: 'calendar', title: 'التاريخ', content: '[التاريخ]' },
                    { icon: 'clock', title: 'الوقت', content: '[الوقت]' },
                    { icon: 'map-marker', title: 'المكان', content: '[المكان]' }
                ]
            },
            {
                type: 'heading',
                text: 'الحضور'
            },
            {
                type: 'checkList',
                items: [
                    { text: '[الاسم الأول]', checked: false },
                    { text: '[الاسم الثاني]', checked: false },
                    { text: '[الاسم الثالث]', checked: false }
                ]
            },
            {
                type: 'heading',
                text: 'جدول الأعمال'
            },
            {
                type: 'list',
                ordered: true,
                items: [
                    '[البند الأول]',
                    '[البند الثاني]',
                    '[البند الثالث]'
                ]
            },
            {
                type: 'heading',
                text: 'القرارات'
            },
            {
                type: 'paragraph',
                text: '[أدخل القرارات هنا]'
            }
        ]
    },
    {
        id: 'template-6',
        title: 'تقرير تقييم',
        icon: 'fas fa-clipboard-check',
        design: {
            headerStyle: 'light',
            fontFamily: 'Cairo',
            fontSize: 'medium',
            colorScheme: 'orange-warm'
        },
        content: [
            {
                type: 'heading',
                text: 'معلومات التقييم'
            },
            {
                type: 'contentBoxes',
                boxes: [
                    { title: 'الجهة المقيمة', content: '[اسم الجهة]' },
                    { title: 'فترة التقييم', content: '[الفترة]' }
                ]
            },
            {
                type: 'heading',
                text: 'معايير التقييم'
            },
            {
                type: 'table',
                headers: ['المعيار', 'الدرجة', 'الملاحظات'],
                rows: [
                    ['[المعيار الأول]', '0/10', ''],
                    ['[المعيار الثاني]', '0/10', ''],
                    ['[المعيار الثالث]', '0/10', '']
                ]
            },
            {
                type: 'heading',
                text: 'التوصيات العامة'
            },
            {
                type: 'list',
                ordered: false,
                items: [
                    '[التوصية الأولى]',
                    '[التوصية الثانية]'
                ]
            }
        ]
    }
];

// Get Template by ID
function getTemplate(id) {
    return TEMPLATES.find(t => t.id === id);
}

// Get All Templates
function getAllTemplates() {
    return TEMPLATES;
}
