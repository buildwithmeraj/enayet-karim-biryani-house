import { getDb } from "@/lib/mongodb";
import HomeContent from "@/components/site/HomeContent";

const FALLBACK_SITE = {
  hero_title_bn: "এনায়েত করিম বিরিয়ানি হাউস",
  hero_subtitle_bn:
    "ভালো মান, দারুণ স্বাদ আর সাশ্রয়ী দামে প্রতিদিনের ঘরোয়া বিরিয়ানি ও খাবার। প্রতিটি পদে থাকে যত্ন, পরিষ্কার-পরিচ্ছন্নতা আর টাটকা উপকরণের নিশ্চয়তা। সীমিত পরিমাণে রান্না করি, যাতে প্রতিদিনের পরিবেশন হয় গরম, সুস্বাদু ও মানসম্মত।",
  location_text_bn: "তিনি প্রতিদিন নির্দিষ্ট রাস্তার পাশে সীমিত পরিমাণে খাবার নিয়ে আসেন। আগে এলে আগে পাবেন।",
  opening_time: "",
  closing_time: "",
  maps_link: "",
  phone: "",
  whatsapp: "",
};

function cleanText(value, fallback = "") {
  const v = String(value ?? "").trim();
  return v || fallback;
}

function cleanUrl(value) {
  const v = String(value ?? "").trim();
  if (!v) return "";
  try {
    new URL(v);
    return v;
  } catch {
    return "";
  }
}

function cleanNumber(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function cleanNullableNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function cleanIsoDate(value) {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

function normalizeSite(site) {
  return {
    hero_title_bn: cleanText(site?.hero_title_bn, FALLBACK_SITE.hero_title_bn),
    hero_subtitle_bn: cleanText(site?.hero_subtitle_bn, FALLBACK_SITE.hero_subtitle_bn),
    location_text_bn: cleanText(site?.location_text_bn, FALLBACK_SITE.location_text_bn),
    opening_time: cleanText(site?.opening_time),
    closing_time: cleanText(site?.closing_time),
    maps_link: cleanUrl(site?.maps_link),
    phone: cleanText(site?.phone),
    whatsapp: cleanText(site?.whatsapp),
  };
}

function normalizeOffer(offer) {
  return {
    _id: String(offer?._id ?? ""),
    title_bn: cleanText(offer?.title_bn, "বিশেষ অফার"),
    details_bn: cleanText(offer?.details_bn),
    start_at: cleanIsoDate(offer?.start_at),
    end_at: cleanIsoDate(offer?.end_at),
  };
}

function normalizeMenuItem(item) {
  return {
    _id: String(item?._id ?? ""),
    name_bn: cleanText(item?.name_bn, "মেনু আইটেম"),
    details_bn: cleanText(item?.details_bn),
    price: Math.max(0, cleanNumber(item?.price, 0)),
    total_quantity: cleanNullableNumber(item?.total_quantity),
    image_url: cleanUrl(item?.image_url),
    featured: Boolean(item?.featured),
  };
}

async function getHomeData() {
  try {
    const db = await getDb();
    const now = new Date();

    const [siteRaw, offersRaw, menuRaw, availabilityRaw] = await Promise.all([
      db.collection("site_settings").findOne({ _id: "default" }),
      db
        .collection("offers")
        .find({
          is_enabled: true,
          start_at: { $lte: now },
          end_at: { $gte: now },
        })
        .sort({ createdAt: -1 })
        .limit(6)
        .toArray(),
      db
        .collection("menu_items")
        .find({ is_published: true })
        .sort({ createdAt: -1 })
        .limit(50)
        .toArray(),
      db
        .collection("availability_links")
        .find({})
        .sort({ createdAt: -1 })
        .limit(20)
        .toArray(),
    ]);

    const site = normalizeSite(siteRaw);

    const offers = offersRaw
      .map(normalizeOffer)
      .filter((o) => o._id && o.title_bn);

    const menuItems = menuRaw
      .map(normalizeMenuItem)
      .filter((m) => m._id && m.name_bn);

    const availability = availabilityRaw
      .map((a) => ({
        _id: String(a?._id ?? ""),
        name: cleanText(a?.name, "প্ল্যাটফর্ম"),
        link: cleanUrl(a?.link),
        icon_url: cleanUrl(a?.icon_url),
      }))
      .filter((a) => a._id && a.name && a.link);

    return { site, offers, menuItems, availability };
  } catch {
    return {
      site: { ...FALLBACK_SITE },
      offers: [],
      menuItems: [],
      availability: [{ _id: "fallback-foodibd", name: "FoodiBD", link: "https://foodibd.com/", icon_url: "" }],
    };
  }
}

export default async function Home() {
  const data = await getHomeData();

  if (!data.availability || data.availability.length === 0) {
    data.availability = [{ _id: "fallback-foodibd", name: "FoodiBD", link: "https://foodibd.com/", icon_url: "" }];
  }

  return <HomeContent {...data} />;
}
