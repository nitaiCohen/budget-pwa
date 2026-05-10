# Budget PWA 💰

אפליקציית מעקב תקציב — React + Supabase + Vercel
עובדת כאפליקציה מלאה על אייפון (PWA).

---

## שלב 1 — Supabase (מסד נתונים בענן)

1. כנס ל-[supabase.com](https://supabase.com) → **Start your project** (חינמי)
2. צור פרויקט חדש (שם, סיסמה, region: Frankfurt)
3. לאחר יצירת הפרויקט → לחץ **SQL Editor** בתפריט הצד
4. הכנס את כל התוכן מ-`supabase_schema.sql` → לחץ **Run**
5. עבור ל-**Project Settings → API**:
   - העתק את `Project URL` → זהו `VITE_SUPABASE_URL`
   - העתק את `anon public` key → זהו `VITE_SUPABASE_ANON_KEY`

---

## שלב 2 — GitHub

1. צור חשבון ב-[github.com](https://github.com)
2. לחץ **New repository** → שם: `budget-pwa` → Public → Create
3. העלה את כל קבצי הפרויקט (גרור לחלון)

---

## שלב 3 — Vercel (אחסון חינמי)

1. כנס ל-[vercel.com](https://vercel.com) → התחבר עם GitHub
2. לחץ **Add New Project** → בחר `budget-pwa`
3. לחץ **Environment Variables** — הוסף:
   - `VITE_SUPABASE_URL` = הכתובת מסופאבייס
   - `VITE_SUPABASE_ANON_KEY` = המפתח מסופאבייס
4. לחץ **Deploy** — אחרי דקה האתר עולה!
5. תקבל קישור כמו `budget-pwa.vercel.app`

---

## שלב 4 — התקנה כאפליקציה באייפון

1. פתח את הקישור מ-Vercel **ב-Safari** (חשוב!)
2. לחץ על כפתור השיתוף ⎙
3. "הוסף למסך הבית"
4. "הוסף"

**זהו!** האפליקציה מותקנת ✓

---

## פיצ'רים

- ✅ מחזור חודשי לפי יום משכורת
- ✅ קטגוריות עם תקציב והתראות
- ✅ הזנת משכורת + חישוב כסף פנוי
- ✅ היסטוריה עם פירוט לפי קטגוריה
- ✅ התראות דפדפן (Web Push)
- ✅ PWA — עובד כמו אפליקציה מלאה
- ✅ מסד נתונים בענן (Supabase)
