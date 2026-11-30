import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import type { StoryWithBusiness } from "@/lib/stories";
import { CoverFallback } from "./BusinessCard";

/** A story teaser. `featured` = the large "העסק של השבוע" block on the home page. */
export function StoryCard({ story, featured = false }: { story: StoryWithBusiness; featured?: boolean }) {
  const b = story.business;
  const image = b?.coverUrl;
  return (
    <Link
      href={`/stories/${story.slug}/`}
      className={`group grid overflow-hidden rounded-[22px] bg-white shadow-[0_1px_2px_rgba(16,35,26,0.05)] transition hover:shadow-[0_18px_44px_rgba(16,35,26,0.14)] ${
        featured ? "md:grid-cols-[1.1fr_1fr]" : ""
      }`}
    >
      <div className={`relative ${featured ? "min-h-[260px] md:min-h-[380px]" : "aspect-[16/10]"} bg-ink`}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        ) : b?.ownerPhotoUrl ? (
          <Image src={b.ownerPhotoUrl} alt="" fill className="object-cover" unoptimized />
        ) : (
          <CoverFallback name={b?.name ?? story.title} />
        )}
        {featured && (
          <span className="absolute top-4 right-4 rounded-full bg-accent px-3 py-1 text-sm font-extrabold text-accent-foreground shadow">
            העסק של השבוע
          </span>
        )}
      </div>
      <div className={`flex flex-col gap-3 ${featured ? "p-6 sm:p-9 justify-center" : "p-5"}`}>
        {b && (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
            <MapPin className="h-3.5 w-3.5" />
            {b.name} · {b.town}
          </span>
        )}
        <h3 className={`font-extrabold leading-tight ${featured ? "text-[28px] sm:text-[36px]" : "text-xl"}`}>
          {story.title}
        </h3>
        <p className={`leading-relaxed text-muted-foreground ${featured ? "text-lg" : "text-[15px] line-clamp-3"}`}>
          {story.excerpt}
        </p>
        <span className="mt-1 inline-flex items-center gap-1.5 font-bold text-primary">
          לקריאת הסיפור
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
