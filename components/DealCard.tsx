/* eslint-disable @next/next/no-img-element -- R2 logos via /media */
import Link from "next/link";
import { MapPin, Megaphone, MessageCircle } from "lucide-react";
import { endsLabel, type DealWithBusiness } from "@/lib/deals";
import { whatsappLink } from "@/lib/utils";
import { initial } from "./BusinessCard";

/** One "מבצע השבוע": the offer first, then who it's from and a WhatsApp button. */
export function DealCard({ deal }: { deal: DealWithBusiness }) {
  const b = deal.business;
  const wa = whatsappLink(
    b.whatsapp || b.phone,
    `שלום! ראיתי ב-meko.biz את המבצע "${deal.title}" ואשמח לפרטים.`,
  );
  return (
    <article className="flex flex-col gap-4 overflow-hidden rounded-[20px] border border-[#f0dcae] bg-[#fffaf0] p-5 shadow-[0_1px_2px_rgba(16,35,26,0.04)]">
      {deal.imageUrl && (
        <img
          src={deal.imageUrl}
          alt=""
          loading="lazy"
          className="-mx-5 -mt-5 aspect-[16/10] w-[calc(100%+2.5rem)] max-w-none object-cover"
        />
      )}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-xs font-extrabold text-accent-foreground">
          <Megaphone className="h-3.5 w-3.5" />
          מבצע
        </span>
        <span className="text-xs font-bold text-[#8a5a10]">{endsLabel(deal.endsOn)}</span>
      </div>
      <div className="flex-1">
        <h3 className="text-xl font-extrabold leading-snug">{deal.title}</h3>
        {deal.details && <p className="mt-1.5 text-[15px] leading-relaxed text-[#3e4a43]">{deal.details}</p>}
      </div>
      <Link href={`/business/${b.slug}/`} className="flex items-center gap-3 rounded-xl bg-white p-2.5 hover:bg-white/70">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white">
          {b.logoUrl ? (
            <img src={b.logoUrl} alt="" className="h-full w-full object-contain p-0.5" />
          ) : (
            <span className="font-extrabold text-primary">{initial(b.name)}</span>
          )}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-bold">{b.name}</span>
          <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            {b.town}
          </span>
        </span>
      </Link>
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        data-track="whatsapp"
        data-biz={b.id}
        className="inline-flex items-center justify-center gap-2 min-h-11 rounded-xl bg-primary text-[15px] font-bold text-primary-foreground hover:bg-primary/90"
      >
        <MessageCircle className="h-4 w-4" />
        רוצה את המבצע
      </a>
    </article>
  );
}
