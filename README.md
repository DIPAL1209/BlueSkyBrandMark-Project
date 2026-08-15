# Final project — single page + recorded video access

Ye pura ek chhota Next.js project hai. Do pages hain:
- `/` — register + payment page (yahi tumhari poori site hai ab)
- `/watch` — seminar khatam hone ke baad recorded video dekhne ka page

---

## Part 1 — Purane project se ye files DELETE karo

Agar tumhare paas pehle wali landing page thi (Hero, Gallery, Learn,
Rewards, Pricing, Host, Footer wagera), unhe hata do:

- `Hero.tsx`
- `Gallery.tsx`
- `Reveal.tsx` (agar sirf un animations ke liye tha)
- `RegisterForm.tsx` (agar alag file thi)
- Apne purane `app/page.tsx` mein se `Learn`, `Rewards`, `Pricing`,
  `Host`, `Footer` functions

`Logo.tsx` aur `bluesky.png` rakh lena, wo naye page mein bhi use ho
raha hai.

## Part 2 — Ye naya project structure daal do

```
app/page.tsx                    → naya home page (register/payment)
app/watch/page.tsx               → recorded video wala page
app/api/create-order/route.ts
app/api/verify-payment/route.ts
app/api/check-access/route.ts
lib/firebaseAdmin.ts
lib/razorpay.ts
```

Apne project ke root mein `app` aur `lib` folders ke andar ye files
merge/replace kar do.

---

## Setup steps (payment wala part same hai)

```
npm install razorpay firebase-admin
```

`.env.local.example` ko `.env.local` bana ke apni Razorpay + Firebase +
WhatsApp values daalo. (Pehle wali README mein detail steps hain agar
bhool gaye ho — Razorpay dashboard se keys, Firebase service account se
credentials, WhatsApp group se invite link.)

---

## Recorded video system kaise use karna hai (seminar ke baad)

Client khud video link update kar sakta hai `/admin` page se — tumhe
Firebase console touch nahi karna padega har baar.

### Seminar khatam hone ke baad, client ye karega:
1. Recording YouTube pe **Unlisted** upload karega
2. `yoursite.com/admin` page kholega
3. Password daalega (jo tumne `.env.local` mein `ADMIN_PASSWORD` set
   kiya hai — ye client ko ek baar bata dena, WhatsApp/call pe)
4. YouTube ka poora link ya sirf video ID paste karke **Save** dabayega
5. Bas — turant `/watch` page pe wahi video dikhne lagega

### Phir client WhatsApp group mein ye karega:
`yoursite.com/watch` ka link share karega — **YouTube ka link nahi**.
Agar YouTube ka raw link share hua, toh koi bhi bina email-check ke
video khol lega, poora gating bypass ho jayega. Isliye client ko clearly
bata dena: hamesha `/watch` link hi share karna hai, seedha YouTube link
kabhi nahi.

### Ye kaam kaise karta hai
User `/watch` page pe apna wahi email daalta hai jo usne register karte
waqt diya tha. Backend Firestore mein check karta hai ki us email se
successful payment hui thi ya nahi — match mile to hi video dikhta hai,
warna error aata hai. Isliye seedha YouTube link share karne se better
hai, kyunki YouTube link kisi ko bhi forward ho sakta hai lekin
`/watch` page email match kiye bina kuch nahi dikhayega.

**Note:** Ye check email pe based hai, 100% foolproof nahi hai (koi
apna registered email doosre ko bata sakta hai) — lekin casual sharing
rokne ke liye kaafi hai. Agar zyada strict chahiye (jaise ek email sirf
ek hi baar access kare), bata dena, wo bhi add kar sakte hain.
