import { Sprout, Truck, Undo2 } from "lucide-react";

/**
 * The little things that make a business here more than a listing:
 * "חזרנו" (reopened after the war), "משלוח לכל הארץ" and "עסק מייסד".
 */
export function SoulBadges({
  reopened,
  shipsNationwide,
  isFounding,
  size = "sm",
}: {
  reopened: boolean;
  shipsNationwide: boolean;
  isFounding: boolean;
  size?: "sm" | "md";
}) {
  if (!reopened && !shipsNationwide && !isFounding) return null;
  const pill = `inline-flex items-center gap-1 rounded-full font-bold ${
    size === "md" ? "px-3 py-1.5 text-sm" : "px-2 py-0.5 text-xs"
  }`;
  const icon = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <div className="flex flex-wrap gap-1.5">
      {reopened && (
        <span className={`${pill} bg-accent-soft text-[#8a5a10]`} title="העסק חזר לפעול אחרי המלחמה">
          <Undo2 className={icon} aria-hidden="true" />
          חזרנו
        </span>
      )}
      {shipsNationwide && (
        <span className={`${pill} bg-[#e6f2ea] text-[#17603a]`} title="שולחים או נותנים שירות לכל הארץ">
          <Truck className={icon} aria-hidden="true" />
          משלוח לכל הארץ
        </span>
      )}
      {isFounding && (
        <span className={`${pill} bg-[#f1ede4] text-[#5d5a4e]`} title="הצטרף בימים של „תומכים בצפון”">
          <Sprout className={icon} aria-hidden="true" />
          עסק מייסד
        </span>
      )}
    </div>
  );
}
