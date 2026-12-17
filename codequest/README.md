# CodeQuest 🍋

منصة تعليم برمجة تفاعلية — 48 مستوى — Next.js 14 + Firebase + **Google Gemini**

---

## 1) تشغيل محلي

```bash
npm install
cp .env.example .env.local
# املأ المفاتيح في .env.local
npm run dev
```

بدون مفاتيح Firebase الموقع يشتغل في **وضع تجريبي** (تقدم محلي).

---

## 2) إعداد Firebase

1. [Firebase Console](https://console.firebase.google.com) → **Add project**
2. **Authentication** → فعّل **Email/Password** و **Google**
3. **Firestore** → Create database → الصق قواعد `firestore.rules` → Publish
4. Project Settings → Your apps → Web → انسخ القيم:

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

5. Authentication → Settings → **Authorized domains** → أضف `localhost` ودومين Vercel

---

## 3) إعداد Gemini (كودو)

1. ادخل [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. **Create API key** → انسخ المفتاح
3. حطه كمتغير بيئة (مش في الكود):

| المكان | الاسم | القيمة |
|--------|------|--------|
| `.env.local` | `GEMINI_API_KEY` | مفتاحك |
| Vercel → Environment Variables | `GEMINI_API_KEY` | مفتاحك |

اختياري: `GEMINI_MODEL=gemini-2.0-flash` (أو `gemini-1.5-flash`)

الـ API Route يقرأ المفتاح من السيرفر فقط — مش بيتعرض للمتصفح.

---

## 4) رفع على GitHub

```bash
git init
git add .
git commit -m "CodeQuest ready"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/codequest.git
git push -u origin main
```

تأكد إن `.env.local` مش بيترفع (محمي في `.gitignore`).

---

## 5) النشر على Vercel

1. [vercel.com](https://vercel.com) → Import الريبو
2. **Environment Variables** — أضف:

```
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
GEMINI_API_KEY
```

3. Deploy
4. Firebase → Authorized domains → أضف `*.vercel.app`

---

## المحتوى: 48 مستوى

| المسار | المستويات |
|--------|-----------|
| Python + CSS | 18 |
| JavaScript + HTML | 15 |
| C++ + Java | 15 |

---

## أمان

- `GEMINI_API_KEY` سيرفر فقط (من غير `NEXT_PUBLIC_`)
- حماية البيانات من Firestore Rules
- `.env*` متترفعش على GitHub
