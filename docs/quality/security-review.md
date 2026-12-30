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

## توصیه‌های باقی‌مانده

1. قبل از اعمال GRANT نظرات روی Production، PR و Migration توسط مالک بازبینی شود.
2. تست Auth/RPC/Review/FQ Coin با حساب آزمایشی اختصاصی Staging انجام شود.
3. هشدارهای Advisor پس از تست مجدداً ارزیابی شوند؛ توابع عمومی Leaderboard یا جدول‌های RPC-only بی‌دلیل باز نشوند.
4. Leaked Password Protection در پلن فعلی قابل فعال‌سازی نیست؛ برای رفع کامل، نیاز به تصمیم جداگانه دربارهٔ پلن وجود دارد و در این مأموریت هیچ هزینه‌ای تأیید یا پرداخت نشده است.
