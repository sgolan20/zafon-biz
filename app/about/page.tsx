import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin, Users, Sparkles, ArrowLeft, Mail, Camera } from "lucide-react";

export const metadata: Metadata = {
  title: "אודות הפרויקט",
  description:
    "meko.biz - אינדקס חינמי של עסקים מקומיים. התחיל כיוזמה לתמיכה בעסקי קריית שמונה, אצבע הגליל ויישובי קו העימות שנפגעו מהמלחמה.",
};

export default function AboutPage() {
  return (
    <div className="container-page py-12 sm:py-16 max-w-3xl">
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-soft text-sm font-medium text-primary mb-5">
          <Heart className="h-4 w-4" fill="currentColor" />
          <span>על הפרויקט</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold text-foreground leading-tight mb-6">
          meko.biz
          <br />
          <span className="text-primary">עסקים מקומיים, במקום אחד</span>
        </h1>

        <p className="text-xl text-muted-foreground leading-relaxed">
          meko.biz התחיל כיוזמה קהילתית - אינדקס פתוח וחינמי של עסקים מאזורי הצפון
          שנפגעו כלכלית מהמלחמה.
        </p>
      </div>

      <section className="prose prose-lg max-w-none mb-12 space-y-6 text-foreground">
        <h2 className="text-2xl font-bold mt-10">למה?</h2>
        <p className="leading-relaxed text-foreground/90">
          המלחמה הרב-חזיתית של ישראל פגעה בצורה קשה בעסקים של כל יישובי קו העימות -
          קריית שמונה, מטולה, מסעדה, מג'דל שמס, יישובי אצבע הגליל ורמת הגולן. רבים מבעלי
          העסקים פונו, איבדו לקוחות, ואחרים ראו את הכנסותיהם נחתכות.
        </p>
        <p className="leading-relaxed text-foreground/90">
          בעלי העסקים האלה <strong>לא רוצים צדקה</strong>. הם רוצים{" "}
          <strong>לקוחות</strong>. הם בעלי מקצוע מצוינים, יש להם מוצרים נהדרים, והם רוצים
          לעבוד ולהתפרנס בכבוד. כל הזמנה - של חבילת קפה, של מטבח, של אירוח, של עיצוב גרפי
          - היא תמיכה אמיתית, ישירה, בכלכלה של האזור. בלי מתווכים, בלי קרנות, בלי
          ועדות - הכסף הולך ישר למי שעובד.
        </p>

        <h2 className="text-2xl font-bold mt-10">איך זה עובד?</h2>
        <ul className="space-y-3 text-foreground/90">
          <li className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
              1
            </span>
            <span>
              <strong>בעלי עסקים מהצפון</strong> נרשמים בחינם דרך טופס פשוט - ללא צורך
              בחשבון או סיסמה.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
              2
            </span>
            <span>
              <strong>אנחנו בודקים</strong> את הפרטים ומוודאים שהעסק אכן מהאזור.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
              3
            </span>
            <span>
              <strong>הלקוחות מכל הארץ</strong> נכנסים לאתר, מחפשים בעלי מקצוע ושירותים
              לפי תחום ויישוב, ויוצרים קשר ישיר עם בעל העסק.
            </span>
          </li>
        </ul>

        <h2 className="text-2xl font-bold mt-10">למה הוגן?</h2>
        <p className="leading-relaxed text-foreground/90">
          באתר הזה אין "תוצאה ראשונה" קבועה. סדר העסקים בדף הבית{" "}
          <strong>משתנה כל יום</strong> בצורה אוטומטית - כך שכל עסק מקבל הזדמנות שווה
          להופיע למעלה. אין תשלום כדי להופיע ראשון, אין רשימת מומלצים מוסתרת. כולם שווים.
        </p>

        <h2 className="text-2xl font-bold mt-10">מי עומד מאחורי הפרויקט?</h2>
        <p className="leading-relaxed text-foreground/90">
          הפרויקט הוקם על-ידי <strong>שחר גולן</strong>, תושב קריית שמונה ובעל עסק שנפגע
          בעצמו מהמלחמה. האתר הזה הוא היוזמה שלו לתת לכל העסקים באזור הצפון פלטפורמה אחת
          חזקה - כי בלי קצת תמיכה מהארץ, הצפון ייקח עוד הרבה זמן להתאושש.
        </p>
        <p className="leading-relaxed text-foreground/90">
          זה לא עסק. אין כאן עמלות, אין פרסומות, אין מודלים סודיים. רק רצון להחזיר עסקים
          שעבדו קשה כל החיים לאן שהם צריכים להיות - בתוך הכלכלה הישראלית, פעילים, מצליחים.
        </p>
      </section>

      {/* Personal story — Shahar's photo booth business */}
      <section className="not-prose mb-12 rounded-2xl border-2 border-accent/30 bg-gradient-to-bl from-accent-soft via-white to-primary-soft/30 p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-bold mb-4">
          <Camera className="h-3.5 w-3.5" />
          <span>הסיפור שלי</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4 leading-tight">
          עמדת צילום AI לאירועים — מקריית שמונה
        </h2>

        <div className="space-y-4 text-foreground/90 leading-relaxed">
          <p>
            חוץ מההרצאות והסדנאות ב-AI, יש לי <strong>עסק של עמדות צילום AI לאירועים</strong>.
            אנחנו מגיעים עם צוות לאירוע, מקימים עמדת צילום מיוחדת — וכל מי שמצטלם בוחר
            דמות והופך, בתוך כמה שניות, ל<strong>גיבור על, איש חלל, מכשף, נסיכה</strong> או
            כל דמות אחרת שהוא רוצה. את התוצאה אפשר לקחת הביתה בו במקום כ
            <strong>מגנט מודפס</strong> או על <strong>בלוק עץ ממותג</strong> — מתנה אישית
            שאף אחד אחר באירוע לא יקבל דומה לה. בר-מצוות, חתונות, ימי גיבוש לחברות, מסיבות
            יום הולדת — כל אירוע שאתם רוצים שהאורחים יזכרו.
          </p>

          <p className="bg-white/60 border-r-4 border-accent rounded-lg p-4 text-foreground">
            ב-1 במרץ, <strong>כל האירועים שלי למרץ ולפורים בוטלו</strong>. אני כבר חודש
            וקצת ללא הכנסה מהעסק.
          </p>

          <p className="text-lg font-medium">
            אני מספר את זה כי בדיוק בגלל זה הקמתי את האתר הזה. אנחנו, בעלי העסקים בצפון —
          </p>

          <p className="text-xl sm:text-2xl font-bold text-foreground leading-snug">
            לא בוכים. לא מבקשים תרומות. לא רוצים צדקה.
            <br />
            <span className="text-accent">אנחנו רוצים פרנסה.</span>
          </p>

          <p>
            רוצים שיזמינו מאיתנו את העבודה שאנחנו טובים בה, כדי שנוכל להתפרנס בכבוד
            ולהמשיך לתת את השירות הטוב ביותר ללקוחות שלנו. אם יש לכם אירוע — שלי או של
            כל עסק אחר באתר הזה — זה הרגע להזמין מהצפון.
          </p>
        </div>

        <a
          href="mailto:sgolan20@gmail.com?subject=הזמנת עמדת צילום AI לאירוע"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm sm:text-base font-bold text-accent-foreground shadow-sm hover:bg-accent/90 transition-colors"
        >
          <Mail className="h-4 w-4" />
          להזמנת עמדת צילום AI לאירוע — sgolan20@gmail.com
        </a>
      </section>

      {/* Private AI lessons callout */}
      <section className="not-prose mb-12 rounded-2xl border-2 border-primary/20 bg-gradient-to-bl from-primary-soft via-white to-accent-soft/40 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6">
          <div className="relative h-28 w-28 sm:h-32 sm:w-32 shrink-0 rounded-full overflow-hidden ring-4 ring-white shadow-lg">
            <Image
              src="/images/shahar-golan.webp"
              alt="שחר גולן - מרצה לבינה מלאכותית"
              fill
              sizes="(max-width: 640px) 112px, 128px"
              className="object-cover"
            />
          </div>
          <div className="flex-1 text-center sm:text-right">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              רוצים ללמוד AI עם שחר?
            </h2>
            <p className="text-foreground/85 leading-relaxed mb-4">
              שחר הוא <strong>מרצה לבינה מלאכותית</strong>, ומעביר הרצאות וסדנאות
              בינה מלאכותית לקבוצות ולמקומות עבודה שרוצים לקחת את ה-AI צעד אחד
              קדימה — וגם <strong>שיעורים פרטיים בזום</strong> אחד-על-אחד למי
              שרוצה ללמוד AI מאפס או להעמיק בנושא ספציפי. שלושת התחומים העיקריים:
            </p>
            <ul className="space-y-2 mb-5 text-foreground/85">
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong>פיתוח אתרים בעזרת AI</strong> — בניית אתרים ואפליקציות מודרניות
                  עם כלי AI כמו Claude Code, גם למי שלא יודע לתכנת
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong>יצירת תמונות ב-AI</strong> — שליטה ב-Midjourney,
                  Replicate, Nano Banana, gpt-image וכלים נוספים
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold">•</span>
                <span>
                  <strong>יצירת וידאו ב-AI</strong> — Runway, Kling, Veo וכלים
                  נוספים ליצירת סרטונים מקצועיים מטקסט או מתמונות
                </span>
              </li>
            </ul>
            <p className="text-sm text-foreground/75 leading-relaxed mb-5 italic">
              אגב — גם האתר הזה נבנה כולו בעזרת בינה מלאכותית, ללא שום ידע בקוד.
            </p>
            <a
              href="mailto:sgolan20@gmail.com?subject=הרצאה / סדנה / שיעור פרטי ב-AI"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
            >
              <Mail className="h-4 w-4" />
              להזמנת הרצאה / סדנה / שיעור — sgolan20@gmail.com
            </a>
          </div>
        </div>
      </section>

      {/* CTA cards */}
      <div className="grid gap-4 sm:grid-cols-2 mb-10">
        <Link
          href="/"
          className="rounded-2xl bg-primary text-primary-foreground p-6 hover:bg-primary/90 transition group"
        >
          <Users className="h-8 w-8 mb-3" />
          <h3 className="text-lg font-bold mb-1">חפשו עסק</h3>
          <p className="text-sm text-primary-foreground/90 mb-3">
            מחפשים שירות או מוצר? חפשו לפי תחום או יישוב.
          </p>
          <span className="inline-flex items-center gap-1 text-sm font-bold">
            לרשימת העסקים
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          </span>
        </Link>

        <Link
          href="/register/"
          className="rounded-2xl bg-accent text-accent-foreground p-6 hover:bg-accent/90 transition group"
        >
          <Sparkles className="h-8 w-8 mb-3" />
          <h3 className="text-lg font-bold mb-1">הוסיפו עסק</h3>
          <p className="text-sm text-accent-foreground/90 mb-3">
            יש לכם עסק בצפון? הצטרפו חינם תוך 2 דקות.
          </p>
          <span className="inline-flex items-center gap-1 text-sm font-bold">
            לטופס ההרשמה
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          </span>
        </Link>
      </div>

      {/* Region badge */}
      <div className="rounded-xl border bg-card p-5 flex items-start gap-3">
        <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div className="text-sm text-muted-foreground">
          <strong className="text-foreground">לאילו אזורים זה מתאים?</strong> כל יישובי
          הצפון שנפגעו: קריית שמונה, מטולה, מרגליות, מנרה, מלכיה, יראון, כפר גלעדי,
          דפנה, דן, מסעדה, מג'דל שמס, בוקעאתא, עין קיניה, ראש פינה, חצור הגלילית, ושאר
          יישובי אצבע הגליל ורמת הגולן הצפונית.
        </div>
      </div>
    </div>
  );
}
