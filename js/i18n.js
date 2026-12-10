/* Al-Furqan — языки интерфейса: русский (исходный), английский, арабский.
   Ключ словаря — русская строка из интерфейса. Перевод применяется к готовой разметке
   (текст и подписи кнопок), поэтому экраны пишутся по-русски, а пользователь видит свой язык. */
(function () {
  'use strict';
  window.AF = window.AF || {};
  let L = 'ru';
  try { L = JSON.parse(localStorage.getItem('af.lang') || '"ru"'); } catch (e) {}
  if (!['ru', 'en', 'ar'].includes(L)) L = 'ru';
  AF.LANG = L;
  document.documentElement.lang = L;
  document.documentElement.dir = L === 'ar' ? 'rtl' : 'ltr';

  /* [ru, en, ar] */
  const W = [
    ['Назад', 'Back', 'رجوع'],
    ['Прозрачная', 'Glass', 'شفاف'], ['Красная', 'Red', 'أحمر'], ['Светлая', 'Light', 'فاتح'], ['Графит', 'Graphite', 'جرافيت'],
    ['Нет соединения. Проверьте интернет и попробуйте снова', 'No connection. Check your internet and try again', 'لا يوجد اتصال. تحقق من الإنترنت وحاول مرة أخرى'],
    ['Не удалось загрузить', "Couldn't load", 'تعذر التحميل'],
    ['Повторить', 'Retry', 'إعادة المحاولة'],
    ['Фаджр', 'Fajr', 'الفجر'], ['Восход', 'Sunrise', 'الشروق'], ['Зухр', 'Dhuhr', 'الظهر'], ['Аср', 'Asr', 'العصر'], ['Магриб', 'Maghrib', 'المغرب'], ['Иша', 'Isha', 'العشاء'],
    ['Не удалось воспроизвести, проверьте интернет', "Couldn't play. Check your internet", 'تعذر التشغيل، تحقق من الإنترنت'],
    ['Не удалось воспроизвести', "Couldn't play", 'تعذر التشغيل'],
    ['Утренние азкары', 'Morning adhkar', 'أذكار الصباح'], ['Вечерние азкары', 'Evening adhkar', 'أذكار المساء'], ['Азкары перед сном', 'Adhkar before sleep', 'أذكار النوم'],
    ['Для этого поминания нет озвучки', 'No audio for this dhikr', 'لا يوجد تسجيل صوتي لهذا الذكر'],
    ['Повтор аята', 'Repeat ayah', 'تكرار الآية'],
    ['Выберите чтеца', 'Choose a reciter', 'اختر القارئ'],
    ['только суры целиком', 'whole surahs only', 'السور كاملة فقط'],
    ['Чтец', 'Reciter', 'القارئ'],
    ['Аудио загружается…', 'Loading audio…', 'جارٍ تحميل الصوت…'],
    ['Аудио недоступно, проверьте интернет', 'Audio unavailable. Check your internet', 'الصوت غير متاح، تحقق من الإنترنت'],
    ['Сура', 'Surah', 'سورة'], ['Аль-Фатиха', 'Al-Faatiha', 'الفاتحة'], ['Аят', 'Ayah', 'آية'],
    ['Нажмите на аят, чтобы слушать', 'Tap an ayah to listen', 'اضغط على الآية للاستماع'],
    ['Коран', 'Quran', 'القرآن'], ['Слушать', 'Listen', 'استماع'], ['Азкары', 'Adhkar', 'الأذكار'], ['99 имён', '99 Names', 'الأسماء الحسنى'],
    ['Кааба', 'Kaaba', 'الكعبة'], ['Викторина', 'Quiz', 'مسابقة'], ['Таджвид', 'Tajweed', 'التجويد'], ['Найти аят', 'Find ayah', 'ابحث عن آية'],
    ['Сменить чтеца', 'Change reciter', 'تغيير القارئ'], ['Играть', 'Play', 'تشغيل'], ['Вперёд', 'Next', 'التالي'],
    ['Проверь своё чтение', 'Check your recitation', 'اختبر تلاوتك'],
    ['Читайте аят, приложение найдёт ошибки', 'Recite an ayah and the app will find mistakes', 'اقرأ آية وسيكتشف التطبيق الأخطاء'],
    ['Поиск по сурам', 'Search surahs', 'ابحث في السور'],
    ['Найти аят голосом', 'Find an ayah by voice', 'البحث عن آية بالصوت'],
    ['Мекканская', 'Meccan', 'مكية'], ['Мединская', 'Medinan', 'مدنية'],
    ['Ничего не найдено', 'Nothing found', 'لا توجد نتائج'],
    ['Предыдущая', 'Previous', 'السابقة'], ['Следующая', 'Next', 'التالية'],
    ['Читать по аятам с переводом', 'Read ayah by ayah with translation', 'القراءة آية آية مع الترجمة'],
    ['По аятам', 'Ayahs', 'الآيات'], ['Мусхаф', 'Mushaf', 'المصحف'],
    ['Поделиться', 'Share', 'مشاركة'], ['В избранное', 'Bookmark', 'إلى المفضلة'], ['Открыть плеер', 'Open player', 'فتح المشغل'],
    ['Убрано из избранного', 'Removed from bookmarks', 'أزيلت من المفضلة'], ['Добавлено в избранное', 'Added to bookmarks', 'أضيفت إلى المفضلة'],
    ['Следующая сура', 'Next surah', 'السورة التالية'],
    ['Проверь себя', 'Test yourself', 'اختبر نفسك'], ['По памяти', 'From memory', 'من الحفظ'], ['С текстом', 'With text', 'مع النص'],
    ['Начать чтение', 'Start reciting', 'ابدأ القراءة'],
    ['Нажмите и читайте аят вслух', 'Tap and recite the ayah aloud', 'اضغط واقرأ الآية بصوت مسموع'],
    ['Послушать', 'Listen', 'استمع'], ['Следующий аят', 'Next ayah', 'الآية التالية'],
    ['Проверяются огласовки и танвин, буквы (в том числе твёрдые и мягкие), пропуски, мадды, гунна, ихфа, икляб, идгам, шадда и калькаля. Тафхим буквы ر и лям в слове «Аллах» пока не проверяются. Проверка работает на телефоне, запись никуда не отправляется. Это помощник для самопроверки и не заменяет учителя.',
      'Checked: vowels and tanween, letters (including heavy and light ones), skipped words, madd, ghunnah, ikhfa, iqlab, idgham, shaddah and qalqalah. Tafkheem of ر and the lam in “Allah” are not checked yet. Everything runs on your phone; the recording is not sent anywhere. This is a self-check helper and does not replace a teacher.',
      'يتم فحص: الحركات والتنوين، والحروف (ومنها المفخمة والمرققة)، والسقط، والمدود، والغنة، والإخفاء، والإقلاب، والإدغام، والشدة، والقلقلة. ولا يُفحص بعدُ تفخيم الراء واللام في لفظ الجلالة. يعمل الفحص على الهاتف، ولا يُرسل التسجيل إلى أي مكان. هذا مساعد للمراجعة الذاتية ولا يغني عن المعلّم.'],
    ['Ма шаа Аллах! Ошибок не найдено', 'Masha Allah! No mistakes found', 'ما شاء الله! لم تُكتشف أخطاء'],
    ['Красным — явные ошибки, жёлтым — тонкости таджвида. Нажмите «Послушать», чтобы сравнить с чтецом', 'Red: clear mistakes. Yellow: finer tajweed points. Tap “Listen” to compare with the reciter', 'الأحمر: أخطاء جلية، والأصفر: دقائق التجويد. اضغط «استمع» للمقارنة مع القارئ'],
    ['Проверяю…', 'Checking…', 'جارٍ الفحص…'],
    ['Ничего не услышано. Нажмите и читайте громче', 'Nothing heard. Tap and recite louder', 'لم يُسمع شيء. اضغط واقرأ بصوت أعلى'],
    ['Нажмите, чтобы прочитать ещё раз', 'Tap to recite again', 'اضغط للقراءة مرة أخرى'],
    ['Один раз нужно скачать модуль проверки (около 20 МБ). Нажмите микрофон ещё раз, чтобы скачать и начать', 'The checking module needs a one-time download (about 20 MB). Tap the microphone again to download and start', 'يلزم تنزيل وحدة الفحص مرة واحدة (نحو 20 ميغابايت). اضغط الميكروفون مرة أخرى للتنزيل والبدء'],
    ['Не удалось загрузить модуль. Проверьте интернет и попробуйте снова', "Couldn't load the module. Check your internet and try again", 'تعذر تحميل الوحدة. تحقق من الإنترنت وحاول مرة أخرى'],
    ['Разрешите доступ к микрофону для этого приложения', 'Allow microphone access for this app', 'اسمح لهذا التطبيق باستخدام الميكروفون'],
    ['Не удалось включить микрофон', "Couldn't turn on the microphone", 'تعذر تشغيل الميكروفون'],
    ['Слушаю… читайте аят, в конце нажмите ещё раз', 'Listening… recite the ayah, then tap again', 'أستمع… اقرأ الآية ثم اضغط مرة أخرى'],
    ['Начать', 'Start', 'ابدأ'],
    ['Нажмите и прочитайте отрывок аята, 3–10 секунд', 'Tap and recite part of an ayah, 3–10 seconds', 'اضغط واقرأ جزءًا من آية، من 3 إلى 10 ثوانٍ'],
    ['Распознавание работает на телефоне, запись никуда не отправляется. Короткие и часто повторяющиеся аяты (например, «فَبِأَىِّ ءَالَآءِ رَبِّكُمَا تُكَذِّبَانِ») встречаются в Коране несколько раз: смотрите все найденные варианты.',
      'Recognition runs on your phone; the recording is not sent anywhere. Short, often repeated ayahs (for example, «فَبِأَىِّ ءَالَآءِ رَبِّكُمَا تُكَذِّبَانِ») occur several times in the Quran, so check all the results.',
      'يعمل التعرف على الهاتف، ولا يُرسل التسجيل إلى أي مكان. الآيات القصيرة المتكررة (مثل «فَبِأَىِّ ءَالَآءِ رَبِّكُمَا تُكَذِّبَانِ») ترد في القرآن عدة مرات، فراجع كل النتائج.'],
    ['Ищу…', 'Searching…', 'جارٍ البحث…'],
    ['Не удалось узнать аят. Прочитайте отрывок подлиннее и чётче', "Couldn't recognize the ayah. Recite a longer passage more clearly", 'تعذر التعرف على الآية. اقرأ مقطعًا أطول وبوضوح أكبر'],
    ['Найдено', 'Found', 'تم العثور عليها'], ['Возможно, это один из этих аятов', 'It may be one of these ayahs', 'قد تكون إحدى هذه الآيات'],
    ['Открыть', 'Open', 'فتح'], ['Проверить чтение', 'Check recitation', 'اختبر التلاوة'],
    ['Не получилось. Проверьте интернет при первом запуске и попробуйте снова', "That didn't work. The first run needs internet; try again", 'لم ينجح ذلك. يحتاج التشغيل الأول إلى الإنترنت، حاول مرة أخرى'],
    ['Один раз нужно скачать модуль распознавания (около 20 МБ). Нажмите микрофон ещё раз', 'The recognition module needs a one-time download (about 20 MB). Tap the microphone again', 'يلزم تنزيل وحدة التعرف مرة واحدة (نحو 20 ميغابايت). اضغط الميكروفون مرة أخرى'],
    ['Не удалось загрузить модуль. Проверьте интернет', "Couldn't load the module. Check your internet", 'تعذر تحميل الوحدة. تحقق من الإنترنت'],
    ['Слушаю… прочитайте отрывок', 'Listening… recite a passage', 'أستمع… اقرأ مقطعًا'],
    ['Уроки таджвида', 'Tajweed lessons', 'دروس التجويد'],
    ['Уроки составлены по общепринятым правилам чтения Хафс от Асыма. Каждый пример взят из текста мусхафа и проверен. Для полного освоения таджвида нужен учитель.', 'The lessons follow the standard rules of the Hafs ʿan ʿAsim reading. Every example is taken from the mushaf text and checked. To master tajweed fully you need a teacher.', 'الدروس مبنية على القواعد المعتمدة لرواية حفص عن عاصم، وكل مثال مأخوذ من نص المصحف ومراجَع. ولإتقان التجويد لا بد من معلّم.'],
    ['Урок', 'Lesson', 'الدرس'], ['Проверить себя', 'Test yourself', 'اختبر نفسك'], ['Примеры из Корана', 'Examples from the Quran', 'أمثلة من القرآن'], ['Тест', 'Quiz', 'اختبار'],
    ['Следующий урок', 'Next lesson', 'الدرس التالي'], ['Ма шаа Аллах! Всё верно', 'Masha Allah! All correct', 'ما شاء الله! كلها صحيحة'],
    ['Пройти ещё раз', 'Try again', 'أعد المحاولة'],
    ['Скопировано', 'Copied', 'تم النسخ'],
    ['Слушать Коран', 'Listen to the Quran', 'الاستماع إلى القرآن'], ['Продолжить', 'Continue', 'متابعة'], ['Чтецы', 'Reciters', 'القرّاء'],
    ['Слушать всё', 'Play all', 'تشغيل الكل'],
    ['Скорость', 'Speed', 'السرعة'], ['Нажмите, чтобы сменить чтеца', 'Tap to change the reciter', 'اضغط لتغيير القارئ'],
    ['Предыдущая сура', 'Previous surah', 'السورة السابقة'], ['Назад 10 секунд', 'Back 10 seconds', 'رجوع 10 ثوانٍ'], ['Вперёд 10 секунд', 'Forward 10 seconds', 'تقديم 10 ثوانٍ'],
    ['Повтор', 'Repeat', 'تكرار'], ['Читать суру', 'Read surah', 'قراءة السورة'], ['Скачать', 'Download', 'تنزيل'],
    ['Утренние', 'Morning', 'الصباح'], ['Вечерние', 'Evening', 'المساء'],
    ['читаете утренние азкары', 'reading the morning adhkar', 'تقرأ أذكار الصباح'],
    ['Слушать азкары', 'Listen to adhkar', 'استمع إلى الأذكار'], ['Утро', 'Morning', 'الصباح'], ['Вечер', 'Evening', 'المساء'],
    ['Настройки текста', 'Text settings', 'إعدادات النص'], ['Считать', 'Count', 'عدّ'], ['Сбросить', 'Reset', 'إعادة'],
    ['Слушать это поминание', 'Listen to this dhikr', 'استمع إلى هذا الذكر'], ['Следующее', 'Next', 'التالي'],
    ['Нет соединения. Текст загрузится, когда появится интернет.', 'No connection. The text will load when you are online.', 'لا يوجد اتصال. سيُحمّل النص عند توفر الإنترنت.'],
    ['готово ✓', 'done ✓', 'تم ✓'], ['нажмите для счёта', 'tap to count', 'اضغط للعدّ'], ['Готово ✓', 'Done ✓', 'تم ✓'], ['Готово', 'Done', 'تم'],
    ['Текст азкаров', 'Adhkar text', 'نص الأذكار'], ['Размер шрифта', 'Font size', 'حجم الخط'], ['Меньше', 'Smaller', 'أصغر'], ['Больше', 'Larger', 'أكبر'],
    ['Транскрипция', 'Transliteration', 'النطق بالحروف اللاتينية'], ['Перевод', 'Translation', 'الترجمة'],
    ['Аллах', 'Allah', 'الله'], ['Имена Аллаха', 'Names of Allah', 'أسماء الله الحسنى'],
    ['Послушать произношение', 'Listen to the pronunciation', 'استمع إلى النطق'], ['Далее', 'Next', 'التالي'],
    ['Аят дня', 'Daily ayah', 'آية اليوم'], ['Открыть суру', 'Open surah', 'فتح السورة'], ['Другой аят', 'Another ayah', 'آية أخرى'],
    ['Кибла', 'Qibla', 'القبلة'], ['Включить компас', 'Turn on compass', 'تشغيل البوصلة'], ['Компас включён', 'Compass on', 'البوصلة تعمل'],
    ['Нажмите «Включить компас» и держите телефон ровно. Поворачивайтесь, пока значок Каабы не окажется вверху, у золотой стрелки. Держитесь подальше от металла и магнитов.', 'Tap “Turn on compass” and hold your phone flat. Turn until the Kaaba icon is at the top, by the gold arrow. Keep away from metal and magnets.', 'اضغط «تشغيل البوصلة» وأمسك الهاتف بشكل مستوٍ، ثم استدر حتى تصبح أيقونة الكعبة في الأعلى عند السهم الذهبي. ابتعد عن المعادن والمغناطيس.'],
    ['Нет доступа к компасу. Разрешите его в настройках браузера или ориентируйтесь по градусам.', 'No compass access. Allow it in your browser settings or use the degrees.', 'لا يوجد إذن للبوصلة. اسمح به في إعدادات المتصفح أو اعتمد على الدرجات.'],
    ['Темы', 'Topics', 'المواضيع'], ['Ещё раз', 'Again', 'مرة أخرى'], ['Ещё', 'More', 'المزيد'],
    ['МашаАллах, без ошибок!', 'Masha Allah, no mistakes!', 'ما شاء الله، بلا أخطاء!'], ['Хороший результат!', 'Good result!', 'نتيجة جيدة!'], ['Попробуйте ещё раз', 'Try again', 'حاول مرة أخرى'],
    ['Избранное', 'Bookmarks', 'المفضلة'], ['Сохранённые аяты', 'Saved ayahs', 'الآيات المحفوظة'],
    ['Оформление', 'Appearance', 'المظهر'], ['Тема, мусхаф, обои, дата по хиджре', 'Theme, mushaf, wallpaper, Hijri date', 'السمة، المصحف، الخلفية، التاريخ الهجري'],
    ['Город и намазы', 'City and prayers', 'المدينة والصلوات'], ['Местоположение, способ расчёта', 'Location, calculation method', 'الموقع، طريقة الحساب'],
    ['Направление на Каабу', 'Direction of the Kaaba', 'اتجاه الكعبة'],
    ['14 уроков с примерами, озвучкой и тестами', '14 lessons with examples, audio and quizzes', '14 درسًا مع أمثلة وتلاوات واختبارات'],
    ['Чтение Корана с проверкой ошибок', 'Recite the Quran and get your mistakes checked', 'تلاوة القرآن مع كشف الأخطاء'],
    ['Прочитайте отрывок, и приложение найдёт аят', 'Recite a passage and the app finds the ayah', 'اقرأ مقطعًا وسيجد التطبيق الآية'],
    ['Проверьте знания', 'Test your knowledge', 'اختبر معلوماتك'], ['О приложении', 'About', 'عن التطبيق'], ['Источники и переводы', 'Sources and translations', 'المصادر والترجمات'],
    ['Удалить', 'Delete', 'حذف'], ['Пока пусто', 'Nothing here yet', 'لا شيء بعد'],
    ['Нажмите на закладку у аята, чтобы сохранить его сюда.', 'Tap the bookmark on an ayah to save it here.', 'اضغط على علامة الحفظ بجانب الآية لحفظها هنا.'],
    ['Тема приложения', 'App theme', 'سمة التطبيق'], ['Для всех разделов. На главном экране сверху остаётся фото Каабы', 'For all sections. The home screen keeps the Kaaba photo at the top', 'لجميع الأقسام، وتبقى صورة الكعبة أعلى الشاشة الرئيسية'],
    ['Тема мусхафа', 'Mushaf theme', 'سمة المصحف'], ['Можно читать Коран в другом цвете, чем остальное приложение', 'You can read the Quran in a different colour from the rest of the app', 'يمكنك قراءة القرآن بلون مختلف عن بقية التطبيق'],
    ['Как в приложении', 'Same as app', 'مثل التطبيق'], ['Текст Корана', 'Quran text', 'نص القرآن'], ['Шрифт и размер для мусхафа, аятов и азкаров', 'Font and size for the mushaf, ayahs and adhkar', 'الخط والحجم للمصحف والآيات والأذكار'],
    ['Шахеразада (чёткий)', 'Scheherazade (clear)', 'شهرزاد (واضح)'], ['Амири', 'Amiri', 'أميري'],
    ['Обычный', 'Normal', 'عادي'], ['Крупный', 'Large', 'كبير'], ['Очень крупный', 'Very large', 'كبير جدًا'], ['Максимум', 'Maximum', 'الأكبر'],
    ['Дата по хиджре', 'Hijri date', 'التاريخ الهجري'], ['Показывать на главном экране', 'Show on the home screen', 'إظهاره في الشاشة الرئيسية'],
    ['Обои главного экрана', 'Home screen wallpaper', 'خلفية الشاشة الرئيسية'], ['Тема мусхафа сохранена', 'Mushaf theme saved', 'تم حفظ سمة المصحف'],
    ['Обои', 'Wallpaper', 'الخلفية'], ['Фон меняется сразу на всех экранах', 'The background changes on every screen at once', 'تتغير الخلفية في كل الشاشات مباشرة'],
    ['Местоположение', 'Location', 'الموقع'], ['Определить автоматически', 'Detect automatically', 'تحديد تلقائي'], ['или выберите город', 'or choose a city', 'أو اختر مدينة'],
    ['Способ расчёта', 'Calculation method', 'طريقة الحساب'], ['Время Асра', 'Asr time', 'وقت العصر'], ['Шафиитский и др.', 'Shafiʿi and others', 'الشافعي وغيره'], ['Ханафитский', 'Hanafi', 'الحنفي'],
    ['Сегодня', 'Today', 'اليوم'], ['Геолокация недоступна', 'Location is unavailable', 'تحديد الموقع غير متاح'], ['Определяю…', 'Detecting…', 'جارٍ التحديد…'],
    ['Моё местоположение', 'My location', 'موقعي'], ['Местоположение обновлено', 'Location updated', 'تم تحديث الموقع'], ['Нет доступа к геолокации', 'No access to location', 'لا يوجد إذن لتحديد الموقع'],
    ['Главная', 'Home', 'الرئيسية'],
    ['Что-то пошло не так на этом экране. Нажмите «Повторить».', 'Something went wrong on this screen. Tap “Retry”.', 'حدث خطأ في هذه الشاشة. اضغط «إعادة المحاولة».'],
    ['У этого чтеца только суры целиком: для повтора аята выберите другого чтеца', 'This reciter has whole surahs only. To repeat an ayah, choose another reciter', 'هذا القارئ له سور كاملة فقط، ولتكرار الآية اختر قارئًا آخر'],
    ['Без повтора', 'No repeat', 'بدون تكرار'], ['Каждый аят повторяется бесконечно', 'Each ayah repeats endlessly', 'تتكرر كل آية بلا توقف'],
    ['Повтор суры включён', 'Surah repeat on', 'تكرار السورة مفعّل'], ['Повтор выключен', 'Repeat off', 'التكرار متوقف'],
    ['Язык', 'Language', 'اللغة'], ['Русский, English, العربية', 'Русский, English, العربية', 'Русский، English، العربية'],
    ['Язык приложения', 'App language', 'لغة التطبيق'],
    ['Перевод смыслов: Э. Кулиев', 'Translation: Saheeh International', 'التفسير الميسر'],
    ['Азан', 'Adhan', 'الأذان'], ['Звук азана в момент намаза', 'Adhan sound at prayer time', 'صوت الأذان عند دخول الوقت'],
    ['Включить азан', 'Turn on adhan', 'تفعيل الأذان'], ['Азан прозвучит в момент каждого намаза', 'The adhan will sound at every prayer time', 'سيُرفع الأذان عند دخول وقت كل صلاة'],
    ['Выбор азана', 'Choose adhan', 'اختيار الأذان'], ['Азан на Фаджр', 'Fajr adhan', 'أذان الفجر'], ['В азане Фаджра есть слова «ас-саляту хайрун мин ан-наум»', 'The Fajr adhan includes «as-salatu khayrun min an-nawm»', 'يتضمن أذان الفجر عبارة «الصلاة خير من النوم»'], ['Для каких намазов', 'For which prayers', 'لأي الصلوات'],
    ['Азан прозвучит в момент намаза, даже если приложение закрыто. Время считается по выбранному городу.', 'The adhan will sound at prayer time even when the app is closed. Times follow the chosen city.', 'سيُرفع الأذان عند دخول الوقت حتى لو كان التطبيق مغلقًا، وتُحسب المواقيت حسب المدينة المختارة.'],
    ['Сейчас азан звучит, только пока приложение открыто. Чтобы он звучал всегда, даже при закрытом приложении, установите приложение для Android.', 'Right now the adhan plays only while the app is open. To hear it even when the app is closed, install the Android app.', 'حاليًا يُرفع الأذان فقط والتطبيق مفتوح. ليُرفع دائمًا حتى والتطبيق مغلق، ثبّت تطبيق أندرويد.'],
    ['Скачать приложение для Android', 'Download the Android app', 'تنزيل تطبيق أندرويد'],
    ['Разрешите точные будильники, чтобы азан звучал минута в минуту', 'Allow exact alarms so the adhan sounds right on time', 'اسمح بالمنبهات الدقيقة ليُرفع الأذان في وقته تمامًا'],
    ['Разрешить', 'Allow', 'السماح'], ['Азан включён', 'Adhan on', 'تم تفعيل الأذان'], ['Азан выключен', 'Adhan off', 'تم إيقاف الأذان'],
    ['Читать', 'Read', 'قراءة'], ['Меню', 'Menu', 'القائمة'], ['С', 'N', 'ش'], ['В', 'E', 'ق'], ['Ю', 'S', 'ج'], ['З', 'W', 'غ'],
    ['«Усмани», через открытый сервис alquran.cloud (Tanzil).', '“Uthmani”, via the open alquran.cloud service (Tanzil).', 'الرسم العثماني، عبر خدمة alquran.cloud المفتوحة (Tanzil).'],
    ['Текст Корана:', 'Quran text:', 'نص القرآن:'], ['Перевод смыслов:', 'Translation:', 'الترجمة والتفسير:'],
    ['Эльмир Кулиев.', 'Russian: Elmir Kuliev; English: Saheeh International.', 'الروسية: إلمير كولييف؛ الإنجليزية: صحيح إنترناشونال؛ العربية: التفسير الميسر.'],
    ['Аудио:', 'Audio:', 'الصوتيات:'],
    ['суры — mp3quran.net, Умар Сильдинский, Юсуф ас-Сакир и Мухаммад аль-Люхайдан — Way2Quran (way2quran.com), аяты — everyayah.com; азкары: каждое поминание — hisnmuslim.com, целиком утро/вечер — makkahlive.net (Internet Archive).', 'surahs: mp3quran.net; Umar Sildinsky, Yusuf as-Saqir and Muhammad al-Luhaidan: Way2Quran (way2quran.com); ayahs: everyayah.com; adhkar: each dhikr from hisnmuslim.com, full morning/evening sets from makkahlive.net (Internet Archive).', 'السور: mp3quran.net، وعمر سيلدينسكي ويوسف الصقير ومحمد اللحيدان: Way2Quran (way2quran.com)، والآيات: everyayah.com، والأذكار: كل ذكر من hisnmuslim.com، وأذكار الصباح والمساء كاملة من makkahlive.net (Internet Archive).'],
    ['Шрифт Корана:', 'Quran font:', 'خط المصحف:'], ['Scheherazade New (SIL, лицензия OFL).', 'Scheherazade New (SIL, OFL licence).', 'Scheherazade New (SIL، رخصة OFL).'],
    ['Проверка чтения и голосовой поиск:', 'Recitation check and voice search:', 'فحص التلاوة والبحث الصوتي:'],
    ['модель HisnLabs Tajweed v2 (Apache-2.0) на основе Quran Muaalem (MIT) и tarteel-ai/whisper-base-ar-quran (Apache-2.0); эталон произношения — quran-transcript (MIT); движок ONNX Runtime Web (MIT). Всё работает на телефоне, запись не отправляется.', 'the HisnLabs Tajweed v2 model (Apache-2.0), based on Quran Muaalem (MIT) and tarteel-ai/whisper-base-ar-quran (Apache-2.0); reference pronunciation: quran-transcript (MIT); engine: ONNX Runtime Web (MIT). Everything runs on your phone; recordings are not sent.', 'نموذج HisnLabs Tajweed v2 (Apache-2.0) المبني على Quran Muaalem (MIT) و tarteel-ai/whisper-base-ar-quran (Apache-2.0)؛ النطق المرجعي: quran-transcript (MIT)؛ المحرك: ONNX Runtime Web (MIT). كل شيء يعمل على الهاتف، ولا يُرسل التسجيل.'],
    ['Имена Аллаха:', 'Names of Allah:', 'أسماء الله الحسنى:'], ['озвучка синтезом речи (голос Piper «kareem», арабский).', 'speech synthesis (Piper voice “kareem”, Arabic).', 'نطق مولَّد آليًا (صوت Piper «kareem» العربي).'],
    ['Время намазов:', 'Prayer times:', 'مواقيت الصلاة:'], ['рассчитывается на телефоне по выбранному способу (библиотека Adhan).', 'calculated on your phone with the chosen method (Adhan library).', 'تُحسب على الهاتف بالطريقة المختارة (مكتبة Adhan).'],
    ['Азкары и дуа:', 'Adhkar and duas:', 'الأذكار والأدعية:'], ['по сборнику «Крепость мусульманина»; источник указан у каждого поминания.', 'from “Fortress of the Muslim”; the source is given for each dhikr.', 'من كتاب «حصن المسلم»، والمصدر مذكور مع كل ذكر.'],
    ['Если заметите ошибку в тексте или переводе, сообщите — исправим.', 'If you notice a mistake in a text or translation, let us know and we will fix it.', 'إذا لاحظت خطأً في نص أو ترجمة فأخبرنا لنصلحه.']
  ];
  /* строки, составленные из частей: [регулярка по русскому тексту, en, ar] ($1… — части) */
  const RX = [
    [/^до (Фаджра|Зухра|Асра|Магриба|Иши) · (.+)$/, m => ({ en: m[1] ? 'until ' + PN(m[1], 'en') + ' · ' + m[2] : '', ar: 'حتى ' + PN(m[1], 'ar') + ' · ' + m[2] })],
    [/^Читается аят (\d+) из (\d+)$/, m => ({ en: `Playing ayah ${m[1]} of ${m[2]}`, ar: `تُتلى الآية ${m[1]} من ${m[2]}` })],
    [/^Аят (\d+) из (\d+)(.*)$/, m => ({ en: `Ayah ${m[1]} of ${m[2]}${m[3]}`, ar: `الآية ${m[1]} من ${m[2]}${m[3]}` })],
    [/^(\d+) (аят|аята|аятов)$/, m => ({ en: m[1] + (m[1] === '1' ? ' ayah' : ' ayahs'), ar: m[1] + ' ' + arCount(+m[1], 'آية', 'آيتان', 'آيات', 'آية') })],
    [/^(\d+) из (\d+)( ✓)?$/, m => ({ en: `${m[1]} of ${m[2]}${m[3] || ''}`, ar: `${m[1]} من ${m[2]}${m[3] || ''}` })],
    [/^из (\d+)$/, m => ({ en: 'of ' + m[1], ar: 'من ' + m[1] })],
    [/^Урок (\d+)$/, m => ({ en: 'Lesson ' + m[1], ar: 'الدرس ' + m[1] })],
    [/^Вопрос (\d+) из (\d+)$/, m => ({ en: `Question ${m[1]} of ${m[2]}`, ar: `السؤال ${m[1]} من ${m[2]}` })],
    [/^Верно (\d+) из (\d+)$/, m => ({ en: `${m[1]} of ${m[2]} correct`, ar: `${m[1]} صحيحة من ${m[2]}` })],
    [/^Чтец: (.+)$/, m => ({ en: 'Reciter: ' + m[1], ar: 'القارئ: ' + m[1] })],
    [/^Чтец азкаров: (.+)$/, m => ({ en: 'Adhkar reciter: ' + m[1], ar: 'قارئ الأذكار: ' + m[1] })],
    [/^Чтец:$/, () => ({ en: 'Reciter:', ar: 'القارئ:' })],
    [/^Читает (.+)$/, m => ({ en: 'Recited by ' + m[1], ar: 'يتلوها ' + m[1] })],
    [/^У чтеца (.+) нет записи этой суры$/, m => ({ en: `${m[1]} has no recording of this surah`, ar: `لا يوجد تسجيل لهذه السورة بصوت ${m[1]}` })],
    [/^(.+) читает суру целиком: включил её с начала$/, m => ({ en: `${m[1]} recites whole surahs, so it starts from the beginning`, ar: `${m[1]} يقرأ السورة كاملة، فبدأتُ من أولها` })],
    [/^Каждый аят прозвучит (\d+) раза?$/, m => ({ en: `Each ayah will play ${m[1]} times`, ar: `ستُتلى كل آية ${m[1]} مرات` })],
    [/^Загружаю модуль проверки: (\d+)%$/, m => ({ en: `Loading the checking module: ${m[1]}%`, ar: `جارٍ تحميل وحدة الفحص: ${m[1]}%` })],
    [/^Загружаю модуль: (\d+)%$/, m => ({ en: `Loading the module: ${m[1]}%`, ar: `جارٍ تحميل الوحدة: ${m[1]}%` })],
    [/^совпадение (\d+)%$/, m => ({ en: `match ${m[1]}%`, ar: `تطابق ${m[1]}%` })],
    [/^(\d+) из (\d+) слов без замечаний(.*)$/, m => ({ en: `${m[1]} of ${m[2]} words without remarks` + m[3].replace(' · явных ошибок: ', ' · clear mistakes: ').replace(' · тонкостей таджвида: ', ' · tajweed points: '), ar: `${m[1]} من ${m[2]} كلمة بلا ملاحظات` + m[3].replace(' · явных ошибок: ', ' · أخطاء جلية: ').replace(' · тонкостей таджвида: ', ' · دقائق تجويد: ') })],
    [/^из (\d+) слов без замечаний(.*)$/, m => ({ en: `of ${m[1]} words without remarks` + m[2].replace(' · явных ошибок: ', ' · clear mistakes: ').replace(' · тонкостей таджвида: ', ' · tajweed points: '), ar: `من ${m[1]} كلمة بلا ملاحظات` + m[2].replace(' · явных ошибок: ', ' · أخطاء جلية: ').replace(' · тонкостей таджвида: ', ' · دقائق تجويد: ') })],
    [/^Чтение по Хафсу от Асыма · (\d+) сур$/, m => ({ en: `Hafs ʿan ʿAsim · ${m[1]} surahs`, ar: `رواية حفص عن عاصم · ${m[1]} سورة` })],
    [/^Аудио: (.+)$/, m => ({ en: 'Audio: ' + m[1], ar: 'الصوت: ' + m[1] })],
    [/^(\d+) (день|дня|дней) подряд$/, m => ({ en: `${m[1]} day${m[1] === '1' ? '' : 's'} in a row`, ar: `${m[1]} ${arCount(+m[1], 'يوم', 'يومان', 'أيام', 'يومًا')} متتالية` })],
    [/^Поминание №(\d+)(.*)$/, m => ({ en: `Dhikr ${m[1]}` + rep(m[2], 'en'), ar: `الذكر ${m[1]}` + rep(m[2], 'ar') })],
    [/^(.+) · (\d+) раз$/, m => ({ en: T(m[1]) + ' · ' + m[2] + ' times', ar: T(m[1]) + ' · ' + m[2] + ' مرات' })],
    [/^Источник: (.+)$/, m => ({ en: 'Source: ' + SRC(m[1]), ar: 'المصدر: ' + SRC(m[1]) })],
    [/^(\d+) \/ 99$/, m => ({ en: m[0], ar: m[0] })],
    [/^(.+) · аят (\d+)$/, m => ({ en: `${m[1]} · ayah ${m[2]}`, ar: `${m[1]} · الآية ${m[2]}` })],
    [/^на (.+) · до Мекки (.+) км$/, m => ({ en: `${DIR(m[1], 'en')} · ${m[2].replace(/\s/g, ',')} km to Makkah`, ar: `${DIR(m[1], 'ar')} · ${m[2].replace(/\s/g, ',')} كم إلى مكة` })],
    [/^На этом устройстве нет датчика компаса\. Направление на Каабу: (\d+)° от севера по часовой стрелке\.$/, m => ({ en: `This device has no compass sensor. The Kaaba is at ${m[1]}° clockwise from north.`, ar: `لا يوجد مستشعر بوصلة في هذا الجهاز. اتجاه الكعبة ${m[1]}° من الشمال باتجاه عقارب الساعة.` })],
    [/^(\d+) вопросов(.*)$/, m => ({ en: `${m[1]} questions` + m[2].replace(' · лучший результат ', ' · best score '), ar: `${m[1]} أسئلة` + m[2].replace(' · лучший результат ', ' · أفضل نتيجة ') })],
    [/^Лучший результат: (.+)$/, m => ({ en: 'Best score: ' + m[1], ar: 'أفضل نتيجة: ' + m[1] })],
    [/^Сейчас:$/, () => ({ en: 'Now:', ar: 'الآن:' })],
    [/^Город: (.+)$/, m => ({ en: 'City: ' + T(m[1]), ar: 'المدينة: ' + T(m[1]) })],
    [/^Время намаза (.+)$/, m => ({ en: 'Time for ' + T(m[1]), ar: 'حان وقت صلاة ' + T(m[1]) })],
    [/^Сура (\d+)$/, m => ({ en: 'Surah ' + m[1], ar: 'سورة ' + m[1] })],
    [/^Версия (.+)$/, m => ({ en: 'Version ' + m[1], ar: 'الإصدار ' + m[1] })],
    [/^(\d+) · (.+)$/, m => ({ en: m[1] + ' · ' + T(m[2]), ar: m[1] + ' · ' + T(m[2]) })]
  ];
  const IDX = { en: 1, ar: 2 };
  const D = {};
  W.forEach(r => { D[r[0]] = r; });
  const PNM = { 'Фаджра': ['Fajr', 'الفجر'], 'Зухра': ['Dhuhr', 'الظهر'], 'Асра': ['Asr', 'العصر'], 'Магриба': ['Maghrib', 'المغرب'], 'Иши': ['Isha', 'العشاء'] };
  const PN = (r, l) => (PNM[r] || [r, r])[l === 'en' ? 0 : 1];
  const DIRS = { 'север': ['north', 'الشمال'], 'северо-восток': ['north-east', 'الشمال الشرقي'], 'восток': ['east', 'الشرق'], 'юго-восток': ['south-east', 'الجنوب الشرقي'], 'юг': ['south', 'الجنوب'], 'юго-запад': ['south-west', 'الجنوب الغربي'], 'запад': ['west', 'الغرب'], 'северо-запад': ['north-west', 'الشمال الغربي'] };
  const DIR = (r, l) => { const d = DIRS[r]; return d ? (l === 'en' ? 'towards the ' + d[0] : 'نحو ' + d[1]) : r; };
  function arCount(n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : (n % 100 >= 3 && n % 100 <= 10) ? few : many; }
  const rep = (s, l) => { const m = /^ · (\d+) раз$/.exec(s); return m ? (l === 'en' ? ` · ${m[1]} times` : ` · ${m[1]} مرات`) : s; };
  /* названия источников хадисов */
  const BOOKS = [['Сахих аль-Бухари', 'Sahih al-Bukhari', 'صحيح البخاري'], ['Сахих Муслим', 'Sahih Muslim', 'صحيح مسلم'], ['Абу Дауд', 'Abu Dawud', 'أبو داود'], ['ат-Тирмизи', 'at-Tirmidhi', 'الترمذي'], ['ан-Насаи', 'an-Nasaʾi', 'النسائي'], ['Ибн Маджа', 'Ibn Majah', 'ابن ماجه'], ['Ахмад', 'Ahmad', 'أحمد'], ['аль-Хаким', 'al-Hakim', 'الحاكم'], ['Ибн ас-Сунни', 'Ibn as-Sunni', 'ابن السني'], ['Коран', 'Quran', 'القرآن'], ['аль-Бухари', 'al-Bukhari', 'البخاري'], ['Муслим', 'Muslim', 'مسلم'], ['Малик', 'Malik', 'مالك'], ['ад-Дарими', 'ad-Darimi', 'الدارمي'], ['Ибн Хиббан', 'Ibn Hibban', 'ابن حبان'], ['ат-Табарани', 'at-Tabarani', 'الطبراني'], ['«Амаль аль-йаум валь-лейля»', '“ʿAmal al-Yawm wal-Laylah”', '«عمل اليوم والليلة»']];
  const SRC = s => { if (L === 'ru') return s; const k = IDX[L]; let o = s; BOOKS.forEach(b => { o = o.split(b[0]).join(b[k]); }); return L === 'ar' ? o.replace(/; /g, '؛ ').replace(/, (\d)/g, '، $1') : o; };

  function ext() { if (!ext.d && AF.I18N_EXTRA) { ext.d = 1; AF.I18N_EXTRA.forEach(r => { D[r[0]] = r; }); } }
  function T(s) {
    if (L === 'ru' || s == null) return s;
    ext();
    const r = D[s]; if (r) return r[IDX[L]];
    return s;
  }
  /* перевод строки с учётом знаков по краям («‹ Назад», «Далее ›», «▶ Послушать», «Сейчас:») */
  function TX(s) {
    if (L === 'ru' || !/[А-Яа-яЁё]/.test(s)) return null;
    const m = /^(\s*)(.*?)(\s*)$/s.exec(s); const core = m[2];
    let out = full(core);
    if (out == null) {
      const p = /^([‹▶✓·\s]*)(.*?)([\s.:…›✓]*)$/s.exec(core);
      if (p && p[2] !== core) { const o2 = full(p[2]); if (o2 != null) out = p[1] + o2 + p[3]; }
    }
    return out == null ? null : m[1] + out + m[3];
  }
  function full(s) {
    ext();
    const r = D[s]; if (r) return r[IDX[L]];
    for (const [re, f] of RX) { const m = re.exec(s); if (m) { const o = f(m); const v = o && o[L]; if (v && !/[А-Яа-яЁё]/.test(v)) return v; } }
    return null;
  }
  const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
  function tr(root) {
    if (L === 'ru' || !root) return;
    if (root.nodeType === 3) { const v = TX(root.nodeValue); if (v != null && v !== root.nodeValue) root.nodeValue = v; return; }
    if (root.nodeType !== 1) return;
    if (root.closest && root.closest('[data-noi18n]')) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = root;
    do {
      if (n.nodeType === 3) { const v = TX(n.nodeValue); if (v != null && v !== n.nodeValue) n.nodeValue = v; }
      else {
        if (n.hasAttribute && n.hasAttribute('data-noi18n')) { /* пропустить поддерево */ let nx = n.nextSibling, p = n; while (!nx && p && p !== root) { p = p.parentNode; nx = p && p.nextSibling; } if (!nx || (p === root)) break; w.currentNode = nx; n = nx; continue; }
        for (const a of ATTRS) { const v0 = n.getAttribute && n.getAttribute(a); if (v0) { const v = TX(v0); if (v != null && v !== v0) n.setAttribute(a, v); } }
        if (n.tagName === 'OPTION') { const v = TX(n.textContent); if (v != null) n.textContent = v; }
      }
      n = w.nextNode();
    } while (n);
  }
  const LAT = { 'а': 'a', 'б': 'b', 'в': 'w', 'г': 'gh', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '', 'ы': 'i', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya' };
  function lat(s) {
    if (!s) return s;
    return s.replace(/дж/gi, m => m[0] === 'Д' ? 'J' : 'j').replace(/кы/g, 'qi').replace(/ля/g, 'la').replace(/Ля/g, 'La').replace(/Лю/g, 'Lu').replace(/лю/g, 'lu').replace(/ль/g, 'l').replace(/([аеиоуыэюя])й/g, '$1y')
      .replace(/[А-Яа-яЁё]/g, c => { const lo = c.toLowerCase(), v = LAT[lo]; if (v == null) return c; return c === lo ? v : v.charAt(0).toUpperCase() + v.slice(1); })
      .replace(/Llyah/g, 'llah').replace(/llyah/g, 'llah').replace(/lyah/g, 'lah');
  }
  AF.lat = lat;
  AF.t = T; AF.tx = s => TX(s) || T(s); AF.tr = tr; AF.SRC = SRC;
  AF.setLang = l => { try { localStorage.setItem('af.lang', JSON.stringify(l)); } catch (e) {} location.reload(); };
  if (L !== 'ru') {
    const mo = new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') tr(m.target); else m.addedNodes.forEach(tr); if (m.type === 'attributes') tr(m.target); } });
    const start = () => { tr(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
    document.title = L === 'ar' ? 'الفرقان' : 'Al-Furqan';
  }
})();
