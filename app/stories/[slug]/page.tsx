import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getPublishedStories, getStoryBySlug, storyBlocks } from "@/lib/stories";
import { telLink, whatsappLink } from "@/lib/utils";
import { StoryCard } from "@/components/StoryCard";
import { SoulBadges } from "@/components/SoulBadges";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const user = await getCurrentUser();
  // The admin can preview drafts.
  return getStoryBySlug(decodeURIComponent(slug), user?.role === "admin");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = await load((await params).slug);
  if (!story) return {};
  return {
    title: story.title,
    description: story.excerpt,
    openGraph: {
      title: story.title,
      description: story.excerpt,
      type: "article",
      images: story.business?.coverUrl ? [story.business.coverUrl] : undefined,
    },
  };
}

export default async function StoryPage({ params }: Props) {
  const story = await load((await params).slug);
  if (!story) notFound();
  const b = story.business;
  const more = (await getPublishedStories(4)).filter((s) => s.id !== story.id).slice(0, 3);
  const waMessage = b ? `שלום! קראתי את הסיפור של ${b.name} ב-meko.biz ואשמח ליצור קשר.` : "";

  return (
    <article className="pb-16">
      <header className="relative bg-ink text-white">
        {b?.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={b.coverUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(14,32,24,0.92)] to-[rgba(14,32,24,0.35)]" />
        <div className="container-page relative max-w-3xl pt-14 pb-14 sm:pt-20 sm:pb-20">
          <Link href="/stories/" className="text-sm font-bold text-gold-text hover:underline">
            הכירו את העסק
          </Link>
          {story.status === "draft" && (
            <span className="mr-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">טיוטה, רק אתה רואה</span>
          )}
          <h1 className="mt-3 text-[34px] sm:text-[52px] font-black leading-[1.08] tracking-tight">{story.title}</h1>
          <p className="mt-4 text-lg sm:text-xl leading-relaxed text-[#ede8dd]">{story.excerpt}</p>
          {b && (
            <p className="mt-5 text-[15px] text-[#cfd6d0]">
              {b.name} · {b.town}
              {story.publishedAt && ` · ${new Date(story.publishedAt).toLocaleDateString("he-IL")}`}
            </p>
          )}
        </div>
      </header>

      <div className="container-page max-w-3xl -mt-6 relative">
        <div className="rounded-[22px] bg-white p-6 sm:p-10 shadow-[0_24px_60px_rgba(16,35,26,0.1)]">
          {b?.ownerPhotoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={b.ownerPhotoUrl}
              alt={`${b.contactName} מ${b.name}`}
              className="float-left mr-6 mb-4 h-36 w-36 rounded-2xl object-cover max-sm:float-none max-sm:mr-0 max-sm:h-48 max-sm:w-full"
            />
          )}
          <div className="space-y-5 text-[18px] leading-[1.85] text-[#2f3b34]">
            {storyBlocks(story.body).map((blk, i) =>
              blk.kind === "h" ? (
                <h2 key={i} className="pt-3 text-2xl font-extrabold text-foreground">
                  {blk.text}
                </h2>
              ) : blk.kind === "quote" ? (
                <blockquote key={i} className="border-r-4 border-accent pr-5 text-[22px] font-bold leading-snug text-primary">
                  {blk.text}
                </blockquote>
              ) : (
                <p key={i} className="whitespace-pre-line">
                  {blk.text}
                </p>
              ),
            )}
          </div>

          {b && (
            <div className="clear-both mt-10 flex flex-col gap-4 rounded-2xl bg-[#faf6ee] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-extrabold">{b.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {b.category} · {b.town}
                  </div>
                </div>
                <SoulBadges reopened={b.reopened} shipsNationwide={b.shipsNationwide} isFounding={b.isFounding} />
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={telLink(b.phone)}
                  data-track="phone"
                  data-biz={b.id}
                  className="inline-flex items-center gap-2 min-h-12 rounded-xl bg-primary px-5 font-bold text-primary-foreground"
                >
                  <Phone className="h-4 w-4" />
                  התקשרו
                </a>
                <a
                  href={whatsappLink(b.whatsapp || b.phone, waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="whatsapp"
                  data-biz={b.id}
                  className="inline-flex items-center gap-2 min-h-12 rounded-xl border border-[#cfe6d6] bg-[#eef7f1] px-5 font-bold text-[#17603a]"
                >
                  <MessageCircle className="h-4 w-4" />
                  וואטסאפ
                </a>
                <Link href={`/business/${b.slug}/`} className="inline-flex items-center min-h-12 rounded-xl border px-5 font-semibold">
                  לדף העסק
                </Link>
              </div>
            </div>
          )}
        </div>

        {more.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 text-2xl font-extrabold">עוד סיפורים מהצפון</h2>
            <div className="grid gap-5 sm:grid-cols-3">
              {more.map((s) => (
                <StoryCard key={s.id} story={s} />
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
