# ممیزی امنیتی FriendQuiz / Supabase

**تاریخ:** ۲۹ دسامبر ۲۰۲۶  
**دامنهٔ ممیزی:** بررسی خواندنی Production و Staging؛ یک GRANT حداقلی فقط روی Staging اجرا شد.  
**Production:** `klmbahwnrrnraxftfkhk`  
**Staging:** `vipafvppffcdrpooejbm`

## نتیجهٔ کلی

هیچ تغییر ساختاری یا داده‌ای روی Supabase Production انجام نشد. هیچ جدول، Policy، تابع RPC، Secret، Auth user، Storage object یا Edge Function در Production تغییر نکرد.

## Auth و Password Security

- وضعیت Leaked Password Protection در تنظیمات Production غیرفعال است.
- پلن سازمان/پروژه Free است.
- مستند رسمی Supabase می‌گوید Leaked Password Protection فقط در Pro و بالاتر موجود است: [Password security](https://supabase.com/docs/guides/auth/password-security).
- جدول امکانات پلن نیز این قابلیت را برای Free در دسترس نمی‌داند: [Supabase pricing](https://supabase.com/pricing).
- قابلیت فعال نشد؛ ارتقای پولی انجام نشد؛ سایر Password Policyها دست‌نخورده باقی ماندند.
- تنظیمات دقیق طول/ترکیب رمز در این مأموریت تغییر داده نشدند.

## جدول نظرات

### وضعیت قبل از Staging test
`public.friendquiz_reviews`:
- RLS فعال است.
- Policyهای RLS، خواندن Approvedها را برای anon/auth محدود می‌کنند.
- درج نظر برای کاربر احرازشده با `user_id = auth.uid()` و وضعیت Pending تعریف شده است.
- مجوزهای SQL لازم برای API در وضعیت اولیه اعطا نشده بودند؛ بنابراین RLS به‌تنهایی برای عملیات REST کافی نبود.

### اصلاح حداقلی
Migration ثبت‌شده در Branch:
`supabase/migrations/20261229_friendquiz_reviews_api_grants.sql`

محتوا:
- `SELECT` برای `anon` و `authenticated`
- `INSERT` فقط برای `authenticated`
- بدون INSERT برای anon
- بدون UPDATE/DELETE برای authenticated

این GRANTها فقط روی Staging اجرا شدند و تأیید شد:
- anon SELECT = true
- authenticated SELECT = true
- authenticated INSERT = true
- anon INSERT = false
- authenticated UPDATE = false
- authenticated DELETE = false

Production دست‌نخورده است. انتقال Migration به Production نیازمند بازبینی مجزا و اجرای کنترل‌شده است.

## RPC و SECURITY DEFINER

توابع بررسی‌شده:
- `get_fq_coin_leaderboard()`
- `collect_fq_coin()`
- `collect_fq_coins(integer)`
- `get_my_fq_coin_balance()`
- `has_friendquiz_review()`

یافته‌ها:
- `search_path` در توابع ممیزی‌شده خالی تنظیم شده است.
- ارجاع به جدول‌ها با نام Schema-qualified انجام می‌شود.
- SQL پویا/ساخت رشتهٔ SQL برای اجرای دلخواه در توابع بررسی‌شده مشاهده نشد.
- Leaderboard عمداً برای anon و authenticated قابل اجراست؛ خروجی به رتبه، نام نمایشی، تعداد سکه و پرچم «خود کاربر» محدود است.
- توابع جمع‌آوری سکه، کاربر احرازشده را به `auth.uid()` محدود می‌کنند.
- محدودیت cooldown و سقف روزانهٔ ۵۰۰ سکه در منطق موجود بررسی شد.
- ورودی batch در بازهٔ ۱ تا ۵۰۰ کنترل می‌شود.
- موجودی خصوصی به کاربر خودش محدود است.
- `has_friendquiz_review()` صرفاً وجود نظر کاربر احرازشدهٔ جاری را بررسی می‌کند.

هشدارهای SECURITY DEFINER در Advisor به‌تنهایی اثبات آسیب‌پذیری نیستند؛ این توابع برای دسترسی محدود به جدول‌های دارای RLS و بدون مجوز مستقیم استفاده شده‌اند. بدون طراحی جایگزین و تست Staging، مجوز آن‌ها لغو نشد.

## جدول‌های RLS-only

- `public.fq_coin_scores`: RLS فعال، بدون Policy مستقیم؛ منطق دسترسی از RPC کنترل‌شده انجام می‌شود.
- `public.fq_helper_rate_limits`: RLS فعال، بدون Policy مستقیم؛ دسترسی مستقیم از API باز نشده است.

به این جدول‌ها Policy عمومی اضافه نشد.

## Storage و Edge Functions

- Bucket آواتار عمومی است، اما Policyهای مسیر فایل برای مالکیت کاربر تعریف شده‌اند؛ سیاست موجود تغییر نکرد.
- Edge Function مربوط به FQ Helper فعال باقی ماند؛ AI mode در فرانت‌اند غیرفعال است و در این مأموریت فعال نشد.
- هیچ کلید Service Role به فرانت‌اند یا مستندات اضافه نشد.



## بازبینی مجدد Supabase Advisors — ۳۰ دسامبر ۲۰۲۶

پس از اجرای تغییرات روی Staging، ابزار Issues/Advisors برای هر دو پروژه به‌صورت خواندنی اجرا شد:

### Staging
- ۱ هشدار برای اجرای عمومی `get_fq_coin_leaderboard()` به‌صورت `SECURITY DEFINER`؛ این RPC عمداً برای جدول رتبه‌بندی عمومی و فقط با خروجی نام نمایشی/امتیاز/رتبه طراحی شده است.
- ۵ مورد برای اجرا توسط `authenticated` شامل leaderboard، دو تابع collect، دریافت موجودی شخصی و بررسی نظر. مجوزها با توجه به نیاز عملی محصول حفظ شدند؛ تست نوشتن با حساب staging هنوز اجرا نشده است.
- دو هشدار اطلاعاتی RLS-enabled/no-policy مربوط به `fq_coin_scores` و `fq_helper_rate_limits`؛ دسترسی مستقیم عمداً با GRANT/RPC محدود شده است.
- سه unused-index warning در شاخص‌های draft orders/answers و approved reviews. به دلیل صفر بودن داده و نداشتن شواهد مصرف، هیچ شاخصی حذف نشد.
- Security, performance و health checks از سمت Advisor پاسخ‌گو بودند.

### Production
- همان ۶ هشدار مربوط به توابع Leaderboard و FQ Coin/Review و دو مورد RLS-only دیده شدند.
- Leaked Password Protection همچنان غیرفعال است و Advisor آن را Warning گزارش می‌کند؛ پلن و تنظیمات تغییری نکردند.
- فقط گزارش Advisor خوانده شد؛ هیچ Migration، SQL تغییر‌دهنده، تنظیم Auth یا عملیات داده‌ای روی Production اجرا نشد.

**نکته:** هشدار Advisor به‌تنهایی اثبات exploit نیست. در این مورد، مجوزهای RPCهای عمداً قابل‌دسترسی و جدول‌های فقط-RPC با RLS روشن باید همراه با تعریف تابع، شرط `auth.uid()`، `search_path = ''` و نبود مجوز جدول مستقیم ارزیابی شوند. لغو EXECUTE بدون طراحی جایگزین می‌تواند رتبه‌بندی یا ثبت امتیاز حساب را خراب کند.


### مقایسهٔ ACL دقیق پنج RPC بین Production و Staging

در ۳۰ دسامبر ۲۰۲۶، ACL خود توابع با `aclexplode` و قابلیت `has_function_privilege` فقط‌خواندنی مقایسه شد:

| تابع | anon | authenticated | service_role در Production | service_role در Staging |
|---|---:|---:|---:|---:|
| `collect_fq_coin()` | رد | مجاز | رد | مجاز |
| `collect_fq_coins(integer)` | رد | مجاز | رد | مجاز |
| `get_fq_coin_leaderboard()` | مجاز | مجاز | رد | مجاز |
| `get_my_fq_coin_balance()` | رد | مجاز | رد | مجاز |
| `has_friendquiz_review()` | رد | مجاز | رد | مجاز |

- در هر دو محیط، نقش‌های `anon` و `authenticated` برای همین پنج تابع مطابق نیاز فعلی محصول هستند؛ جدول فوق خروجی مستقل ACL تابع است، نه دسترسی مستقیم به جدول.
- تفاوت محیطی: ACL توابع در Staging، `EXECUTE` را به `service_role` نیز می‌دهد؛ در Production این GRANT وجود ندارد. این تفاوت روی Production اصلاح نشد و در Staging نیز تغییر داده نشد.
- `service_role` یک نقش بسیار قدرتمند و سمت‌سرور است؛ این یافته نشانهٔ افشای کلید یا دسترسی مستقیم کاربر عادی نیست. بااین‌حال، اصل حداقل‌سازی دسترسی اقتضا می‌کند علت اختلاف هنگام آماده‌سازی Migration نهایی بررسی شود.
- توابع وابسته به `auth.uid()` بدون زمینهٔ هویت کاربر همچنان به شرط احراز هویت داخل تابع برخورد می‌کنند؛ وجود GRANT برای `service_role` به‌تنهایی مجوز جعل هویت کاربر نیست.
- تصمیم اصلاح ACL عمداً به مرحلهٔ بازبینی Migration و تست Staging موکول شد؛ هیچ `REVOKE` یا `GRANT` جدیدی اجرا نشد.

## نقشهٔ وابستگی‌های حذف حساب — بررسی فقط‌خواندنی Staging

**محیط بررسی‌شده:** پروژهٔ `friendquiz-staging` در EU-West؛ فقط متادیتای Schema، Foreign Keyها، Policyها و تنظیمات Bucket خوانده شدند. هیچ ردیف کاربری یا محتوای حساب خوانده، درج، ویرایش یا حذف نشد.

### وابستگی‌های Auth

- `public.custom_quiz_orders.owner_id` به `auth.users.id` با `ON DELETE CASCADE` متصل است. سؤال‌ها، گزینه‌ها و پاسخ‌های آزمون نیز با زنجیرهٔ Foreign Key حذف می‌شوند.
- `public.fq_coin_scores.user_id` با `ON DELETE CASCADE` به Auth متصل است؛ موجودی مجازی حساب همراه حساب حذف می‌شود.
- `public.friendquiz_reviews.user_id` با `ON DELETE SET NULL` متصل است. حذف Auth فقط شناسهٔ مالک را جدا می‌کند؛ **نام نمایشی، متن نظر و امتیاز در جدول باقی می‌مانند**. بنابراین این رفتار به‌تنهایی حذف یا ناشناس‌سازی کامل نظر نیست و باید هنگام رسیدگی به درخواست مشخص شود.
- جداول Auth مانند `identities`، `sessions`، `mfa_factors`، `oauth_consents` و موارد مشابه Foreign Keyهای داخلی دارند؛ بیشتر آن‌ها با حذف Auth cascade می‌شوند.
- `public.fq_helper_rate_limits` با `visitor_hash` کلیدگذاری می‌شود و Foreign Key به کاربر ندارد؛ پاک‌سازی آن با حذف حساب به‌صورت خودکار انجام نمی‌شود.

### آواتار و Storage

- Bucket `avatars` عمومی است؛ محدودیت فعلی آن ۲ مگابایت و نوع مجاز `image/webp` است.
- مسیر آواتار کاربر از الگوی `<user-id>/avatar.webp` پیروی می‌کند.
- بررسی Foreign Keyهای `storage.objects` در Staging، هیچ وابستگی مستقیم به `auth.users` نشان نداد. بنابراین حذف Auth را نباید معادل حذف فایل آواتار فرض کرد.
- Policyهای فعلی برای INSERT/SELECT/UPDATE آواتار خود کاربر هستند و Policy حذف برای کاربر وجود ندارد. حذف فایل باید از مسیر سمت سرور و با کنترل مالکیت انجام شود؛ Service Role نباید به مرورگر ارسال شود.

### روند امن پیشنهادی — هنوز پیاده‌سازی نشده

1. درخواست از مسیر تماس رسمی درج‌شده در سیاست حریم خصوصی دریافت شود؛ کاربر نباید رمز، کد یک‌بارمصرف یا کد بازیابی را ارسال کند.
2. مالکیت حساب از طریق سازوکار امن و مستقل تأیید شود؛ نام نمایشی به‌تنهایی احراز هویت نیست.
3. سرویس سمت سرور با شناسهٔ کاربرِ تأییدشده، وابستگی‌ها را بررسی کند و فایل آواتار متعلق به همان حساب را از Storage حذف کند.
4. دربارهٔ نظرهای تأییدشده تصمیم روشن ثبت شود: حذف متن/نظر یا ناشناس‌سازی آن؛ `ON DELETE SET NULL` فقط `user_id` را جدا می‌کند.
5. نشست‌ها و توکن‌های فعال در طراحی لحاظ شوند. حذف Auth به‌تنهایی تضمین نمی‌کند تمام JWTهای صادرشده همان لحظه بی‌اعتبار شوند؛ TTL و لغو نشست باید جداگانه بررسی شوند.
6. فقط پس از تأیید نهایی صاحب حساب و کنترل وابستگی‌ها، حذف Auth از Admin API سمت سرور انجام شود. عملیات با گزارش حداقلی و بدون ثبت دادهٔ حساس ثبت شود.
7. همهٔ سناریوها ابتدا روی Staging و با حساب آزمایشی اختصاصی آزمایش شوند.

**وضعیت:** بررسی ساختار Staging تکمیل شد؛ API حذف، Edge Function، فرم حذف در پروفایل و آزمون حذف حساب هنوز ایجاد نشده‌اند. هیچ حذف حسابی روی Production یا Staging انجام نشده است.

## توصیه‌های باقی‌مانده

1. قبل از اعمال GRANT نظرات روی Production، PR و Migration توسط مالک بازبینی شود.
2. تست Auth/RPC/Review/FQ Coin با حساب آزمایشی اختصاصی Staging انجام شود.
3. هشدارهای Advisor پس از تست مجدداً ارزیابی شوند؛ توابع عمومی Leaderboard یا جدول‌های RPC-only بی‌دلیل باز نشوند.
4. Leaked Password Protection در پلن فعلی قابل فعال‌سازی نیست؛ برای رفع کامل، نیاز به تصمیم جداگانه دربارهٔ پلن وجود دارد و در این مأموریت هیچ هزینه‌ای تأیید یا پرداخت نشده است.
