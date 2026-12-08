# Prove Mind — پلتفرم سلامت و تندرستی سالمندان

وب‌اپلیکیشن (PWA) جامع برای ارتقای سلامت روان، پایش خلق‌وخو، تمرینات شناختی و تغذیه سالمندان. این پروژه با **Django REST Framework** در بک‌اند و **React + Tailwind CSS** در فرانت‌اند پیاده‌سازی شده است.

---

## امکانات و ماژول‌ها

- **احراز هویت و پروفایل سلامت (`accounts`)**:
  - ثبت‌نام و ورود با شماره تماس و توکن JWT (با پشتیبانی از Refresh Token Rotation و Blacklist).
  - پروفایل سلامت (سن، جنسیت، گروه خونی، بیماری‌های زمینه‌ای، حساسیت‌ها و تنظیم اندازه فونت).
  - مدیریت مخاطبین اضطراری و پایش وضعیت فعالیت‌های کلیدی کاربر (`UserEngagementStatus`).
- **پایش خلق‌وخو و افکار (`mood`)**:
  - ثبت حال روزانه (نمره حال، کیفیت خواب، سطح انرژی و اضطراب)، ثبت افکار و نمایش آمار و تقویم.
- **آزمون‌های روان‌شناسی (`psychological`)**:
  - اجرای آزمون‌های استاندارد (از جمله GDS)، ثبت پاسخ‌ها، محاسبه امتیاز و نمایش تفسیر نتایج.
- **بازی‌های شناختی (`games`)**:
  - بازی ۲۰۴۸، ثبت بهترین امتیاز کاربر و جدول رده‌بندی (Leaderboard).
- **مقالات آموزشی (`articles`)**:
  - دسته‌بندی، برچسب‌گذاری، جستجو، مقالات ویژه و ذخیره مقالات (Bookmark).
- **تغذیه و رژیم غذایی (`diet`)**:
  - برنامه‌های غذایی، مقالات تغذیه و پیشنهادهای شخصی‌سازی‌شده.
- **خاطره‌پردازی و نوستالژی (`reminiscence`)**:
  - ثبت خاطرات شخصی و مدیریت پلی‌لیست‌ها و محتوای نوستالژیک.

---

## پشته فناوری (Tech Stack)

- **بک‌اند**: Python، Django `6.0.7`، Django REST Framework `3.17.1`، SimpleJWT `5.5.1`، PostgreSQL / SQLite، Gunicorn
- **فرانت‌اند**: React `19`، React Router `7`، Tailwind CSS `3`، Axios، Chart.js، Jalaali-js، Lucide React، PWA (Service Worker & Manifest)

---

## ساختار پروژه

```text
elder/
├── accounts/          # احراز هویت، پروفایل سلامت، مخاطبین اضطراری و وضعیت فعالیت
├── articles/          # مقالات، دسته‌بندی‌ها، نویسندگان و بوکمارک
├── backend/           # تنظیمات اصلی جنگو (settings, urls, wsgi, asgi)
├── diet/              # برنامه‌ها و مقالات تغذیه
├── games/             # بازی ۲۰۴۸ و جدول رده‌بندی
├── mood/              # ثبت حال روزانه، افکار و آمار خلقی
├── psychological/     # آزمون‌های روان‌شناسی و نتایج
├── reminiscence/      # خاطرات شخصی و محتوای نوستالژیک
├── frontend/          # اپلیکیشن React (PWA)
│   ├── public/
│   └── src/
│       ├── component/ # کامپوننت‌های مشترک و محافظت از مسیرها
│       ├── Pages/     # صفحات اصلی برنامه
│       ├── Services/  # لایه ارتباط با API و مدیریت JWT
│       └── utils/     # توابع کمکی (تاریخ شمسی، منطق ۲۰۴۸ و ...)
├── .env.example       # نمونه متغیرهای محیطی بک‌اند
├── requirements.txt   # وابستگی‌های پایتون
└── manage.py
```

---

## پیش‌نیازها

- Python 3.12+
- Node.js 18+ و npm
- PostgreSQL (اختیاری — برای توسعه محلی می‌توانید از SQLite استفاده کنید)

---

## راه‌اندازی در محیط توسعه (Development)

### ۱. راه‌اندازی بک‌اند (Django)

```bash
# ساخت و فعال‌سازی محیط مجازی
python -m venv venv
# در ویندوز (PowerShell):
.\venv\Scripts\Activate.ps1
# در لینوکس/مک:
# source venv/bin/activate

# نصب وابستگی‌ها
pip install -r requirements.txt

# اجرای مایگریشن‌ها
python manage.py migrate

# ساخت کاربر ادمین (اختیاری)
python manage.py createsuperuser

# اجرای سرور توسعه
python manage.py runserver
```

> به صورت پیش‌فرض در حالت `DJANGO_DEBUG=true`، دیتابیس روی SQLite (`db.sqlite3`) تنظیم شده است.

### ۲. راه‌اندازی فرانت‌اند (React)

```bash
cd frontend
npm install
npm start
```

اپلیکیشن فرانت‌اند روی `http://localhost:3000` اجرا می‌شود و برای ارتباط با بک‌اند از مسیر `/api` (یا مقدار `REACT_APP_API_URL`) استفاده می‌کند.

---

## متغیرهای محیطی (Environment Variables)

برای تنظیمات محیط پروداکشن یا سفارشی‌سازی، فایل `.env.example` در ریشه پروژه و `frontend/.env.example` را بررسی کنید:

- **بک‌اند (`.env.example`)**:
  - `DJANGO_SECRET_KEY`: کلید مخفی جنگو (در حالت `DJANGO_DEBUG=false` الزامی و حداقل ۵۰ کاراکتر).
  - `DJANGO_DEBUG`: مقدار `true` برای توسعه و `false` برای پروداکشن.
  - `DJANGO_ALLOWED_HOSTS`، `DJANGO_CORS_ALLOWED_ORIGINS`، `DJANGO_CSRF_TRUSTED_ORIGINS`: دامنه‌های مجاز.
  - `DJANGO_DATABASE_ENGINE`: مقدار `sqlite` یا `postgresql` همراه با `POSTGRES_DB`، `POSTGRES_USER`، `POSTGRES_PASSWORD`، `POSTGRES_HOST`، `POSTGRES_PORT`.
  - `JWT_ACCESS_MINUTES`، `JWT_REFRESH_DAYS`: طول عمر توکن‌های JWT.
  - `AUTH_LOGIN_THROTTLE_RATE`، `AUTH_REGISTER_THROTTLE_RATE`: محدودیت نرخ درخواست ورود و ثبت‌نام.
- **فرانت‌اند (`frontend/.env.example`)**:
  - `REACT_APP_API_URL`: در صورت هم‌دامنه بودن فرانت و بک‌اند خالی بگذارید تا از `/api` استفاده شود؛ در غیر این صورت آدرس کامل API را وارد کنید.

---

## تست و بررسی کیفیت کد

### تست‌های بک‌اند
```bash
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test
```

### بررسی کد و بیلد فرانت‌اند
```bash
cd frontend
npm run lint
npm run build
```

---

## مسیرهای اصلی API

تمامی اندپوینت‌ها زیر پیشوند `/api/` قرار دارند:

| ماژول | مسیر پایه | توضیح |
| :--- | :--- | :--- |
| احراز هویت و پروفایل | `/api/accounts/` | ثبت‌نام، ورود، خروج، رفرش توکن، پروفایل سلامت، مخاطبین اضطراری |
| حالات روحی | `/api/mood/` | ثبت حال، آمار، تقویم، ثبت افکار، خلاصه هفتگی |
| آزمون‌های روان‌شناسی | `/api/psychological/` | لیست آزمون‌ها، ثبت پاسخ و مشاهده نتایج |
| بازی‌ها | `/api/games/` | ثبت امتیاز ۲۰۴۸ و جدول رده‌بندی |
| مقالات | `/api/articles/` | لیست مقالات، دسته‌بندی‌ها، نویسندگان، بوکمارک‌ها |
| تغذیه | `/api/diet/` | برنامه‌های غذایی، مقالات تغذیه و بوکمارک‌ها |
| خاطره‌پردازی | `/api/reminiscence/` | خاطرات شخصی، پلی‌لیست‌ها و محتوای نوستالژیک |
| پنل مدیریت | `/admin/` | پنل ادمین جنگو |
