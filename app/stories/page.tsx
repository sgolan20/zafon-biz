import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedStories } from "@/lib/stories";
import { StoryCard } from "@/components/StoryCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "הכירו את העסק",
  description: "כל שבוע סיפור על עסק קטן מהצפון: האנשים, הדרך, ומה שלא רואים מבחוץ.",
};

export default async function StoriesPage() {
  const stories = await getPublishedStories();
  const [latest, ...rest] = stories;

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mb-10 max-w-2xl">
        <span className="eyebrow">הבלוג של meko.biz</span>
        <h1 className="mt-2 text-4xl sm:text-5xl font-black tracking-tight">הכירו את העסק</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
          כל שבוע אנחנו יושבים עם בעלי עסק אחד מהצפון ומספרים את הסיפור שלהם: איך התחילו, מה עבר
          עליהם, ולמה כדאי לכם להכיר אותם.
        </p>
      </div>

      {!latest ? (
        <div className="rounded-[22px] border border-dashed bg-white p-10 text-center">
          <p className="text-lg font-bold">הסיפור הראשון בדרך.</p>
          <p className="mt-1 text-muted-foreground">
            יש לכם עסק בצפון עם סיפור?{" "}
            <Link href="/register/" className="font-bold text-primary underline">
              הצטרפו
            </Link>{" "}
            ואולי תהיו העסק של השבוע.
          </p>
        </div>
      ) : (
        <>
          <StoryCard story={latest} featured />
          {rest.length > 0 && (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((s) => (
                <StoryCard key={s.id} story={s} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
