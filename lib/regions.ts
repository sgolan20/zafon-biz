/**
 * meko.biz regions: two levels, region → area.
 *
 * Every town has an `area_id` (towns table). A business belongs to an area
 * through its town, so regions never need to be stored on businesses.
 * Town → area assignment is generated from the CBS locality list by
 * scripts/regions/build-towns.py (district + regional council + name rules).
 *
 * Focus (Dec 2026): the north only. Other regions stay defined (their towns
 * and pages come back by removing `hidden`), but are not listed, routed or
 * open for registration.
 *
 * URLs: /<region>/ and /<region>/<area>/. Slugs must not collide with the
 * app's top-level routes (about, register, business, …).
 */

export type Area = {
  id: string;
  name: string;
  /** Short line under the name on cards. */
  blurb: string;
  /** Optional custom hero for the area page; otherwise the region's. */
  hero?: AreaHero;
};

export type AreaHero = {
  eyebrow: string;
  title: [string, string];
  text: string;
  image: string;
  video?: string;
};

export type Region = {
  id: string;
  name: string;
  blurb: string;
  image: string;
  /** Hidden regions keep their towns (for registration) but are not listed. */
  hidden?: boolean;
  areas: Area[];
};

const IMG = "/images/regions";

export const REGIONS: Region[] = [
  {
    id: "north",
    name: "צפון",
    blurb: "הגליל, הגולן, הכנרת והעמקים",
    image: `${IMG}/north.jpg`,
    areas: [
      {
        id: "upper-galilee",
        name: "גליל עליון ואצבע הגליל",
        blurb: "קריית שמונה, מטולה, צפת, ראש פינה וקו העימות",
        hero: {
          eyebrow: "אינדקס עסקים מהגליל העליון, הגולן וקו העימות",
          title: ["קונים מהצפון.", "מחזקים את הצפון."],
          text: "בעלי מקצוע, מסעדות, חקלאים, צימרים ויוצרים מקריית שמונה ויישובי הסביבה. כל הזמנה מהם היא תמיכה ישירה בכלכלה של האזור.",
          image: "/images/v2/hero.jpg",
          video: "/images/v2/hero.mp4",
        },
      },
      { id: "golan", name: "רמת הגולן והחרמון", blurb: "קצרין, מג'דל שמס והמושבים בגולן" },
      { id: "western-galilee", name: "גליל מערבי", blurb: "נהריה, עכו, כרמיאל, מעלות ומשגב" },
      { id: "kinneret", name: "כנרת וגליל תחתון", blurb: "טבריה, הכנרת והגליל התחתון" },
      { id: "valleys", name: "העמקים", blurb: "עפולה, נצרת, בית שאן ועמק יזרעאל" },
    ],
  },
  {
    id: "haifa",
    hidden: true,
    name: "חיפה והקריות",
    blurb: "חיפה, הקריות והכרמל",
    image: `${IMG}/haifa.jpg`,
    areas: [
      { id: "haifa-city", name: "חיפה", blurb: "העיר חיפה" },
      { id: "krayot", name: "הקריות", blurb: "קריית אתא, ביאליק, מוצקין וים" },
      { id: "carmel", name: "הכרמל", blurb: "נשר, טירת כרמל, חוף הכרמל ויישובי הכרמל" },
    ],
  },
  {
    id: "sharon",
    hidden: true,
    name: "השרון",
    blurb: "מחדרה ועד הרצליה",
    image: `${IMG}/sharon.jpg`,
    areas: [
      { id: "hadera", name: "חדרה וזכרון", blurb: "חדרה, זכרון יעקב, פרדס חנה ומנשה" },
      { id: "netanya", name: "נתניה ועמק חפר", blurb: "נתניה, אבן יהודה, קדימה ועמק חפר" },
      { id: "south-sharon", name: "כפר סבא, רעננה והרצליה", blurb: "הוד השרון, רמת השרון ודרום השרון" },
    ],
  },
  {
    id: "center",
    hidden: true,
    name: "מרכז וגוש דן",
    blurb: "תל אביב, גוש דן ופתח תקווה",
    image: `${IMG}/center.jpg`,
    areas: [
      { id: "tel-aviv", name: "תל אביב-יפו", blurb: "העיר תל אביב-יפו" },
      { id: "gush-dan", name: "גוש דן", blurb: "רמת גן, גבעתיים, בני ברק, חולון ובת ים" },
      { id: "petah-tikva", name: "פתח תקווה והסביבה", blurb: "פתח תקווה, ראש העין, אלעד ושוהם" },
      { id: "rishon", name: "ראשון לציון", blurb: "העיר ראשון לציון" },
    ],
  },
  {
    id: "shfela",
    hidden: true,
    name: "השפלה",
    blurb: "רחובות, מודיעין והשפלה",
    image: `${IMG}/shfela.jpg`,
    areas: [
      { id: "rehovot", name: "רחובות, נס ציונה ויבנה", blurb: "גדרה, מזכרת בתיה והסביבה" },
      { id: "modiin", name: "מודיעין, רמלה ולוד", blurb: "מודיעין, רמלה, לוד ויישובי השפלה" },
    ],
  },
  {
    id: "jerusalem",
    hidden: true,
    name: "ירושלים והסביבה",
    blurb: "ירושלים, בית שמש והרי ירושלים",
    image: `${IMG}/jerusalem.jpg`,
    areas: [
      { id: "jerusalem-city", name: "ירושלים", blurb: "העיר ירושלים" },
      { id: "beit-shemesh", name: "בית שמש", blurb: "העיר בית שמש" },
      { id: "jerusalem-hills", name: "הרי ירושלים", blurb: "מבשרת ציון, מטה יהודה והיישובים בהרים" },
    ],
  },
  {
    id: "south",
    hidden: true,
    name: "דרום",
    blurb: "מאשדוד ועד אילת",
    image: `${IMG}/south.jpg`,
    areas: [
      { id: "ashdod-ashkelon", name: "אשדוד, אשקלון וקריית גת", blurb: "אשדוד, אשקלון, קריית גת וקריית מלאכי" },
      { id: "otef", name: "שדרות ועוטף עזה", blurb: "שדרות, שער הנגב, אשכול, שדות נגב וחוף אשקלון" },
      { id: "beer-sheva", name: "באר שבע והנגב", blurb: "באר שבע, אופקים, נתיבות, דימונה וערד" },
      { id: "arava-eilat", name: "ים המלח, הערבה ואילת", blurb: "אילת, הערבה ויישובי ים המלח" },
    ],
  },
  {
    id: "judea-samaria",
    name: "יהודה ושומרון",
    blurb: "שומרון, בנימין, גוש עציון, הר חברון והבקעה",
    image: `${IMG}/judea-samaria.jpg`,
    hidden: true,
    areas: [
      { id: "samaria", name: "שומרון", blurb: "אריאל, קרני שומרון, קדומים, אלקנה ואורנית" },
      { id: "binyamin", name: "בנימין ומעלה אדומים", blurb: "מעלה אדומים, מודיעין עילית, גבעת זאב, בית אל ושילה" },
      { id: "etzion", name: "גוש עציון", blurb: "אפרת, ביתר עילית, אלון שבות ויישובי הגוש" },
      { id: "hebron-hills", name: "הר חברון", blurb: "קריית ארבע ויישובי הר חברון" },
      { id: "jordan-valley", name: "בקעת הירדן", blurb: "מעלה אפרים ויישובי הבקעה" },
    ],
  },
];

export const VISIBLE_REGIONS = REGIONS.filter((r) => !r.hidden);

const areaIndex = new Map<string, { region: Region; area: Area }>();
for (const region of REGIONS) for (const area of region.areas) areaIndex.set(area.id, { region, area });

export function getRegion(id: string): Region | undefined {
  return REGIONS.find((r) => r.id === id);
}

export function findArea(areaId: string | null | undefined) {
  return areaId ? areaIndex.get(areaId) : undefined;
}

export function regionPath(region: Region) {
  return `/${region.id}/`;
}

export function areaPath(region: Region, area: Area) {
  return `/${region.id}/${area.id}/`;
}

/**
 * "in <place>": ב + name, dropping the definite article where Hebrew does
 * (השרון → בשרון, העמקים → בעמקים), but keeping a root ה (הרי ירושלים).
 */
export function inPlace(name: string): string {
  return /^ה(שרון|שפלה|עמקים|קריות|כרמל)/.test(name) ? `ב${name.slice(1)}` : `ב${name}`;
}

/** Hero for an area page: its own, or a generic one built from the names. */
export function areaHero(region: Region, area: Area): AreaHero {
  return (
    area.hero ?? {
      eyebrow: `עסקים מקומיים ${inPlace(region.name)}`,
      title: [`עסקים ${inPlace(area.name)}.`, "קונים קרוב לבית."],
      text: `בעלי מקצוע, מסעדות, חנויות ונותני שירות מ${area.blurb.replace(/^העיר /, "")}. מוצאים, מתקשרים או שולחים וואטסאפ ישירות לבעל העסק.`,
      image: region.image,
    }
  );
}

/** Areas open for listing and registration right now. */
export const ACTIVE_AREA_IDS = VISIBLE_REGIONS.flatMap((r) => r.areas.map((a) => a.id));
