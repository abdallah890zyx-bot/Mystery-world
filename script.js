/* =========================================================
   Mystery World – عالم الألغاز
   ========================================================= */
(() => {
  'use strict';

  /* ---------- أدوات صغيرة ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  /* ---------- الإعدادات ---------- */
  const ROUND = 10;            // عدد الألغاز في الجولة
  const XP_PER_LEVEL = 400;    // نقاط الخبرة لكل مستوى
  const TITLES = ['مبتدئ', 'مستكشف', 'محقق', 'خبير ألغاز', 'عبقري', 'أسطورة'];

  const CATEGORIES = {
    things:  { name: 'أشياء',     icon: '🧩', color: '#ff7a59', desc: 'أدوات ومقتنيات من حياتنا' },
    places:  { name: 'أماكن',     icon: '🏛️', color: '#22d3ee', desc: 'معالم ومواقع مشهورة' },
    animals: { name: 'حيوانات',   icon: '🦁', color: '#34d399', desc: 'من البر والبحر والجو' },
    people:  { name: 'شخصيات',    icon: '🕵️', color: '#a78bfa', desc: 'علماء وأدباء وأبطال' },
    geo:     { name: 'دول ومدن',  icon: '🌍', color: '#ffc83d', desc: 'اكتشف العالم' },
    mix:     { name: 'مزيج شامل', icon: '🎲', color: '#ff4d8d', desc: 'ألغاز من كل الأقسام' }
  };

  const DIFFS = {
    easy:   { name: 'سهل',   icon: '🌱', color: '#34d399', attempts: 5, time: 60, mult: 1,   target: 1 },
    medium: { name: 'متوسط', icon: '🔥', color: '#ffc83d', attempts: 4, time: 45, mult: 1.5, target: 2 },
    hard:   { name: 'صعب',   icon: '💀', color: '#fb7185', attempts: 3, time: 30, mult: 2,   target: 3 }
  };

  const WIN_MSGS = ['أحسنت! إجابة صحيحة 🎉', 'عبقري! 🧠', 'ممتاز، كملت صح! ✨', 'رائع جدًا! 🌟', 'يا سلام عليك! 👏'];
  const WRONG_MSGS = ['ليست هذه الإجابة، حاول مرة أخرى 💪', 'ركّز في التلميحات 🔍', 'لا بأس، المحاولة تقرّبك من الحل ✨', 'لا تستسلم، أنت قادر! 🚀', 'فكّر قليلًا وجرّب من جديد 🤔'];

  /* ---------- قاعدة الألغاز (110 لغزًا) ----------
     P(القسم، الإجابة، [إجابات بديلة]، الأيقونة، الصعوبة 1-3، [3 تلميحات من الأعم إلى الأخص]) */
  const P = (cat, ans, alts, icon, lvl, hints) => ({ cat, ans, alts, icon, lvl, hints });

  const PUZZLES = [
    /* ===== أشياء ===== */
    P('things', 'ساعة', ['ساعة يد', 'الساعة', 'ساعه'], '⌚', 1, ['لها وجه لكن بلا عيون', 'عقاربها لا تتوقف عن الدوران', 'تخبرك بالوقت']),
    P('things', 'مظلة', ['شمسية', 'مطرية', 'المظلة'], '☂️', 1, ['أحتاجها في الأيام الممطرة', 'تُفتح وتُغلق', 'تحميك من المطر والشمس']),
    P('things', 'مفتاح', ['المفتاح', 'مفتاح الباب'], '🔑', 1, ['صغير لكنه يفتح أبوابًا كبيرة', 'أسنانه لا تعض', 'يُدار داخل القفل']),
    P('things', 'كتاب', ['الكتاب', 'كتب'], '📖', 1, ['له غلاف وصفحات', 'يحتوي على قصص ومعلومات', 'تقرؤه ولا يتحدث']),
    P('things', 'نظارة', ['نظارات', 'النظارة', 'نظارة طبية'], '👓', 1, ['تجلس على أنفك', 'تساعد من يعاني ضعف النظر', 'عدساتها من زجاج']),
    P('things', 'مرآة', ['مراية', 'المرآة', 'المراية'], '🪞', 1, ['تُريك نفسك دون أن تتكلم', 'سطحها لامع', 'تعكس الصور']),
    P('things', 'قلم', ['قلم رصاص', 'قلم حبر', 'القلم'], '✏️', 1, ['يكتب لكنه لا يتكلم', 'له رأس وقد ينفد حبره', 'مع الدفتر صديقان']),
    P('things', 'هاتف', ['موبايل', 'تليفون', 'جوال', 'تلفون', 'الهاتف', 'هاتف محمول', 'الموبايل'], '📱', 1, ['يرن ويهتز', 'شاشته تعمل باللمس', 'نتصل به ونتصفح الإنترنت']),
    P('things', 'بوصلة', ['البوصلة'], '🧭', 2, ['إبرتها لا تعرف الضياع', 'تعمل بالمغناطيسية', 'تشير دائمًا إلى الشمال']),
    P('things', 'مجهر', ['ميكروسكوب', 'المجهر', 'الميكروسكوب'], '🔬', 2, ['العلماء يحبونه', 'يجعل الصغير كبيرًا', 'نرى به الخلايا والبكتيريا']),
    P('things', 'سلم', ['السلم', 'درج', 'سلم متحرك'], '🪜', 1, ['درجاته كثيرة لكنه لا يسافر', 'نصعد به إلى الأعلى', 'يُسند إلى الجدار']),
    P('things', 'شمعة', ['الشمعة', 'شمعه'], '🕯️', 1, ['تبكي وهي تنير', 'كلما أضاءت قصرت', 'تذوب بالنار']),
    P('things', 'مقص', ['المقص', 'مقص ورق'], '✂️', 1, ['له شفرتان', 'يقص الورق والقماش', 'يعمل بإصبعين']),
    P('things', 'منبه', ['ساعة منبهة', 'المنبه', 'ساعة منبه'], '⏰', 1, ['يزعج نومك في الصباح', 'يرن في وقت محدد', 'يوقظك للمدرسة أو العمل']),
    P('things', 'كاميرا', ['آلة تصوير', 'الكاميرا', 'كاميرة'], '📷', 2, ['تسرق اللحظة وتحفظها', 'لها عدسة وفلاش', 'تلتقط الصور']),
    P('things', 'مصباح', ['لمبة', 'لمبه', 'مصباح كهربائي', 'المصباح'], '💡', 1, ['فكرة عبقرية ترمز إليه', 'ينير الغرفة', 'اخترعه إديسون']),
    P('things', 'بالون', ['البالون', 'بلونة', 'بالونة'], '🎈', 1, ['أحب الأعياد والحفلات', 'يطير إذا ملأته بالهيليوم', 'ينفجر بدبوس']),
    P('things', 'مطرقة', ['شاكوش', 'المطرقة', 'الشاكوش'], '🔨', 2, ['النجار صديقها', 'رأس حديدي ومقبض', 'تدق المسامير']),
    P('things', 'حقيبة', ['شنطة', 'شنطه', 'حقيبة ظهر', 'الحقيبة', 'الشنطة'], '🎒', 1, ['تحمل أسرارك وكتبك', 'تُحمل على الظهر', 'التلميذ يأخذها إلى المدرسة']),
    P('things', 'غواصة', ['الغواصة', 'غواصه'], '🛥️', 3, ['تعيش في الأعماق لكنها ليست سمكة', 'مصنوعة من الفولاذ', 'تسير تحت الماء']),
    P('things', 'تلسكوب', ['منظار فلكي', 'التلسكوب', 'تلسكوب فلكي'], '🔭', 2, ['عين تنظر إلى السماء', 'يقرّب النجوم', 'يستخدمه الفلكيون']),
    P('things', 'ميزان', ['الميزان', 'ميزان العدالة'], '⚖️', 2, ['رمز العدالة', 'كفتان متقابلتان', 'نزن به الأشياء']),

    /* ===== أماكن ===== */
    P('places', 'الأهرامات', ['الهرم', 'هرم خوفو', 'أهرامات الجيزة', 'اهرامات'], '🔺', 1, ['من عجائب الدنيا السبع القديمة', 'بناها المصريون القدماء', 'تقع في الجيزة']),
    P('places', 'برج إيفل', ['برج ايفل', 'برج إيفيل', 'ايفل'], '🗼', 1, ['رمز مدينة النور', 'مصنوع من الحديد', 'يقع في باريس']),
    P('places', 'سور الصين العظيم', ['سور الصين', 'سور الصين العظيم'], '🧱', 1, ['أطول سور في العالم', 'قيل إنه يُرى من الفضاء', 'بُني لحماية الحدود الشمالية']),
    P('places', 'الكعبة المشرفة', ['الكعبة', 'الكعبه'], '🕋', 1, ['قبلة المسلمين', 'يطوف حولها الملايين', 'في مكة المكرمة']),
    P('places', 'تمثال الحرية', ['تمثال الحريه'], '🗽', 1, ['هدية من فرنسا', 'تحمل شعلة في يدها', 'في مدينة نيويورك']),
    P('places', 'أبو الهول', ['ابو الهول'], '🦁', 1, ['نصفه إنسان ونصفه أسد', 'حارس صامت عمره آلاف السنين', 'بجانب الأهرامات']),
    P('places', 'المسجد الأقصى', ['الأقصى', 'الاقصى', 'المسجد الاقصى'], '🕌', 1, ['أولى القبلتين', 'ثالث الحرمين الشريفين', 'في القدس']),
    P('places', 'برج خليفة', ['برج دبي', 'خليفة'], '🏙️', 1, ['أطول مبنى في العالم', 'ارتفاعه أكثر من 800 متر', 'في دبي']),
    P('places', 'البتراء', ['مدينة البتراء', 'بتراء'], '🏜️', 2, ['مدينة منحوتة في الصخر الوردي', 'إحدى عجائب الدنيا السبع الجديدة', 'في الأردن']),
    P('places', 'الكولوسيوم', ['الكوليسيوم', 'كولوسيوم', 'مدرج الكولوسيوم'], '🏟️', 2, ['مدرج ضخم لمصارعي الجلادياتور', 'عمره نحو ألفي عام', 'في روما']),
    P('places', 'تاج محل', ['تاج المحل'], '🏛️', 2, ['قصر من الرخام الأبيض', 'بُني حبًّا لزوجة الإمبراطور', 'في مدينة أجرا بالهند']),
    P('places', 'جبل إفرست', ['افرست', 'إفرست', 'قمة إفرست', 'جبل ايفرست', 'ايفرست'], '⛰️', 2, ['سقف العالم', 'أعلى قمة في العالم', 'بين نيبال والتبت']),
    P('places', 'الصحراء الكبرى', ['صحراء الكبرى', 'الصحراء الكبري'], '🐪', 2, ['أكبر صحراء حارة في العالم', 'كثبانها لا تنتهي', 'تغطي شمال أفريقيا']),
    P('places', 'نهر النيل', ['النيل', 'نيل'], '🌊', 1, ['من أطول أنهار العالم', 'شريان الحياة لمصر', 'يصب في البحر المتوسط']),
    P('places', 'متحف اللوفر', ['اللوفر', 'لوفر'], '🖼️', 2, ['هرم زجاجي عند مدخله', 'فيه لوحة الموناليزا', 'في باريس']),
    P('places', 'غابات الأمازون', ['الأمازون', 'الامازون', 'غابة الأمازون', 'غابات الامازون'], '🌳', 2, ['رئة الأرض', 'أكبر غابة مطيرة', 'في أمريكا الجنوبية']),
    P('places', 'قناة السويس', ['السويس', 'قناة السويس'], '🚢', 2, ['تربط بين بحرين', 'ممر مائي مهم للتجارة العالمية', 'تقع في مصر']),
    P('places', 'المدرسة', ['مدرسة'], '🏫', 1, ['مكان نتعلم فيه', 'فيه فصول ومعلمون', 'نذهب إليه بحقيبة وكتب']),
    P('places', 'المستشفى', ['مستشفى'], '🏥', 1, ['مكان فيه أطباء وممرضون', 'فيه غرف عمليات وأسرّة', 'نذهب إليه عند المرض']),
    P('places', 'المطار', ['مطار'], '✈️', 1, ['تهبط فيه الطائرات وتقلع', 'فيه بوابات وحقائب', 'تسافر منه إلى بلاد أخرى']),
    P('places', 'المكتبة', ['مكتبة', 'مكتبه'], '📚', 1, ['مكان الهدوء', 'رفوفه مليئة بالكتب', 'نستعير منه ما نقرأ']),
    P('places', 'شلالات نياغرا', ['نياغرا', 'نياجرا', 'شلالات نياجرا', 'نياغارا', 'شلالات نياغارا'], '💦', 3, ['مياه تهوي من علو شاهق', 'على حدود كندا وأمريكا', 'اسمها يبدأ بحرف النون']),

    /* ===== حيوانات ===== */
    P('animals', 'أسد', ['الأسد', 'اسد', 'الاسد'], '🦁', 1, ['ملك الغابة', 'له عرف مهيب', 'يزأر بصوت عالٍ']),
    P('animals', 'فيل', ['الفيل'], '🐘', 1, ['أكبر حيوان بري', 'له خرطوم طويل', 'أذناه كبيرتان وله عاجان']),
    P('animals', 'زرافة', ['الزرافة'], '🦒', 1, ['رقبتها طويلة جدًا', 'تأكل أوراق الأشجار العالية', 'جلدها مرقط']),
    P('animals', 'جمل', ['الجمل'], '🐪', 1, ['سفينة الصحراء', 'يتحمل العطش أيامًا', 'سنامه مخزن للدهون']),
    P('animals', 'دلفين', ['الدلفين', 'دولفين'], '🐬', 1, ['ذكي ويحب اللعب', 'يعيش في البحر وهو من الثدييات', 'يصدر أصواتًا ويقفز فوق الماء']),
    P('animals', 'بطريق', ['البطريق', 'بطريق'], '🐧', 1, ['طائر لا يطير', 'يعيش في القطب الجنوبي', 'يمشي مترنحًا ببدلة سوداء وبيضاء']),
    P('animals', 'نسر', ['النسر'], '🦅', 2, ['ملك الطيور', 'بصره حاد جدًا', 'يحلق عاليًا ويصطاد بمخالبه']),
    P('animals', 'تمساح', ['التمساح'], '🐊', 2, ['يعيش في الأنهار', 'فكّه قوي وأسنانه كثيرة', 'اشتهر بدموعه الكاذبة']),
    P('animals', 'حصان', ['الحصان', 'جواد'], '🐎', 1, ['صديق الفارس', 'يركض بسرعة', 'يصهل']),
    P('animals', 'قرد', ['القرد', 'قرود'], '🐒', 1, ['يتسلق الأشجار', 'يحب الموز', 'قريب الشبه من الإنسان']),
    P('animals', 'فراشة', ['الفراشة', 'فراشه'], '🦋', 1, ['جميلة الألوان', 'كانت يرقة ثم تحولت', 'ذات جناحين رقيقين']),
    P('animals', 'نحلة', ['النحلة', 'نحله'], '🐝', 1, ['تعمل بلا كلل', 'تنتج شيئًا حلوًا', 'تعيش في خلية']),
    P('animals', 'حوت', ['الحوت', 'حوت أزرق', 'الحوت الأزرق'], '🐋', 2, ['أكبر مخلوق على الأرض', 'من الثدييات ويعيش في المحيط', 'ينفث الماء من أعلى رأسه']),
    P('animals', 'كنغر', ['الكنغر', 'كنجر', 'الكنجر'], '🦘', 2, ['يقفز بدل أن يمشي', 'له جيب لصغيره', 'موطنه أستراليا']),
    P('animals', 'باندا', ['الباندا', 'دب الباندا'], '🐼', 2, ['أبيض وأسود', 'يعشق الخيزران', 'رمز الصين']),
    P('animals', 'ثعلب', ['الثعلب'], '🦊', 2, ['رمز المكر والدهاء', 'ذيله كثيف وأذناه مدببتان', 'يعيش في الغابات والصحاري']),
    P('animals', 'أخطبوط', ['الأخطبوط', 'اخطبوط', 'الاخطبوط'], '🐙', 3, ['ذكي جدًا ويتخفى', 'له ثمانية أذرع', 'يطلق الحبر للهرب']),
    P('animals', 'قنفذ', ['القنفذ'], '🦔', 2, ['جسمه مغطى بالأشواك', 'يتكور عند الخطر', 'يخرج ليلًا']),
    P('animals', 'حمار وحشي', ['الحمار الوحشي', 'زيبرا', 'حمار الوحش'], '🦓', 2, ['مخطط بالأبيض والأسود', 'يعيش في السافانا', 'شكله يشبه الحصان']),
    P('animals', 'خفاش', ['الخفاش', 'وطواط'], '🦇', 3, ['الثديي الوحيد الذي يطير', 'ينام مقلوبًا', 'يعتمد على صدى الصوت ليلًا']),
    P('animals', 'سلحفاة', ['السلحفاة', 'سلحفاه', 'السلحفاه'], '🐢', 1, ['بطيئة لكنها تعيش طويلًا', 'تحمل بيتها على ظهرها', 'تدخل رأسها في درعها']),
    P('animals', 'دب قطبي', ['الدب القطبي', 'دب'], '🐻‍❄️', 2, ['أبيض كالثلج', 'يعيش في القطب الشمالي', 'يصطاد الفقمات']),

    /* ===== شخصيات ===== */
    P('people', 'ابن فرناس', ['عباس بن فرناس', 'عباس ابن فرناس', 'بن فرناس'], '🪂', 3, ['حاول الطيران قبل ألف عام', 'عالم أندلسي', 'ارتدى ريشًا وقفز من مرتفع']),
    P('people', 'ألبرت أينشتاين', ['اينشتاين', 'أينشتاين', 'انشتاين', 'البرت اينشتاين', 'أينشتين', 'اينشتين'], '🧠', 1, ['عالم عبقري', 'صاحب النظرية النسبية', 'شعره أشعث ولسانه مشهور']),
    P('people', 'توت عنخ آمون', ['توت عنخ امون', 'توت', 'توتانخ امون', 'توت عنخ أمون'], '👑', 2, ['فرعون شاب', 'اكتُشف قبره كاملًا عام 1922', 'قناعه الذهبي مشهور']),
    P('people', 'كليوباترا', ['كيلوباترا', 'الملكة كليوباترا'], '👸', 2, ['آخر ملكات الأسرة البطلمية', 'ملكة مصرية اشتهرت بذكائها', 'ارتبط اسمها بيوليوس قيصر وأنطونيوس']),
    P('people', 'نيوتن', ['إسحاق نيوتن', 'اسحاق نيوتن', 'اسحق نيوتن'], '🍎', 1, ['عالم إنجليزي', 'سقطت تفاحة فاهتدى لقانون', 'اكتشف الجاذبية']),
    P('people', 'ليوناردو دا فينشي', ['دافنشي', 'دا فنشي', 'دافينشي', 'ليوناردو دافنشي', 'ليوناردو'], '🎨', 2, ['رسام وعالم ومخترع', 'عاش في عصر النهضة', 'صاحب لوحة الموناليزا']),
    P('people', 'توماس إديسون', ['اديسون', 'إديسون', 'توماس اديسون', 'ادیسون'], '💡', 2, ['مخترع أمريكي', 'جرّب آلاف المحاولات قبل النجاح', 'اخترع المصباح الكهربائي']),
    P('people', 'محمد صلاح', ['صلاح', 'مو صلاح', 'الملك المصري'], '⚽', 1, ['لاعب كرة قدم مصري', 'لقبه الملك المصري', 'من نجوم نادي ليفربول']),
    P('people', 'نيل أرمسترونغ', ['نيل ارمسترونج', 'ارمسترونج', 'أرمسترونغ', 'نيل ارمسترونغ', 'ارمسترونغ'], '🚀', 2, ['أول إنسان يخطو على القمر', 'رائد فضاء أمريكي', 'ضمن مهمة أبولو 11']),
    P('people', 'ابن سينا', ['بن سينا', 'الشيخ الرئيس'], '🩺', 2, ['طبيب وفيلسوف مسلم', 'لقبه الشيخ الرئيس', 'صاحب كتاب القانون في الطب']),
    P('people', 'الخوارزمي', ['خوارزمي', 'الخوارزمى'], '🔢', 2, ['عالم رياضيات مسلم', 'منه أخذت كلمة خوارزمية', 'يُنسب إليه علم الجبر']),
    P('people', 'ابن الهيثم', ['الحسن بن الهيثم', 'ابن هيثم', 'بن الهيثم'], '👁️', 3, ['أبو علم البصريات', 'عالم عربي من البصرة', 'صاحب كتاب المناظر']),
    P('people', 'عمر المختار', ['شيخ المجاهدين', 'اسد الصحراء', 'أسد الصحراء'], '🏜️', 2, ['لقبه أسد الصحراء', 'قاد المقاومة في ليبيا', 'أُعدم عام 1931']),
    P('people', 'صلاح الدين الأيوبي', ['صلاح الدين', 'صلاح الدين الايوبي', 'الناصر صلاح الدين'], '⚔️', 1, ['قائد مسلم شهير', 'انتصر في معركة حطين', 'حرّر بيت المقدس']),
    P('people', 'السندباد', ['سندباد', 'السندباد البحري', 'سندباد البحري'], '🧳', 1, ['بحار خيالي في الحكايات', 'خاض سبع رحلات', 'من حكايات ألف ليلة وليلة']),
    P('people', 'علاء الدين', ['علاء الدين والمصباح السحري', 'علاء'], '🪔', 1, ['شاب فقير في الحكايات', 'وجد مصباحًا قديمًا', 'فركه فخرج منه جني']),
    P('people', 'علي بابا', ['على بابا', 'علي بابا والاربعين حرامي'], '🗝️', 2, ['حطاب في إحدى الحكايات', 'كلمة سر فتحت كهفًا مليئًا بالكنوز', 'عبارة السر هي افتح يا سمسم']),
    P('people', 'ماري كوري', ['مدام كوري', 'ماري كيوري', 'مدام كيوري', 'كوري'], '⚛️', 3, ['أول من نال جائزة نوبل مرتين', 'عالمة بولندية فرنسية', 'اكتشفت الراديوم والبولونيوم']),
    P('people', 'أحمد زويل', ['زويل', 'احمد زويل', 'د احمد زويل'], '🧪', 2, ['عالم مصري', 'حاز جائزة نوبل في الكيمياء', 'أبو الفيمتو ثانية']),
    P('people', 'نجيب محفوظ', ['محفوظ', 'نجيب'], '📚', 2, ['أديب مصري', 'نال جائزة نوبل في الأدب', 'كتب الثلاثية وأولاد حارتنا']),
    P('people', 'طه حسين', ['عميد الأدب العربي', 'عميد الادب العربي'], '🎓', 3, ['لقبه عميد الأدب العربي', 'فقد بصره صغيرًا', 'صاحب كتاب الأيام']),
    P('people', 'ستيف جوبز', ['ستيف جوبس', 'جوبز', 'جوبس', 'ستيف'], '🍏', 2, ['مؤسس شركة التفاحة المقضومة', 'قدّم هاتف الآيفون', 'كان يرتدي قميصًا أسود ثابتًا']),

    /* ===== دول ومدن ===== */
    P('geo', 'مصر', ['جمهورية مصر العربية', 'مصر'], '🇪🇬', 1, ['بلد الأهرامات', 'نهرها الخالد النيل', 'عاصمتها القاهرة']),
    P('geo', 'السعودية', ['المملكة العربية السعودية', 'السعوديه'], '🇸🇦', 1, ['فيها الحرمان الشريفان', 'عاصمتها الرياض', 'أكبر دول شبه الجزيرة العربية']),
    P('geo', 'اليابان', ['يابان'], '🇯🇵', 1, ['بلد الشمس المشرقة', 'تشتهر بالسوشي وأشجار الكرز', 'عاصمتها طوكيو']),
    P('geo', 'البرازيل', ['برازيل'], '🇧🇷', 1, ['بلد السامبا وكرة القدم', 'أكبر دولة في أمريكا الجنوبية', 'عاصمتها برازيليا']),
    P('geo', 'إيطاليا', ['ايطاليا', 'إيطاليا'], '🇮🇹', 1, ['على شكل حذاء', 'موطن البيتزا والمعكرونة', 'عاصمتها روما']),
    P('geo', 'فرنسا', ['فرنسا'], '🇫🇷', 1, ['بلد الأناقة والعطور', 'فيها متحف اللوفر', 'عاصمتها باريس']),
    P('geo', 'تركيا', ['تركيا'], '🇹🇷', 1, ['تقع بين قارتين', 'مدينتها الأشهر إسطنبول', 'عاصمتها أنقرة']),
    P('geo', 'المغرب', ['المملكة المغربية', 'مغرب'], '🇲🇦', 2, ['أقصى غرب العالم العربي', 'مدينتها الحمراء مراكش', 'عاصمتها الرباط']),
    P('geo', 'الإمارات', ['الامارات', 'الإمارات العربية المتحدة', 'الامارات العربية المتحدة'], '🇦🇪', 2, ['سبع إمارات اتحدت', 'فيها برج خليفة', 'عاصمتها أبوظبي']),
    P('geo', 'كندا', ['كندا'], '🇨🇦', 2, ['ورقة القيقب على علمها', 'ثاني أكبر دولة مساحة', 'عاصمتها أوتاوا']),
    P('geo', 'أستراليا', ['استراليا', 'أستراليا'], '🇦🇺', 2, ['دولة وقارة معًا', 'موطن الكنغر', 'أشهر معالمها دار أوبرا سيدني']),
    P('geo', 'الهند', ['هند'], '🇮🇳', 2, ['ثاني أكبر دولة سكانًا', 'فيها تاج محل', 'عاصمتها نيودلهي']),
    P('geo', 'روسيا', ['روسيا', 'الاتحاد الروسي'], '🇷🇺', 2, ['أكبر دولة في العالم مساحة', 'شتاؤها قارس', 'عاصمتها موسكو']),
    P('geo', 'القاهرة', ['مدينة القاهرة', 'قاهرة'], '🌆', 1, ['مدينة الألف مئذنة', 'عاصمة بلد عربي كبير', 'يخترقها نهر النيل']),
    P('geo', 'لندن', ['لندن'], '🎡', 1, ['فيها ساعة بيج بن', 'يمر بها نهر التايمز', 'عاصمة بريطانيا']),
    P('geo', 'نيويورك', ['نيو يورك', 'مدينة نيويورك'], '🗽', 2, ['المدينة التي لا تنام', 'فيها تمثال الحرية', 'أكبر مدن أمريكا سكانًا']),
    P('geo', 'إسطنبول', ['اسطنبول', 'استانبول', 'إستانبول'], '🕌', 2, ['مدينة تقع بين قارتين', 'كانت تسمى القسطنطينية', 'فيها آيا صوفيا']),
    P('geo', 'دبي', ['دبي', 'امارة دبي'], '🏝️', 1, ['مدينة الأبراج والتسوق', 'فيها أطول برج في العالم', 'إحدى إمارات دولة الإمارات']),
    P('geo', 'مكة المكرمة', ['مكة', 'مكه', 'مكه المكرمه'], '🌙', 1, ['أقدس مدينة عند المسلمين', 'فيها الكعبة', 'مسقط رأس النبي محمد ﷺ']),
    P('geo', 'طوكيو', ['طوكيو'], '🗾', 2, ['مدينة القطارات السريعة', 'أكبر مدن اليابان', 'عاصمة بلد الساموراي']),
    P('geo', 'الإسكندرية', ['الاسكندرية', 'اسكندرية', 'إسكندرية'], '🌅', 2, ['عروس البحر المتوسط', 'كان فيها فنار عجيب', 'أسسها الإسكندر المقدوني']),
    P('geo', 'سويسرا', ['سويسرا'], '🇨🇭', 3, ['بلد الجبال والساعات والشوكولاتة', 'محايدة منذ زمن طويل', 'من مدنها جنيف وبرن وزيورخ'])
  ];

  /* ---------- مقارنة الإجابات العربية ---------- */
  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')   // التشكيل والتطويل
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[^\u0621-\u064Aa-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function strip(s) {
    // إزالة "ال" التعريف من كل كلمة ثم دمج الكلمات لتجاهل المسافات
    return s.split(' ').map(w => (w.length > 3 && w.startsWith('ال')) ? w.slice(2) : w).join('');
  }
  function lev(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }
  function judge(input, p) {
    const u = strip(norm(input));
    if (!u) return 'no';
    let best = 99;
    for (const c of [p.ans, ...p.alts]) {
      const t = strip(norm(c));
      if (!t) continue;
      if (u === t) return 'ok';
      const d = lev(u, t);
      const tol = t.length >= 10 ? 2 : (t.length >= 6 ? 1 : 0);
      if (d <= tol) return 'ok';
      best = Math.min(best, t.length >= 5 ? d : (d <= 1 && t.length === 4 ? d : 99));
    }
    return best <= 2 ? 'close' : 'no';
  }

  /* ---------- الصوت ---------- */
  let ac = null;
  function audioCtx() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(freq, dur = .15, type = 'sine', delay = 0, vol = .15) {
    if (!state.sound) return;
    const c = audioCtx();
    if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .02);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + .05);
  }
  const sfx = {
    click() { tone(620, .07, 'triangle', 0, .1); },
    hint() { tone(880, .1, 'triangle'); tone(1175, .12, 'triangle', .08); },
    tick() { tone(900, .05, 'square', 0, .04); },
    correct() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, 'sine', i * .09)); },
    wrong() { tone(220, .22, 'sawtooth', 0, .08); tone(165, .3, 'sawtooth', .12, .08); },
    lose() { [392, 311, 262, 196].forEach((f, i) => tone(f, .24, 'triangle', i * .14, .12)); },
    win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, .22, 'sine', i * .11)); }
  };

  /* ---------- الحالة ---------- */
  const state = {
    cat: null, diff: null,
    timerOn: store.get('mw_timer', false),
    sound: store.get('mw_sound', true),
    best: store.get('mw_best', 0),
    xp: store.get('mw_xp', 0),
    puzzles: [], idx: 0,
    score: 0, streak: 0, bestStreak: 0, correct: 0,
    attemptsLeft: 0, hintsShown: 1, wrongCount: 0,
    locked: false, timeLeft: 0, timerEnd: 0, timer: null,
    results: []
  };

  const levelOf = xp => Math.floor(xp / XP_PER_LEVEL) + 1;
  const titleOf = lv => TITLES[Math.min(lv - 1, TITLES.length - 1)];

  /* ---------- عناصر الصفحة ---------- */
  const el = {};
  [
    'bg', 'brandBtn', 'chipLevel', 'chipBest', 'soundBtn', 'playerTitle', 'playerLevel', 'xpFill', 'xpText', 'totalNote',
    'startBtn', 'catGrid', 'diffGrid', 'timerToggle', 'quitBtn', 'stageLabel', 'catLabel', 'progressFill', 'scoreVal',
    'streakVal', 'heartsVal', 'timerStat', 'timerVal', 'timerFill', 'puzzleCard', 'puzzleCat', 'puzzleDiff', 'potentialVal',
    'orb', 'orbIcon', 'answerReveal', 'hintsList', 'feedback', 'guessForm', 'guessInput', 'guessBtn', 'playActions',
    'hintBtn', 'skipBtn', 'nextActions', 'nextBtn', 'resEmoji', 'resTitle', 'resSub', 'resStars', 'resScore', 'resCorrect',
    'resStreak', 'resBest', 'resRecord', 'resPlayerTitle', 'resLevel', 'resXpFill', 'reviewList', 'replayBtn', 'changeBtn',
    'homeBtn', 'modal', 'modalTitle', 'modalText', 'modalOk', 'modalCancel', 'toast', 'confetti'
  ].forEach(id => { el[id] = document.getElementById(id); });

  /* ---------- التنقل بين الشاشات ---------- */
  function showScreen(id) {
    const cur = $('.screen.active');
    const next = $('#screen-' + id);
    if (!next || cur === next) return;
    const go = () => {
      $$('.screen').forEach(s => s.classList.remove('active', 'leaving'));
      next.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    if (cur) { cur.classList.add('leaving'); setTimeout(go, 220); } else { go(); }
  }
  const currentScreen = () => ($('.screen.active') || {}).id;

  /* ---------- نافذة التأكيد والتنبيهات ---------- */
  let modalAction = null;
  function openModal(title, text, onOk) {
    el.modalTitle.textContent = title;
    el.modalText.textContent = text;
    modalAction = onOk;
    el.modal.hidden = false;
  }
  function closeModal() { el.modal.hidden = true; modalAction = null; }

  let toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2600);
  }

  /* ---------- الخلفية والتأثيرات ---------- */
  function buildBackground() {
    const icons = ['❓', '⭐', '🔮', '✨', '🧩', '🌙', '💡', '🗺️', '🎲', '🔍'];
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('span');
      s.textContent = pick(icons);
      s.style.left = Math.random() * 100 + '%';
      s.style.fontSize = (18 + Math.random() * 34) + 'px';
      s.style.animationDuration = (14 + Math.random() * 18) + 's';
      s.style.animationDelay = (-Math.random() * 25) + 's';
      el.bg.appendChild(s);
    }
  }

  let confettiRaf = 0;
  function confetti(count = 120) {
    const cv = el.confetti;
    const cx = cv.getContext('2d');
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
    const cols = ['#ff4d8d', '#ffc83d', '#22d3ee', '#34d399', '#a78bfa', '#fb923c'];
    const parts = Array.from({ length: count }, () => ({
      x: cv.width / 2 + (Math.random() - .5) * 220,
      y: cv.height * .42,
      vx: (Math.random() - .5) * 15,
      vy: -Math.random() * 15 - 4,
      g: .35 + Math.random() * .2,
      s: 6 + Math.random() * 7,
      r: Math.random() * 6.28,
      vr: (Math.random() - .5) * .4,
      c: pick(cols),
      life: 0
    }));
    cancelAnimationFrame(confettiRaf);
    const step = () => {
      cx.clearRect(0, 0, cv.width, cv.height);
      let alive = 0;
      parts.forEach(p => {
        p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr; p.life++;
        if (p.y < cv.height + 20 && p.life < 220) {
          alive++;
          cx.save();
          cx.translate(p.x, p.y);
          cx.rotate(p.r);
          cx.fillStyle = p.c;
          cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
          cx.restore();
        }
      });
      if (alive) confettiRaf = requestAnimationFrame(step);
      else cx.clearRect(0, 0, cv.width, cv.height);
    };
    step();
  }

  function floatPoints(text) {
    const d = document.createElement('div');
    d.className = 'float-pts';
    d.textContent = text;
    el.puzzleCard.appendChild(d);
    setTimeout(() => d.remove(), 1500);
  }

  function bump(node) {
    node.classList.remove('bump');
    void node.offsetWidth;
    node.classList.add('bump');
  }

  /* ---------- واجهة البداية والمستوى ---------- */
  function updateTop() {
    const lv = levelOf(state.xp);
    el.chipLevel.textContent = lv;
    el.chipBest.textContent = state.best;
    el.soundBtn.textContent = state.sound ? '🔊' : '🔇';
    el.playerTitle.textContent = titleOf(lv);
    el.playerLevel.textContent = lv;
    const into = state.xp % XP_PER_LEVEL;
    el.xpFill.style.width = (into / XP_PER_LEVEL * 100) + '%';
    el.xpText.textContent = `${into} / ${XP_PER_LEVEL} نقطة خبرة`;
  }

  function renderCategories() {
    el.catGrid.innerHTML = '';
    Object.entries(CATEGORIES).forEach(([key, c], i) => {
      const count = key === 'mix' ? PUZZLES.length : PUZZLES.filter(p => p.cat === key).length;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cat-card';
      b.style.setProperty('--c', c.color);
      b.style.animationDelay = (i * 70) + 'ms';
      b.innerHTML = `<span class="cat-ico">${c.icon}</span><strong>${c.name}</strong><small>${c.desc}</small><em>${count} لغز</em>`;
      b.addEventListener('click', () => {
        sfx.click();
        state.cat = key;
        renderDiffs();
        showScreen('level');
      });
      el.catGrid.appendChild(b);
    });
  }

  function renderDiffs() {
    el.diffGrid.innerHTML = '';
    el.timerToggle.checked = state.timerOn;
    Object.entries(DIFFS).forEach(([key, d], i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'diff-card';
      b.style.setProperty('--c', d.color);
      b.style.animationDelay = (i * 90) + 'ms';
      b.innerHTML = `<span class="d-ico">${d.icon}</span><strong>${d.name}</strong>
        <ul>
          <li>❤️ ${d.attempts} محاولات</li>
          <li>💰 نقاط ×${d.mult}</li>
          <li>⏱️ ${d.time} ثانية (اختياري)</li>
        </ul>`;
      b.addEventListener('click', () => {
        sfx.click();
        state.diff = key;
        startGame();
      });
      el.diffGrid.appendChild(b);
    });
  }

  /* ---------- بدء الجولة ---------- */
  function startGame() {
    const d = DIFFS[state.diff];
    const pool = PUZZLES
      .filter(p => state.cat === 'mix' || p.cat === state.cat)
      .map(p => ({ p, k: Math.abs(p.lvl - d.target) + Math.random() * 1.2 }))
      .sort((a, b) => a.k - b.k)
      .slice(0, ROUND)
      .map(x => x.p);
    state.puzzles = shuffle(pool);
    state.idx = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.correct = 0;
    state.results = [];
    el.catLabel.textContent = `${CATEGORIES[state.cat].icon} ${CATEGORIES[state.cat].name}`;
    el.scoreVal.textContent = '0';
    showScreen('game');
    setTimeout(loadPuzzle, 230);
  }

  /* ---------- تحميل لغز ---------- */
  const cur = () => state.puzzles[state.idx];

  function loadPuzzle() {
    const d = DIFFS[state.diff];
    const p = cur();
    state.locked = false;
    state.attemptsLeft = d.attempts;
    state.hintsShown = 1;
    state.wrongCount = 0;

    // إعادة تشغيل حركة البطاقة
    el.puzzleCard.classList.remove('win', 'lose', 'shake', 'flash');
    el.puzzleCard.style.animation = 'none';
    void el.puzzleCard.offsetWidth;
    el.puzzleCard.style.animation = '';

    el.orb.classList.remove('reveal');
    el.orbIcon.textContent = '❓';
    el.answerReveal.textContent = '';
    el.feedback.textContent = '';
    el.feedback.className = 'feedback';
    el.guessInput.value = '';
    el.guessInput.disabled = false;
    el.guessBtn.disabled = false;
    el.guessForm.hidden = false;
    el.playActions.hidden = false;
    el.nextActions.hidden = true;
    el.hintBtn.disabled = false;

    const c = CATEGORIES[p.cat];
    el.puzzleCat.textContent = `${c.icon} ${c.name}`;
    el.puzzleDiff.textContent = `${d.icon} ${d.name}`;
    el.stageLabel.textContent = `اللغز ${state.idx + 1} من ${state.puzzles.length}`;
    el.progressFill.style.width = (state.idx / state.puzzles.length * 100) + '%';

    renderHints(false);
    renderHearts();
    updateStats();
    startTimer();
    setTimeout(() => { try { el.guessInput.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 350);
  }

  function hintText(i) {
    const p = cur();
    if (i < 3) return p.hints[i];
    const words = p.ans.trim().split(/\s+/).length;
    const letters = p.ans.replace(/\s+/g, '').length;
    const first = p.ans.trim().charAt(0);
    return `الإجابة من ${words === 1 ? 'كلمة واحدة' : words + ' كلمات'}، وعدد حروفها ${letters}، وتبدأ بحرف «${first}»`;
  }

  function renderHints(animateLast) {
    el.hintsList.innerHTML = '';
    for (let i = 0; i < state.hintsShown; i++) {
      const li = document.createElement('li');
      if (i === 3) li.classList.add('letters');
      if (animateLast && i === state.hintsShown - 1) li.classList.add('new');
      li.innerHTML = `<span class="n">${i === 3 ? '🔤' : i + 1}</span><span class="t"></span>`;
      li.querySelector('.t').textContent = hintText(i);
      el.hintsList.appendChild(li);
    }
  }

  function renderHearts() {
    const max = DIFFS[state.diff].attempts;
    let h = '';
    for (let i = 0; i < max; i++) {
      const alive = i < state.attemptsLeft;
      h += `<span class="heart ${alive ? '' : 'lost'}">${alive ? '❤️' : '🖤'}</span>`;
    }
    el.heartsVal.innerHTML = h;
  }

  function potential() {
    const base = 100 * DIFFS[state.diff].mult;
    const v = base - (state.hintsShown - 1) * .15 * base - state.wrongCount * .10 * base;
    return Math.round(Math.max(base * .2, v));
  }

  function updateStats() {
    el.scoreVal.textContent = state.score;
    el.streakVal.textContent = '🔥 ' + state.streak;
    el.potentialVal.textContent = potential();
  }

  /* ---------- المؤقت ---------- */
  function stopTimer() { clearInterval(state.timer); state.timer = null; }

  function renderTimer() {
    const d = DIFFS[state.diff];
    el.timerVal.textContent = state.timeLeft;
    el.timerFill.style.width = (state.timeLeft / d.time * 100) + '%';
    const low = state.timeLeft <= 10;
    el.timerStat.classList.toggle('danger', low);
    el.timerFill.style.background = low ? 'var(--red)' : (state.timeLeft <= d.time / 2 ? 'var(--gold)' : 'var(--green)');
  }

  function startTimer() {
    stopTimer();
    el.timerStat.hidden = !state.timerOn;
    if (!state.timerOn) return;
    const d = DIFFS[state.diff];
    state.timeLeft = d.time;
    state.timerEnd = Date.now() + d.time * 1000;
    renderTimer();
    state.timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((state.timerEnd - Date.now()) / 1000));
      if (left !== state.timeLeft) {
        state.timeLeft = left;
        if (left > 0 && left <= 5) sfx.tick();
        renderTimer();
      }
      if (left <= 0) {
        stopTimer();
        if (!state.locked) lose('time');
      }
    }, 200);
  }

  /* ---------- التخمين ---------- */
  function submitGuess() {
    if (state.locked) return;
    const val = el.guessInput.value.trim();
    if (!val) {
      el.feedback.className = 'feedback bad';
      el.feedback.textContent = 'اكتب تخمينك أولًا ✍️';
      return;
    }
    const res = judge(val, cur());
    if (res === 'ok') { win(); return; }

    state.attemptsLeft--;
    state.wrongCount++;
    renderHearts();
    updateStats();
    bump(el.potentialVal);
    sfx.wrong();
    el.puzzleCard.classList.remove('shake', 'flash');
    void el.puzzleCard.offsetWidth;
    el.puzzleCard.classList.add('shake', 'flash');
    if (navigator.vibrate) { try { navigator.vibrate(120); } catch (e) { /* ignore */ } }

    if (state.attemptsLeft <= 0) { lose('attempts'); return; }

    el.feedback.className = 'feedback ' + (res === 'close' ? 'close' : 'bad');
    el.feedback.textContent = res === 'close' ? 'قريب جدًا! راجع الكتابة 🔥' : pick(WRONG_MSGS);
    el.guessInput.value = '';
    el.guessInput.focus();
  }

  function finishPuzzle() {
    stopTimer();
    state.locked = true;
    el.guessInput.disabled = true;
    el.guessBtn.disabled = true;
    el.guessForm.hidden = true;
    el.playActions.hidden = true;
    el.nextActions.hidden = false;
    el.progressFill.style.width = ((state.idx + 1) / state.puzzles.length * 100) + '%';
    const last = state.idx >= state.puzzles.length - 1;
    el.nextBtn.textContent = last ? 'عرض النتيجة 🏆' : 'التالي ➜';
    updateStats();
    setTimeout(() => el.nextBtn.focus(), 400);
  }

  function reveal(ok) {
    const p = cur();
    el.orb.classList.add('reveal');
    el.orbIcon.textContent = p.icon;
    el.answerReveal.textContent = p.ans;
    el.puzzleCard.classList.remove('shake', 'flash');
    el.puzzleCard.classList.add(ok ? 'win' : 'lose');
    // إظهار كل التلميحات عند الكشف
    state.hintsShown = 4;
    renderHints(false);
  }

  function win() {
    const d = DIFFS[state.diff];
    stopTimer();
    state.locked = true;
    const base = potential();
    const streakBonus = Math.min(state.streak, 5) * 10;
    const timeBonus = state.timerOn ? Math.round(state.timeLeft / d.time * 40 * d.mult) : 0;
    const total = base + streakBonus + timeBonus;

    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.correct++;
    state.score += total;
    state.results.push({ ans: cur().ans, icon: cur().icon, ok: true, pts: total });

    reveal(true);
    const extra = [];
    if (streakBonus) extra.push(`تتابع +${streakBonus}`);
    if (timeBonus) extra.push(`سرعة +${timeBonus}`);
    el.feedback.className = 'feedback ok';
    el.feedback.textContent = pick(WIN_MSGS) + (extra.length ? ' (' + extra.join('، ') + ')' : '');
    floatPoints('+' + total);
    bump(el.scoreVal);
    sfx.correct();
    confetti(110);
    finishPuzzle();
  }

  function lose(reason) {
    state.streak = 0;
    state.results.push({ ans: cur().ans, icon: cur().icon, ok: false, pts: 0 });
    reveal(false);
    const msg = {
      time: '⏰ انتهى الوقت!',
      attempts: '💔 انتهت المحاولات!',
      skip: '⏭️ تم تخطي اللغز'
    }[reason] || 'انتهى اللغز';
    el.feedback.className = 'feedback bad';
    el.feedback.textContent = `${msg} الإجابة الصحيحة: ${cur().ans}`;
    renderHearts();
    if (reason !== 'skip') sfx.lose();
    finishPuzzle();
  }

  function useHint() {
    if (state.locked || state.hintsShown >= 4) return;
    state.hintsShown++;
    renderHints(true);
    updateStats();
    bump(el.potentialVal);
    sfx.hint();
    if (state.hintsShown >= 4) el.hintBtn.disabled = true;
  }

  function nextPuzzle() {
    sfx.click();
    if (state.idx >= state.puzzles.length - 1) { finishGame(); return; }
    state.idx++;
    loadPuzzle();
  }

  /* ---------- نهاية الجولة ---------- */
  function finishGame() {
    stopTimer();
    const total = state.puzzles.length;
    const ratio = state.correct / total;
    const stars = ratio >= .8 ? 3 : ratio >= .5 ? 2 : ratio >= .2 ? 1 : 0;

    const oldLevel = levelOf(state.xp);
    const oldBest = state.best;
    const newRecord = state.score > oldBest;
    if (newRecord) { state.best = state.score; store.set('mw_best', state.best); }
    state.xp += state.score;
    store.set('mw_xp', state.xp);
    const newLevel = levelOf(state.xp);

    const heads = [
      ['💪', 'لا تقلق، جرّب مرة أخرى!', 'التدريب يصنع المحقق الماهر'],
      ['👍', 'بداية جيدة!', 'ما زال أمامك الكثير لتكتشفه'],
      ['🌟', 'أداء رائع!', 'أنت محقق ذكي بحق'],
      ['🏆', 'أسطورة الألغاز!', 'لم يستطع أي لغز أن يخدعك']
    ][stars];
    el.resEmoji.textContent = heads[0];
    el.resTitle.textContent = heads[1];
    el.resSub.textContent = `${heads[2]} — ${CATEGORIES[state.cat].name} / ${DIFFS[state.diff].name}`;
    el.resScore.textContent = state.score;
    el.resCorrect.textContent = `${state.correct}/${total}`;
    el.resStreak.textContent = state.bestStreak;
    el.resBest.textContent = state.best;
    el.resRecord.hidden = !(newRecord && state.score > 0);
    el.resPlayerTitle.textContent = titleOf(newLevel);
    el.resLevel.textContent = newLevel;
    el.resXpFill.style.width = '0%';

    el.reviewList.innerHTML = '';
    state.results.forEach((r, i) => {
      const li = document.createElement('li');
      li.className = r.ok ? '' : 'bad';
      li.style.animationDelay = (i * 60) + 'ms';
      li.innerHTML = `<span>${r.icon}</span><b></b><em>${r.ok ? '+' + r.pts : '✗'}</em>`;
      li.querySelector('b').textContent = r.ans;
      el.reviewList.appendChild(li);
    });

    el.resStars.innerHTML = '<span>⭐</span><span>⭐</span><span>⭐</span>';
    updateTop();
    showScreen('result');

    setTimeout(() => {
      el.resXpFill.style.width = ((state.xp % XP_PER_LEVEL) / XP_PER_LEVEL * 100) + '%';
      $$('span', el.resStars).forEach((s, i) => {
        if (i < stars) setTimeout(() => { s.classList.add('lit'); tone(660 + i * 180, .18, 'triangle'); }, 450 + i * 450);
      });
    }, 350);

    if (stars >= 2) { setTimeout(() => { sfx.win(); confetti(200); }, 500); }
    else { setTimeout(() => sfx.lose(), 500); }
    if (newLevel > oldLevel) setTimeout(() => toast(`🎉 ارتفع مستواك إلى ${newLevel} — ${titleOf(newLevel)}`), 1800);
  }

  /* ---------- الأحداث ---------- */
  function goHome() { stopTimer(); showScreen('start'); updateTop(); }

  function askQuit(after) {
    if (currentScreen() === 'screen-game') {
      openModal('العودة للرئيسية؟', 'ستخسر تقدّمك في الجولة الحالية.', () => { closeModal(); after(); });
    } else {
      after();
    }
  }

  el.startBtn.addEventListener('click', () => { sfx.click(); showScreen('category'); });
  el.brandBtn.addEventListener('click', () => { sfx.click(); askQuit(goHome); });
  el.quitBtn.addEventListener('click', () => { sfx.click(); askQuit(goHome); });
  el.homeBtn.addEventListener('click', () => { sfx.click(); goHome(); });
  el.changeBtn.addEventListener('click', () => { sfx.click(); showScreen('category'); });
  el.replayBtn.addEventListener('click', () => { sfx.click(); startGame(); });

  $$('[data-go]').forEach(b => b.addEventListener('click', () => { sfx.click(); showScreen(b.dataset.go); }));

  el.soundBtn.addEventListener('click', () => {
    state.sound = !state.sound;
    store.set('mw_sound', state.sound);
    updateTop();
    if (state.sound) sfx.click();
  });

  el.timerToggle.addEventListener('change', () => {
    state.timerOn = el.timerToggle.checked;
    store.set('mw_timer', state.timerOn);
    sfx.click();
  });

  el.guessForm.addEventListener('submit', e => { e.preventDefault(); submitGuess(); });
  el.hintBtn.addEventListener('click', useHint);
  el.skipBtn.addEventListener('click', () => { if (!state.locked) { sfx.click(); lose('skip'); } });
  el.nextBtn.addEventListener('click', nextPuzzle);

  el.modalOk.addEventListener('click', () => { const f = modalAction; if (f) f(); else closeModal(); });
  el.modalCancel.addEventListener('click', closeModal);
  el.modal.addEventListener('click', e => { if (e.target === el.modal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el.modal.hidden) closeModal(); });

  window.addEventListener('resize', () => {
    el.confetti.width = window.innerWidth;
    el.confetti.height = window.innerHeight;
  });

  /* ---------- التشغيل ---------- */
  buildBackground();
  renderCategories();
  updateTop();
  el.totalNote.textContent = `🧩 أكثر من ${Math.floor(PUZZLES.length / 10) * 10} لغز في انتظارك — وأعلى نتيجة لك محفوظة تلقائيًا`;
})();
