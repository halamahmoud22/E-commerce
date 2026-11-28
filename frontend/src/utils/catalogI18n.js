import i18n from '../i18n';

const CATEGORY_AR = {
    electronic: 'الإلكترونيات',
    'electronic devices': 'الأجهزة الإلكترونية',
    'garden tools': 'أدوات الحدائق',
    clothing: 'الملابس',
    'footwear & shoes': 'الأحذية',
    'food & beverages': 'الأغذية والمشروبات',
    'home & living': 'المنزل والمعيشة',
    'sports & fitness': 'الرياضة واللياقة',
    test: 'تجريبي',
};

const PRODUCT_AR = {
    'apple watch series 4': {
        name: 'ساعة أبل سيريس 4',
        description: 'ساعة ذكية بشاشة ريتينا عالية الدقة، مستشعر نبضات القلب، تخطيط القلب ECG، ومقاومة للماء حتى 50 متراً.',
    },
    'in-ear stereo earphones': {
        name: 'سماعات أذن ستيريو سلكية',
        description: 'سماعات أذن ستيريو عالية الوضوح مع عزل للضوضاء، ميكروفون مدمج للتحكم، وكابل متين غير قابل للتشابك.',
    },
    'quadcopter camera drone': {
        name: 'طائرة درون بكاميرا 4K',
        description: 'طائرة درون رباعية المراوح قابلة للطي مزودة بكاميرا 4K HD، ثبات الارتفاع، عودة تلقائية عبر GPS، ومدة طيران 30 دقيقة.',
    },
    'lungarotti di montefalco red wine': {
        name: 'مشروب عنب أحمر إيطالي فاخر (لونجاروتي)',
        description: 'مشروب إيطالي معتّق بنكهات التوت الأسود والبنفسج مع لمسة توابل خفيفة، معتّق في براميل البلوط.',
    },
    'korbel premium brandy': {
        name: 'مشروب كوربل الفاخر',
        description: 'مشروب كاليفورنيا المقطر يدوياً من أجود أنواع العنب والمعتّق في براميل البلوط لنعومة استثنائية.',
    },
    'the white knight viognier wine': {
        name: 'مشروب الفارس الأبيض (فيونييه)',
        description: 'مشروب أبيض منعش وأنيق بنفحات الخوخ الأبيض وزهر العسل والفواكه الاستوائية مع حموضة متوازنة.',
    },
    "women's winter parka coat": {
        name: 'معطف باركا شتوي نسائي',
        description: 'معطف شتوي ثقيل بغطاء رأس مزين بفرو صناعي فاخر، بطانة صوفية دافئة، وطبقة خارجية مقاومة للطقس.',
    },
    "men's quilted down puffer jacket": {
        name: 'جاكيت شتوي مبطن للرجال',
        description: 'جاكيت خفيف الوزن ودافئ جداً من الريش الطبيعي، قماش مقاوم للرياح، جيوب بسحّاب آمن وياقة مرتفعة.',
    },
    "men's sleeveless athletic hoodie": {
        name: 'هودي رياضي رجالي بدون أكمام',
        description: 'هودي رياضي للأداء العالي مصنوع من قماش مطاطي طارد للرطوبة لحرية حركة مثالية أثناء التمارين.',
    },
    'nike p-6000 running sneakers': {
        name: 'حذاء جري نايك P-6000',
        description: 'حذاء جري كلاسيكي بلمسة عصرية، سطح شبكي مسامي للتهوية مع توسيد فوم مريح.',
    },
    'nike adapt auto max futuristic sneakers': {
        name: 'حذاء نايك أدابت أوتو ماكس الذكي',
        description: 'حذاء رياضي متطور برباط ذاتي آلي حسب مقاس القدم، وحدة Max Air، وإضاءة LED جانبية.',
    },
    'nike joyride run flyknit shoes': {
        name: 'حذاء نايك جوي رايد فلاي نت',
        description: 'حذاء جري مبتكر بحبيبات فوم دقيقة أسفل القدم تتشكل مع خطواتك لتوفير راحة فائقة.',
    },
    'nike adapt bb high-top basketball shoes': {
        name: 'حذاء كرة سلة نايك أدابت BB عالي الرقبة',
        description: 'حذاء كرة سلة ذكي برباط آلي محكم يمنح ثباتاً عالياً واستجابة سريعة على أرض الملعب.',
    },
    'fjällräven kånken classic backpack': {
        name: 'حقيبة ظهر فيالرافن كونكن الكلاسيكية',
        description: 'حقيبة ظهر إسكندنافية أيقونية مصنوعة من قماش Vinylon F المقاوم للماء مع أحزمة قابلة للتحويل.',
    },
    'bose noise cancelling headphones 700': {
        name: 'سماعات رأس بوز 700 عازلة للضوضاء',
        description: 'سماعات بلوتوث لاسلكية فوق الأذن بـ 11 مستوى لعزل الضوضاء النشط وجودة مكالمات فائقة الوضوح.',
    },
    'amazon echo dot smart speaker': {
        name: 'مكبر صوت ذكي أمازون إيكو دوت',
        description: 'مكبر صوت ذكي مدمج بالمساعد الصوتي Alexa، صوت نقي وباس متوازن مع تحكم بالمنزل الذكي.',
    },
    'modern ceramic duo vases': {
        name: 'طقم مزهريات سيراميك عصري (قطعتين)',
        description: 'مزهريات ديكور من السيراميك المصنوع يدوياً بلونين متناسقين، مثالية لتنسيق الزهور والديكور الحديث.',
    },
    'eames style molded dining chair': {
        name: 'كرسي طعام بتصميم إيمز العصري',
        description: 'كرسي أنيق مستوحى من منتصف القرن بمقعد مريح من البولي بروبيلين وأرجل خشبية هندسية.',
    },
    'retro yellow enamel tea kettle': {
        name: 'إبريق شاي كلاسيكي أصفر مطلي بالمينا',
        description: 'غلاية شاي للموقد من الفولاذ المطلي بالمينا بصافرة تنبيه، مقبض عازل للحرارة وتصميم سريع الغليان.',
    },
    'non-slip yoga mat & foam blocks': {
        name: 'سجادة يوغا مانعة للانزلاق مع مكعبات دعم',
        description: 'سجادة تمارين مبطنة بسمك 6 ملم مانعة للانزلاق مع مكعبي دعم من فوم EVA عالي الكثافة وحزام حمل.',
    },
    'apple airpods with charging case': {
        name: 'سماعات أبل إيربودز مع علبة الشحن',
        description: 'سماعات بلوتوث لاسلكية بشريحة Apple H1، تفعيل صوتي لـ Siri، وعلبة شحن محمولة مدمجة.',
    },
    'interactive smart robot toy': {
        name: 'لعبة روبوت ذكي تفاعلي للأطفال',
        description: 'روبوت مرافق بالتحكم عن بعد مع شاشة LED تعبيرية، حركات رقص، استشعار العوائق وعجلات للحركة.',
    },
    shovel: {
        name: 'مجرفة يدوية',
        description: 'مجرفة قوية وعملية لأعمال الحديقة والزراعة.',
    },
    headphones: {
        name: 'سماعات رأس لاسلكية',
        description: 'سماعات رأس لاسلكية مريحة بجودة صوت نقية.',
    },
    phone: {
        name: 'هاتف ذكي',
        description: 'هاتف ذكي حديث بتصميم أنيق وأداء سلس.',
    },
};

export function localizeCategory(name, lang = i18n.language) {
    if (!name) return '';
    if (!(lang || '').startsWith('ar')) return name;
    const key = String(name).trim().toLowerCase();
    return CATEGORY_AR[key] || name;
}

export function localizeProduct(product, lang = i18n.language) {
    if (!product) return { name: '', description: '' };
    const isAr = (lang || '').startsWith('ar');
    if (!isAr) {
        return {
            name: product.name || product.title || '',
            description: product.description || '',
        };
    }

    const rawName = product.name || product.title || '';
    const entry = PRODUCT_AR[rawName.trim().toLowerCase()];

    return {
        name: entry?.name || rawName,
        description: entry?.description || product.description || '',
    };
}
