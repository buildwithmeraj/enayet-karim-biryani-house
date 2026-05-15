"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const staggerWrap = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.06 } },
};

const HERO_TYPE_LINES = [
  "ভালো মান, দারুণ স্বাদ আর সাশ্রয়ী দামে প্রতিদিনের ঘরোয়া বিরিয়ানি ও খাবার।",
  "প্রতিটি পদে থাকে যত্ন, পরিষ্কার-পরিচ্ছন্নতা আর টাটকা উপকরণের নিশ্চয়তা।",
  "সীমিত পরিমাণে রান্না করি, যাতে প্রতিদিনের পরিবেশন হয় গরম, সুস্বাদু ও মানসম্মত।",
];

const ABOUT_TYPE_LINES = [
  "আমি এনায়েত করিম। রান্না আমার ভালোবাসা, আর আমি বিশ্বাস করি ভালো ও পরিপাটি খাবার সবার নাগালের মধ্যে থাকা উচিত। তাই প্রতিদিন নিজের হাতে ঘরোয়া স্বাদের বিরিয়ানি ও নানা আইটেম যত্ন নিয়ে প্রস্তুত করি, যেন স্বাদ আর মান দুটোই ঠিক থাকে।",
  "আমি সবসময় চেষ্টা করি প্রতিটি পদে তাজা উপকরণ, পরিষ্কার-পরিচ্ছন্নতা এবং সৎ দামের নিশ্চয়তা রাখতে। আমার কাছে খাবার শুধু বিক্রির জিনিস না, এটা মানুষের ভরসার বিষয়। তাই যারা আমার কাছ থেকে খাবার নেন, তাদের সন্তুষ্টিই আমার সবচেয়ে বড় প্রাপ্তি।",
  "প্রতিদিন সীমিত পরিমাণে রান্না করি, যাতে প্রতিটি পরিবেশন থাকে টাটকা, সুস্বাদু এবং মানসম্মত। আপনাদের ভালোবাসা ও পরামর্শই আমাকে আরও ভালো করতে অনুপ্রাণিত করে।",
];

function TypewriterText({
  texts,
  className = "",
  typeSpeed = 20,
  deleteSpeed = 70,
  pauseMs = 900,
}) {
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!texts?.length) return undefined;
    const current = texts[textIndex % texts.length] || "";
    const doneTyping = !isDeleting && charIndex === current.length;
    const doneDeleting = isDeleting && charIndex === 0;

    let delay = isDeleting ? deleteSpeed : typeSpeed;
    if (doneTyping || doneDeleting) delay = pauseMs;

    const timer = setTimeout(() => {
      if (!isDeleting && charIndex < current.length) {
        setCharIndex((v) => v + 1);
        return;
      }
      if (isDeleting && charIndex > 0) {
        setCharIndex((v) => v - 1);
        return;
      }
      if (doneTyping) {
        setIsDeleting(true);
        return;
      }
      if (doneDeleting) {
        setIsDeleting(false);
        setTextIndex((v) => (v + 1) % texts.length);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [charIndex, deleteSpeed, isDeleting, pauseMs, textIndex, texts, typeSpeed]);

  const current = texts?.[textIndex % texts.length] || "";
  const rendered = current.slice(0, charIndex);

  return (
    <p className={className}>
      {rendered}
      <span className="animate-pulse">|</span>
    </p>
  );
}

function OneShotTypewriterText({
  text,
  start = false,
  className = "",
  typeSpeed = 18,
}) {
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    if (!start) return undefined;
    if (charIndex >= text.length) return undefined;
    const timer = setTimeout(() => {
      setCharIndex((v) => Math.min(v + 1, text.length));
    }, typeSpeed);
    return () => clearTimeout(timer);
  }, [charIndex, start, text.length, typeSpeed]);

  const rendered = text.slice(0, charIndex);
  const done = charIndex >= text.length;

  return (
    <p className={className}>
      {rendered}
      {done ? null : <span className="animate-pulse">|</span>}
    </p>
  );
}

function formatDateTime(value) {
  try {
    return new Date(value).toLocaleString("bn-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return "";
  }
}

function formatTimeHHMM(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const [hStr, mStr] = raw.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return raw;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export default function HomeContent({ site, offers, menuItems, availability }) {
  const quickMenu = menuItems.slice(0, 6);
  const detailedMenu = menuItems;
  const [aboutTypingStarted, setAboutTypingStarted] = useState(false);
  const aboutText = ABOUT_TYPE_LINES.join("\n\n");
  const opening = formatTimeHHMM(site?.opening_time);
  const closing = formatTimeHHMM(site?.closing_time);
  const timeRange = opening && closing ? `${opening} - ${closing}` : "";

  return (
    <main className="bg-base-200">
      <section id="home" className="px-4 py-10 md:px-6 md:py-14">
        <motion.div
          variants={staggerWrap}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-2 lg:items-stretch"
        >
          <motion.div variants={fadeUp} className="rounded-3xl border border-base-content/10 bg-base-100/60 p-6 shadow-sm backdrop-blur-xl md:p-8 lg:p-10">
            <h1 className="text-4xl font-bold leading-[1.08] md:text-6xl">{site.hero_title_bn}</h1>
            <p className="mt-4 text-base text-base-content/80 md:text-lg">{site.hero_subtitle_bn}</p>
            <TypewriterText
              texts={[site.hero_subtitle_bn, ...HERO_TYPE_LINES]}
              className="mt-3 min-h-[4.8rem] text-base text-base-content/80 md:min-h-[5.5rem] md:text-lg"
              typeSpeed={18}
              deleteSpeed={78}
              pauseMs={900}
            />

            <motion.div variants={staggerWrap} className="mt-6 flex flex-wrap gap-3">
              <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} href="#menu" className="btn btn-primary rounded-xl transition-all duration-300">আজকের মেনু দেখুন</motion.a>
              <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} href="#contact" className="btn btn-outline rounded-xl transition-all duration-300">অর্ডার/যোগাযোগ</motion.a>
            </motion.div>
          </motion.div>

          <motion.div variants={fadeUp} className="relative isolate min-h-[460px] rounded-3xl border border-base-content/10 bg-base-100/60 p-4 shadow-sm backdrop-blur-xl md:min-h-[560px]">
            <motion.div initial={{ scale: 1.06 }} whileInView={{ scale: 1 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="relative z-20 h-full overflow-hidden rounded-2xl border border-base-content/10 bg-base-100/70">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://res.cloudinary.com/dcm8kxru1/image/upload/v1778136722/hero/jysh9vs8ljlj7qsvazpy.png" alt="এনায়েত করিম" className="h-full w-full object-cover object-top" />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      <section id="about" className="px-4 py-10 md:px-6 md:py-14">
        <motion.div variants={staggerWrap} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.18 }} className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-2 lg:items-center">
          <motion.div variants={fadeUp} className="overflow-hidden rounded-3xl border border-base-content/10 bg-base-100/60 p-3 shadow-sm backdrop-blur-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="https://res.cloudinary.com/dcm8kxru1/image/upload/v1778135438/hero/xsgq40cps0j736hixtfl.png" alt="এনায়েত করিম কাজ করছেন" className="h-full max-h-[560px] w-full rounded-2xl object-cover" />
          </motion.div>

          <motion.div
            variants={fadeUp}
            onViewportEnter={() => setAboutTypingStarted(true)}
            viewport={{ once: true, amount: 0.4 }}
            className="rounded-3xl border border-base-content/10 bg-base-100/60 p-6 shadow-sm backdrop-blur-xl md:p-8"
          >
            <h2 className="text-2xl font-bold md:text-3xl">এনায়েত করিম সম্পর্কে</h2>
            <OneShotTypewriterText
              text={aboutText}
              start={aboutTypingStarted}
              className="mt-4 min-h-[12rem] whitespace-pre-line text-base leading-relaxed text-base-content/80 md:min-h-[10.5rem]"
              typeSpeed={18}
            />
          </motion.div>
        </motion.div>
      </section>

      <section id="offers" className="px-4 py-10 md:px-6 md:py-14">
        <div className="mx-auto w-full max-w-6xl">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }} className="mb-4 flex items-end justify-between gap-3">
            <h2 className="text-2xl font-bold md:text-3xl">চলমান অফার ও ছাড়</h2>
            <span className="text-sm text-base-content/60">{offers.length} টি সক্রিয়</span>
          </motion.div>

          {offers.length === 0 ? (
            <div className="rounded-2xl border border-base-content/10 bg-base-100/60 p-5 text-sm text-base-content/70 backdrop-blur-xl">বর্তমানে কোন সক্রিয় অফার নেই। নতুন অফার আপডেট পেতে নিয়মিত পেজটি দেখুন।</div>
          ) : (
            <motion.div variants={staggerWrap} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {offers.map((offer) => (
                <motion.article variants={fadeUp} whileHover={{ y: -4 }} key={String(offer._id)} className="rounded-2xl border border-base-content/10 bg-base-100/60 p-5 shadow-sm backdrop-blur-xl transition-transform duration-300">
                  <h3 className="text-lg font-semibold">{offer.title_bn}</h3>
                  {offer.details_bn ? <p className="mt-2 text-sm text-base-content/80">{offer.details_bn}</p> : null}
                  <p className="mt-3 text-xs text-base-content/60">{formatDateTime(offer.start_at)} - {formatDateTime(offer.end_at)}</p>
                </motion.article>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      <section id="menu" className="px-4 py-10 md:px-6 md:py-14">
        <div className="mx-auto w-full max-w-6xl space-y-10">
          <div>
            <motion.h2 variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }} className="text-2xl font-bold md:text-3xl">সংক্ষিপ্ত মেনু</motion.h2>
            <motion.p variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }} className="mt-2 text-sm text-base-content/70">এক নজরে আজকের প্রধান খাবার ও দাম</motion.p>
            <motion.div variants={staggerWrap} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.12 }} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {quickMenu.length === 0 ? (
                <div className="rounded-2xl border border-base-content/10 bg-base-100/60 p-5 text-sm text-base-content/70 backdrop-blur-xl">আজকের মেনু এখনো আপডেট করা হয়নি।</div>
              ) : (
                quickMenu.map((item) => (
                  <motion.article variants={fadeUp} whileHover={{ y: -3 }} key={`quick-${String(item._id)}`} className="rounded-2xl border border-base-content/10 bg-base-100/60 p-4 shadow-sm backdrop-blur-xl transition-transform duration-300">
                    <h3 className="font-semibold">{item.name_bn}</h3>
                    <p className="mt-2 text-sm">৳{item.price ?? 0}</p>
                    {item.total_quantity != null ? <p className="text-xs text-base-content/60">মোট পরিমাণ: {item.total_quantity}</p> : null}
                  </motion.article>
                ))
              )}
            </motion.div>
          </div>

          <div>
            <motion.h2 variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.35 }} className="text-2xl font-bold md:text-3xl">বিস্তারিত মেনু</motion.h2>
            <motion.p variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.35 }} className="mt-2 text-sm text-base-content/70">প্রতিটি আইটেমের বিস্তারিত তথ্য, ছবি ও প্রাসঙ্গিক নোট</motion.p>

            <motion.div variants={staggerWrap} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              {detailedMenu.length === 0 ? (
                <div className="rounded-2xl border border-base-content/10 bg-base-100/60 p-5 text-sm text-base-content/70 backdrop-blur-xl">বিস্তারিত আজকের মেনু এখনো আপডেট করা হয়নি।</div>
              ) : (
                detailedMenu.map((item) => (
                  <motion.article variants={fadeUp} whileHover={{ y: -4 }} key={String(item._id)} className="overflow-hidden rounded-2xl border border-base-content/10 bg-base-100/60 shadow-sm backdrop-blur-xl transition-transform duration-300">
                    <div className="overflow-hidden border-b border-base-content/10 bg-base-100/70">
                      {item.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image_url} alt={item.name_bn} className="h-44 w-full object-cover transition-transform duration-500 hover:scale-105" />
                      ) : (
                        <div className="flex h-44 items-center justify-center text-xs text-base-content/60">ছবি নেই</div>
                      )}
                    </div>

                    <div className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base font-semibold leading-snug">{item.name_bn}</h3>
                        <p className="text-base font-bold">৳{item.price ?? 0}</p>
                      </div>

                      {item.details_bn ? (
                        <p className="line-clamp-4 text-sm leading-relaxed text-base-content/80">{item.details_bn}</p>
                      ) : (
                        <p className="text-sm text-base-content/60">এই আইটেমের বিস্তারিত তথ্য শিগগির যোগ করা হবে।</p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {item.total_quantity != null ? <span className="badge badge-ghost">মোট: {item.total_quantity}</span> : null}
                        {item.featured ? <span className="badge badge-secondary">ফিচার্ড</span> : null}
                      </div>
                    </div>
                  </motion.article>
                ))
              )}
            </motion.div>
          </div>
        </div>
      </section>

      <section id="available" className="px-4 py-10 md:px-6 md:py-14">
        <div className="mx-auto w-full max-w-6xl">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.25 }} className="mb-4">
            <h2 className="text-2xl font-bold md:text-3xl">যেখানে পাওয়া যায়</h2>
            <p className="mt-2 text-sm text-base-content/70">অনলাইন প্ল্যাটফর্মগুলো থেকে সহজে খাবার অর্ডার করুন</p>
          </motion.div>

          <motion.div variants={staggerWrap} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.12 }} className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {availability.map((item) => (
              <motion.a
                key={item._id}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                href={item.link}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-base-content/10 bg-base-100/60 p-4 shadow-sm backdrop-blur-xl transition-transform duration-300"
              >
                {item.icon_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.icon_url} alt={item.name} className="h-10 w-10 rounded-lg object-cover" />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-base-content/15 text-xs font-semibold">{item.name.slice(0, 1)}</div>
                )}
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-xs text-base-content/70">প্ল্যাটফর্ম ভিজিট করুন</p>
                </div>
              </motion.a>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="location" className="px-4 py-10 md:px-6 md:py-14">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="mx-auto w-full max-w-6xl rounded-3xl border border-base-content/10 bg-base-100/60 p-6 shadow-sm backdrop-blur-xl md:p-8">
          <h2 className="text-2xl font-bold md:text-3xl">লোকেশন ও সময়</h2>
          <p className="mt-2 text-sm text-base-content/70">প্রতিদিন সীমিত পরিমাণে খাবার প্রস্তুত করা হয়, তাই সময়মতো আসার অনুরোধ রইলো।</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className="text-base-content/80">{site.location_text_bn}</p>
            {timeRange ? <span className="badge badge-outline">সময়: {timeRange}</span> : null}
          </div>
          {site.maps_link ? (
            <a href={site.maps_link} target="_blank" rel="noreferrer" className="btn btn-outline mt-5 rounded-xl transition-all duration-300 hover:-translate-y-0.5">Google Maps-এ দেখুন</a>
          ) : null}
        </motion.div>
      </section>

      <section id="contact" className="px-4 py-10 md:px-6 md:py-14">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="mx-auto w-full max-w-6xl rounded-3xl border border-base-content/10 bg-base-100/60 p-6 shadow-sm backdrop-blur-xl md:p-8">
          <h2 className="text-2xl font-bold md:text-3xl">যোগাযোগ ও অর্ডার</h2>
          <p className="mt-2 text-sm text-base-content/70">দাম, পরিমাণ বা দিনের বিশেষ আইটেম জানতে সরাসরি কল বা WhatsApp করুন।</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {site.phone ? (
              <Link href={`tel:${site.phone}`} className="btn btn-primary rounded-xl transition-all duration-300 hover:-translate-y-0.5">কল করুন: {site.phone}</Link>
            ) : null}
            {site.whatsapp ? (
              <a href={`https://wa.me/${site.whatsapp.replace(/[^\d]/g, "")}`} target="_blank" rel="noreferrer" className="btn btn-outline rounded-xl transition-all duration-300 hover:-translate-y-0.5">WhatsApp: {site.whatsapp}</a>
            ) : null}
          </div>
          {!site.phone && !site.whatsapp ? <p className="mt-3 text-sm text-base-content/70">যোগাযোগের তথ্য এখনো যুক্ত করা হয়নি। অনুগ্রহ করে পরে আবার দেখুন।</p> : null}
        </motion.div>
      </section>
    </main>
  );
}
