CREATE TABLE "HomeArticle" (
  "slot" INTEGER PRIMARY KEY CHECK ("slot" BETWEEN 1 AND 3),
  "titleFa" TEXT NOT NULL,
  "titleEn" TEXT NOT NULL,
  "summaryFa" TEXT NOT NULL,
  "summaryEn" TEXT NOT NULL,
  "bodyFa" TEXT NOT NULL,
  "bodyEn" TEXT NOT NULL,
  "imagePath" TEXT,
  "revision" INTEGER NOT NULL DEFAULT 1
);
ALTER TABLE "HomeArticle" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON "HomeArticle" FROM anon, authenticated;

INSERT INTO "HomeArticle" ("slot","titleFa","titleEn","summaryFa","summaryEn","bodyFa","bodyEn") VALUES
(1,
  'هدفون یا ایرباد؟ سه آزمایش پیش از خرید',
  'Headphones or earbuds? Three tests before you buy',
  'یک آهنگ آشنا، یک پیام صوتی و عینکی که هر روز می‌زنی، بیشتر از جدول مشخصات به انتخابت کمک می‌کنند.',
  'Bring a familiar song, a voice note and your everyday glasses to your next listening test.',
  'فرض کن صبح در مترو موسیقی گوش می‌دی، ظهر جلسه داری و عصر پشت لپ‌تاپ فیلم می‌بینی. انتخاب بین هدفون دورگوشی و ایرباد رو از سخت‌ترین قسمت این روز شروع کن. اگر تماس‌های کاری مهم‌ترین بخش روزت هستن، اول از همه میکروفون رو امتحان کن.

## با صدای خودت شروع کن

با هر دو مدل از یک دوست بخواه چند ثانیه به حرف‌هات گوش بده. یک بار در اتاق ساکت و یک بار کنار پنجرهٔ باز صحبت کن. ازش بپرس آخر کدوم کلمه‌ها رو درست نشنیده. اگر به‌جای تماس، پیام صوتی می‌فرستی، اول مطمئن شو برنامه داره از میکروفون هدفون استفاده می‌کنه.

## یک دقیقه از یک آهنگ کافی است

قسمتی رو انتخاب کن که هم صدای خواننده داره و هم چند ساز هم‌زمان می‌نوازن. تنظیمات اکولایزر رو یکسان کن و بلندی صدا رو تا جایی که به گوشت شبیه میاد تنظیم کن. یک بار فقط صدای خواننده رو دنبال کن و بار دوم سعی کن خط بیس رو بشنوی. اگر برای شنیدن جزئیات مدام وسوسه می‌شی صدا رو بلندتر کنی، این رو یادداشت کن.

## چند دقیقه باهاش زندگی کن

هدفون رو با عینک خودت امتحان کن. آیا دستهٔ عینک زیر بالشتک فشار میاره؟ با ایرباد چند قدم راه برو و حرف بزن. اگر مدام جابه‌جا می‌شه، اندازهٔ سری رو عوض کن. ممکنه برای هر گوش به اندازهٔ متفاوتی نیاز داشته باشی.

آخر کار برای تماس، موسیقی و راحتی به هر مدل از پنج نمره بده. امتیاز کاری رو که هر روز بیشتر انجام می‌دی دو برابر کن. حالا انتخابت به برنامهٔ روزانه‌ات نزدیک‌تره.',
  'Imagine listening on the train, joining a call at lunch and watching a film on your laptop in the evening. Start your comparison with the part of that day that matters most. If colleagues need to hear every word, test the microphone first.

## Listen to your own voice

Call a friend with both pairs. Speak in a quiet room, then near an open window. Ask which words were hard to catch. If you send a voice note instead, check that the app is using the headset microphone.

## Take one minute of music

Pick a passage with a singer and several instruments playing together. Match the equalizer settings and adjust both pairs to a similar perceived volume. Follow just the voice on the first pass, then try to follow the bass line. Notice whether you keep reaching for the volume control to hear details.

## Try your usual routine

Wear your glasses under the headphones. Do the cushions press the frames against your temples? Walk and talk with the earbuds in. If they shift, try another tip size. Your ears may need different sizes.

Give each pair a score out of five for calls, music and comfort. Double the score for the activity that takes up most of your day. The result gives you a choice grounded in your own routine.'),
(2,
  'چطور روی یک میز کوچک جا باز کنیم؟',
  'Make room on a small desk',
  'با یک برگ کاغذ و چند جابه‌جایی ساده، برای لپ‌تاپ، ماوس و دفترت جا پیدا کن.',
  'Use a sheet of paper to plan a desk with room for a laptop, a mouse and a notebook.',
  'اگر برای باز کردن دفترت هر بار باید کیبورد رو روی لپ‌تاپ بذاری، قبل از خرید میز بزرگ‌تر این تمرین رو انجام بده. فقط یک برگ کاغذ، کمی چسب کاغذی و ده دقیقه وقت لازم داری.

## اول جای خالی رو مشخص کن

یک برگ کاغذ هم‌اندازهٔ دفتر بازت روی میز بذار. جایی رو انتخاب کن که معمولاً دستت برای نوشتن به اون سمت می‌ره. گوشه‌های کاغذ رو با چسب علامت بزن. حالا هر وسیله‌ای که همیشه توی این محدوده می‌ذاری، باید جای تازه‌ای پیدا کنه.

## میز رو در دو حالت بچین

اول حالت تایپ رو امتحان کن. لپ‌تاپ رو روبه‌روت بذار و با ماوس از یک گوشهٔ صفحه تا گوشهٔ دیگه حرکت کن. اگر ماوس به دفتر می‌خوره، کیبورد رو کمی جابه‌جا کن. اگر از کیبورد جدا استفاده می‌کنی، ببین پایهٔ لپ‌تاپ چقدر از عمق میز رو آزاد می‌کنه.

حالا یک جمله توی دفتر بنویس. برای این تغییر چند وسیله رو جابه‌جا کردی؟ هدف اینه که فقط با عقب بردن کیبورد یا کنار زدن ماوس بتونی شروع به نوشتن کنی.

## کابل‌ها رو آخر کار مرتب کن

شارژر رو وصل کن و لپ‌تاپ رو تا دورترین نقطه‌ای که موقع کار می‌بری حرکت بده. کمی از کابل رو برای همین حرکت آزاد بذار. ادامهٔ سیم رو با یک بست پارچه‌ای جمع کن و سر کابل رو نزدیک لبه‌ای نگه دار که معمولاً از اون سمت وصلش می‌کنی.

یک روز با این چیدمان کار کن. هر چیزی که دوباره وسط دفترت جا گرفت، احتمالاً به یک جای ثابت نزدیک‌تر نیاز داره.',
  'If opening a notebook means balancing your keyboard on the laptop, try this ten-minute exercise before buying a larger desk. You need a sheet of paper and a little masking tape.

## Reserve an empty space first

Put a sheet the size of your open notebook where your writing hand naturally lands. Mark the corners with tape. Anything that usually lives inside that rectangle needs a new home.

## Set up for two tasks

Start by typing. Center the laptop and move the pointer between opposite corners of the screen. If the mouse hits your notebook, shift the keyboard slightly. If you use an external keyboard, see how much desk depth a laptop stand would free up.

Now write a sentence on paper. Count how many things you moved. Aim for a layout where sliding the keyboard back or moving the mouse aside is enough.

## Route the cables last

Plug in the charger and move the laptop to the farthest position you use during the day. Leave enough slack for that movement. Gather the remaining cable with a fabric tie and keep the connector near the edge where you usually reach for it.

Work this way for a day. Anything that lands in the middle of your notebook again probably needs a permanent spot closer to hand.'),
(3,
  'با نور پنجره از یک فنجان عکس بگیر',
  'A cup, a window and your phone camera',
  'از یک سوژه سه عکس بگیر و ببین جابه‌جایی نور و دوربین چطور حس تصویر رو عوض می‌کنه.',
  'Photograph one subject three ways to see how light and camera position change the mood.',
  'یک فنجان ساده رو نزدیک پنجره بذار. لنز گوشی رو تمیز کن، فلاش رو خاموش کن و دوربین رو روی حالت معمولی بذار. قراره با سه عکس از همین فنجان، فرق جهت نور، ارتفاع دوربین و فاصلهٔ پس‌زمینه رو ببینی.

## عکس اول، نور از کنار

طوری بایست که پنجره سمت چپ یا راستت باشه. روی لبهٔ روشن فنجان بزن و اگر جزئیات لعابش دیده نمی‌شه، نوردهی رو کمی پایین بیار. به سایهٔ سمت دیگه نگاه کن. برای نرم‌تر شدنش یک کاغذ سفید رو بیرون کادر، روبه‌روی پنجره بگیر. فاصلهٔ کاغذ رو تغییر بده و تفاوت رو روی صفحه ببین.

## عکس دوم، هم‌ارتفاع فنجان

نور رو ثابت نگه دار و گوشی رو تا نزدیکی لبهٔ فنجان پایین بیار. حالا دسته و انحنای بدنه بیشتر دیده می‌شن. فنجان رو کمی بچرخون تا فضای خالی داخل دسته مشخص باشه. قبل از ثبت عکس، چهار گوشهٔ کادر رو برای پیدا کردن سیم، دستمال یا وسایل اضافه نگاه کن.

## عکس سوم، پس‌زمینهٔ دورتر

این بار فنجان رو از دیوار دور کن و دوربین رو هم به همون اندازه جابه‌جا کن تا اندازهٔ فنجان در کادر تقریباً ثابت بمونه. دوباره روی لبهٔ فنجان فوکوس کن. ببین جزئیات پشت سوژه چقدر به چشم میان.

سه عکس رو کنار هم بذار و قبل از ویرایش یکی رو انتخاب کن. اول به جایی نگاه کن که چشمت توی تصویر می‌ره. اگر اون نقطه فنجانه، به هدفت رسیدی.',
  'Place a plain cup near a window. Wipe the phone lens, turn off the flash and use the standard camera mode. Take three pictures to explore the direction of light, camera height and distance to the background.

## First shot, light from the side

Stand with the window to your left or right. Tap the bright rim of the cup. If the glaze loses its detail, lower the exposure slightly. Look at the shadow on the other side. Hold a sheet of white paper opposite the window, just outside the frame. Move it closer and watch the shadow change on the screen.

## Second shot, level with the cup

Keep the light in place and lower your phone toward the rim. The handle and the curve of the cup become more prominent. Rotate the cup until you can see the space inside the handle. Check all four corners of the frame for stray cables or napkins.

## Third shot, a more distant background

Move the cup away from the wall. Move your phone by the same amount so the cup stays roughly the same size in the frame. Focus on the rim again and see how much attention the background demands.

Compare the three pictures before editing. Notice where your eye goes first. If you land on the cup, the composition is doing its job.');
