"use client";

import Image from "next/image";
import Link from "next/link";
import FlipCard from "@/components/FlipCard";
import ScrollReveal from "@/components/ScrollReveal";
import { ScrollTrigger } from "@/lib/gsap";
import WeddingRsvp from "@/components/WeddingRsvp";
import AttireMoodboard from "./AttireMoodboard";
import IslandStitches, { Burda } from "./IslandStitches";
import { useEffect, useId, useRef, useState } from "react";

const assets = "/wedding/embroidery/";

function CouplePhoto() {
  return (
    <div className="couple-photo">
      <FlipCard
        ariaLabel="Flip Cam and Jon’s beach photo"
        front={
          <Image unoptimized className="couple-portrait" src={`${assets}blackandwhitecamandjon.webp`}
            alt="Cam and Jon smiling together on the beach in Boracay" width={1448} height={1086} sizes="(max-width: 600px) 70vw, 450px" preload />
        }
        frontOverlay={
          <>
            <Artwork file="Sun" className="hero-sun" />
            <Artwork file="Heart" className="hero-heart" />
          </>
        }
        back={
          <span className="boracay-postcard">
            <Image unoptimized className="postcard-stamp" src="/wedding/boracay-postage.svg" alt="" width={370} height={210} />
            <span className="postcard-message">
              Wish you were here!
              <svg aria-hidden="true" viewBox="0 0 200 24">
                <path fill="currentColor" d="M1 18Q59 1 171 10Q117 11 78 20Q124 12 199 16Q163 10 118 13Q144 10 188 10Q93 -4 1 16Z" />
              </svg>
            </span>
          </span>
        }
      />
    </div>
  );
}

const navigation = [
  { label: "Home", id: "top", art: "menuhome", width: 221, height: 74 },
  { label: "Schedule", id: "schedule", art: "menuschedule", width: 336, height: 72 },
  { label: "Travel & stay", id: "travel", art: "menutravel&stay", width: 473, height: 101 },
  { label: "FAQ", id: "faq", art: "menufaq", width: 139, height: 93 },
  { label: "RSVP", id: "rsvp", art: "menursvp", width: 340, height: 136 },
];

const pesosPerUsd = 64.24;
function approximateUsd(pesos: string) {
  return "US$" + Math.round(Number(pesos.replaceAll(",", "")) / pesosPerUsd);
}

const roomRates = [
  ["Deluxe Room", "23,284.50"],
  ["Deluxe Seaview Room", "25,735.50"],
  ["Premier Seaview Room", "28,186.50"],
  ["Premier Family Room", "30,637.50"],
  ["Seaview Suite", "44,730.75"],
];

const tokyo = { via: "Tokyo", airport: "NRT or HND", airlines: "ANA or Japan Airlines" };
const seoul = { via: "Seoul", airport: "ICN", airlines: "Korean Air" };
const hongKong = { via: "Hong Kong", airport: "HKG", airlines: "Cathay Pacific" };
const manilaFlights = [
  {
    city: "New York", origin: "JFK", nonstop: "Philippine Airlines",
    connections: [
      { ...tokyo, airport: "HND" }, seoul, hongKong,
      { via: "Dubai", airport: "DXB", airlines: "Emirates" },
    ],
  },
  {
    city: "San Francisco", origin: "SFO", nonstop: "Philippine Airlines or United",
    connections: [
      tokyo, seoul, { via: "Taipei", airport: "TPE", airlines: "EVA Air" }, hongKong,
    ],
  },
  {
    city: "Los Angeles", origin: "LAX", nonstop: "Philippine Airlines",
    connections: [tokyo, seoul, hongKong],
  },
];

const reservationSubject = "Ma - Carag Wedding | Nov 29, 2027";
const reservationFields = ["Full name(s)", "Preferred room type", "Check-in date", "Check-out date", "Contact number"];
const reservationBody = [
  "Dear Shangri-La Reservations Team,",
  "",
  "I’ll be attending Cam and Jon’s wedding on November 29, 2027, and would like to reserve a room under their special wedding rate. Please find my details below.",
  "",
  ...reservationFields.map(field => field + ": "),
].join("\r\n");
const reservationCc = "love.camandjon@gmail.com";
const reservationLink = `mailto:reservations.slbo@shangri-la.com?cc=${reservationCc}&subject=${encodeURIComponent(reservationSubject)}&body=${encodeURIComponent(reservationBody)}`;

function ManilaMapLink({ children, area = "Bonifacio Global City" }: { children: string; area?: string }) {
  const query = encodeURIComponent(`${children}, ${area}, Metro Manila, Philippines`);
  return <a href={`https://www.google.com/maps/search/?api=1&query=${query}`}><strong>{children}</strong></a>;
}

function Artwork({ file, className = "" }: { file: string; className?: string }) {
  return <Image unoptimized src={`${assets}${file}.webp`} alt="" aria-hidden="true" width={1081} height={1081} className={`stitch-art ${className}`} />;
}

function BeachVideo() {
  const description = "Jon dancing in knee-deep water in Boracay in 2023";
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  function openVideo() {
    const clip = video.current;
    if (!clip || !dialog.current) return;
    dialog.current.showModal();
    clip.currentTime = 0;
    // The native controls remain available if playback is blocked.
    void clip.play().catch(() => {});
  }

  return (
    <>
      <button type="button" className="beach-play" aria-haspopup="dialog" onClick={openVideo}>
        Here’s Jon in 2023.
      </button>
      <dialog
        className="attire-gallery beach-video"
        ref={dialog}
        aria-label={description}
        onClose={() => video.current?.pause()}
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <video
          ref={video}
          aria-label={description}
          src="/wedding/jon-boracay-2023.mp4"
          width={720}
          height={1280}
          controls
          playsInline
          preload="none"
        >
          <track kind="captions" src="/wedding/jon-boracay-2023.vtt" srcLang="en" label="English" />
        </video>
        <button type="button" className="attire-close" aria-label="Close video" onClick={() => dialog.current?.close()} />
      </dialog>
    </>
  );
}

function ClosingVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const manual = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const clip = video.current!;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    function sync() {
      if (visible && !document.hidden && (manual.current ?? !reducedMotion.matches)) {
        // If autoplay is blocked, leave the poster and play button available.
        void clip.play().catch(() => {});
      } else {
        clip.pause();
      }
    }
    function preferenceChanged() {
      manual.current = null;
      sync();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(clip);
    document.addEventListener("visibilitychange", sync);
    reducedMotion.addEventListener("change", preferenceChanged);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reducedMotion.removeEventListener("change", preferenceChanged);
      clip.pause();
    };
  }, []);

  function togglePlayback() {
    const clip = video.current!;
    manual.current = clip.paused;
    if (clip.paused) void clip.play().catch(() => setPlaying(false));
    else clip.pause();
  }

  return (
    <>
      <video
        ref={video}
        aria-hidden="true"
        muted loop playsInline preload="none"
        poster="/wedding/boracay-palms.jpg"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={event => {
          // Browsers may flag a skipped portrait source before loading the landscape clip.
          const clip = event.currentTarget;
          if (event.target === clip || event.target === clip.lastElementChild) setFailed(true);
        }}
      >
        <source media="(max-aspect-ratio: 9/8)" src="/wedding/boracay-palms-portrait.mp4" type="video/mp4" />
        <source src="/wedding/boracay-palms.mp4" type="video/mp4" />
      </video>
      {!failed && (
        <button type="button" className="video-toggle" onClick={togglePlayback}
          aria-label={playing ? "Pause background video" : "Play background video"}>
          <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
            <path d={playing ? "M3 1H6V15H3ZM10 1H13V15H10Z" : "M3 1L15 8 3 15Z"} />
          </svg>
        </button>
      )}
    </>
  );
}

const heartRows = [
  ".xx.xx.",
  "xxxxxxx",
  "xxxxxxx",
  ".xxxxx.",
  "..xxx..",
  "...x...",
];

function HeadingStitches() {
  const stitch = useId();
  const cross = (x: number, y: number, size: number) => (
    <use key={`${x}-${y}`} href={`#${stitch}`} x={x - size / 2} y={y - size / 2} width={size} height={size} />
  );
  return (
    <svg className="heading-stitches" aria-hidden="true" viewBox="0 0 100 68">
      {/* The isolated stitch at the tip of the sun's upper ray. */}
      <symbol id={stitch} viewBox="476 153 48 48" overflow="hidden">
        <image href={`${assets}Sun.webp`} width="1000" height="1000" />
      </symbol>
      <g transform="translate(56 35) rotate(-13)">
        {heartRows.map((row, y) => [...row].map((cell, x) =>
          cell === "x" && cross((x - 3) * 7, (y - 2.5) * 7, 8)
        ))}
      </g>
      {[-2, -1, 0, 1, 2].map(y => cross(14, 22 + y * 6, 6.5))}
      {cross(8, 22, 6.5)}
      {cross(20, 22, 6.5)}
      {cross(22, 53, 8)}
      {cross(78, 6, 6)}
      {cross(91, 16, 8)}
      {cross(90, 49, 8)}
    </svg>
  );
}

function animateRsvp(link: HTMLAnchorElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  link.querySelector("img")?.animate(
    [{ transform: "translateY(0)" }, { transform: "translateY(-2px)", offset: .32 }, { transform: "translateY(0)" }],
    { duration: 540, easing: "ease-in-out" },
  );
  link.querySelectorAll(".nav-stitches i").forEach((stitch, index) => {
    stitch.animate([
      { opacity: 0, transform: "scale(.35) rotate(-30deg)" },
      { opacity: 1, transform: "scale(1.15)", offset: .18 },
      { opacity: 1, transform: "scale(1)", offset: .34 },
      { opacity: 1, transform: "scale(1)", offset: .72 },
      { opacity: 0, transform: "scale(.65)" },
    ], { duration: 620, delay: index * 65, easing: "ease-out" });
  });
}

export default function WeddingContent({ onlineRsvp }: { onlineRsvp: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("top");
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);
  const wedding = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const rsvp = useRef<HTMLDetailsElement>(null);
  const pending = useRef<string | null>(null);

  function navigateTo(id: string) {
    if (id === "rsvp" && rsvp.current) rsvp.current.open = true;
    pending.current = id;
    setActive(id);
    setMenuOpen(false);
  }

  useEffect(() => {
    // Expanding the RSVP, attire, or FAQ moves the text below it.
    if (!wedding.current) return;
    // Refresh each reveal without resetting an in-progress anchor scroll.
    const observer = new ResizeObserver(() => {
      for (const trigger of ScrollTrigger.getAll()) {
        if (trigger.trigger?.matches(".scroll-reveal")) trigger.refresh();
      }
    });
    observer.observe(wedding.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function revealRsvp() {
      if (location.hash === "#rsvp" && rsvp.current) rsvp.current.open = true;
    }
    revealRsvp();
    window.addEventListener("hashchange", revealRsvp);
    return () => window.removeEventListener("hashchange", revealRsvp);
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const hero = document.querySelector<HTMLElement>(".embroidered-hero")!;
    // Track page order even though RSVP comes last in the header.
    const sections = Array.from(document.querySelectorAll<HTMLElement>(".embroidery-section, #rsvp, #buddymoon"));
    function update() {
      const edge = header.current?.offsetHeight ?? 0;
      // The scalloped hem extends below the hero's layout box.
      setScrolled(hero.getBoundingClientRect().top + hero.scrollHeight <= edge);
      const current = sections.filter(section => section.getBoundingClientRect().top <= edge + 32).pop();
      // The FAQ can be shorter than the screen, so its heading may never reach the header.
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const activeSection = current?.id === "buddymoon" ? "schedule" : current?.id;
      if (!pending.current) setActive(atEnd ? sections[sections.length - 1].id : activeSection ?? "top");
    }
    function settle() {
      pending.current = null;
      update();
    }
    function resize() {
      if (desktop.matches) setMenuOpen(false);
      settle();
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("scrollend", settle);
    window.addEventListener("wheel", settle, { passive: true });
    window.addEventListener("touchstart", settle, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("scrollend", settle);
      window.removeEventListener("wheel", settle);
      window.removeEventListener("touchstart", settle);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function focusOutside(event: FocusEvent) {
      if (!header.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("focusin", focusOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("focusin", focusOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [menuOpen]);

  return (
    <main ref={wedding} className="wedding-fabric embroidered-wedding" id="top">
      <a className="wedding-skip" href="#schedule">Skip to the schedule</a>
      <header ref={header} className="embroidery-header" data-scrolled={scrolled} data-open={menuOpen}>
        <a className="mobile-home" href="#top" onClick={() => navigateTo("top")}>
          <Image unoptimized src={`${assets}camandjon-script.webp`} alt="Cam & Jon – back to top" width={1624} height={541} />
        </a>
        <a
          className="mobile-rsvp"
          href="#rsvp"
          aria-current={active === "rsvp" ? "location" : undefined}
          onPointerEnter={event => animateRsvp(event.currentTarget)}
          onFocus={event => {
            if (event.currentTarget.matches(":focus-visible")) animateRsvp(event.currentTarget);
          }}
          onClick={() => navigateTo("rsvp")}
        >
          <Image unoptimized src={`${assets}menursvp.webp`} alt="RSVP" width={340} height={136} />
          <span className="nav-stitches" aria-hidden="true"><i /><i /><i /></span>
        </a>
        <button ref={toggle} className="embroidery-menu" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="wedding-navigation" onClick={() => setMenuOpen(!menuOpen)}>
          <span className="menu-rows" aria-hidden="true"><i /><i /><i /></span>
        </button>
        <nav id="wedding-navigation" aria-label="Wedding navigation">
          {navigation.map(({ label, id, art, width, height }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => navigateTo(id)}>
              <Image className="nav-art" unoptimized src={`${assets}${art}.webp`}
                alt={label} width={width} height={height} style={{ width: width / 4 }} />
              <span className="nav-stitches" aria-hidden="true"><i /><i /><i /></span>
            </a>
          ))}
        </nav>
      </header>
      <div className="menu-backdrop" aria-hidden="true" onClick={() => setMenuOpen(false)} />

      <section className="pina-panel embroidered-hero" aria-labelledby="couple-heading">
        <IslandStitches />
        <Burda />
        <CouplePhoto />
        <h1 id="couple-heading"><Image unoptimized src={`${assets}camandjon-script.webp`} alt="Cam & Jon" width={1624} height={541} preload /></h1>
        <p className="wedding-date">November 28 – 29, 2027<br />Boracay Island, Philippines</p>
      </section>

      <div className="mustard-linen mustard-sections">
        <div className="wedding-welcome">
          <ScrollReveal>We can’t wait to share one of our favorite places with our favorite people.</ScrollReveal>
          <ScrollReveal>We know it’s a long journey to Boracay for many of you, but we hope you’ll join us for a little island escape in good company.</ScrollReveal>
        </div>
        <section className="embroidery-section schedule-section" id="schedule" aria-labelledby="schedule-heading">
          <h2 id="schedule-heading" className="stitched-heading">
            <HeadingStitches />
            <Image unoptimized src={`${assets}schedule-script.webp`} alt="Schedule" width={960} height={320} />
            <HeadingStitches />
          </h2>
          <div className="wedding-events">
            <article className="wedding-event">
              <div className="venue-picture"><Image unoptimized src={`${assets}DiscoveryShores.webp`} alt="Discovery Shores Boracay beside the beach" width={700} height={700} sizes="(max-width: 600px) 35vw, 200px" /><Artwork file="orchid" className="venue-orchid" /></div>
              <h3>
                <Image unoptimized src={`${assets}SundayNov28.webp`} alt="Sunday, November 28" width={800} height={98} />
              </h3>
              <h4 className="schedule-event-title">Sunset Salu-Salo</h4>
              <p className="schedule-venue">Discovery Shores Boracay</p>
              <p className="schedule-detail"><strong>4:30 PM · Sunset Gathering</strong>Join us on White Beach for one of Boracay’s famous sunsets.</p>
              <p className="schedule-detail"><strong>After Sunset · Filipino Boodle Fight</strong>Gather around for a traditional Filipino feast, served on banana leaves and enjoyed with your hands.</p>
              <details id="welcome-attire">
                <summary><span>What to wear <em>Colorful Resort Chic</em></span></summary>
                <p>Think bold colors, playful prints, and breezy silhouettes.</p>
                <p><strong>For the ladies</strong><br />Flowy dresses, matching sets, and statement accessories.</p>
                <AttireMoodboard
                  board="resort"
                  src="/wedding/island-sundowner-moodboard.webp"
                  alt="Colorful Resort Chic outfit ideas with bright dresses, a printed shorts set, a palm-print skirt, woven bags and sunglasses"
                />
                <p><strong>For the gentlemen</strong><br />Colorful or embroidered shirts, shorts or relaxed trousers, and loafers or dress sandals.</p>
                <AttireMoodboard
                  board="shirts"
                  src="/wedding/island-sundowner-men.webp"
                  alt="Men’s Colorful Resort Chic outfit ideas with embroidered and printed shirts, relaxed trousers, sandals and sunglasses"
                />
              </details>
              <details>
                <summary>Getting there</summary>
                <p>We’re arranging shuttles and will share the schedule here closer to the wedding.</p>
              </details>
            </article>
            <article className="wedding-event">
              <div className="venue-picture"><Image unoptimized src={`${assets}ShangBoracay.webp`} alt="Shangri-La Boracay nestled along the coast" width={794} height={794} sizes="(max-width: 600px) 35vw, 200px" /><Artwork file="birdsofparadise" className="venue-flower" /></div>
              <h3>
                <Image unoptimized src={`${assets}MondayNov29.webp`} alt="Monday, November 29" width={800} height={98} />
              </h3>
              <h4 className="schedule-event-title">Wedding Day</h4>
              <p className="schedule-venue">Shangri-La Boracay</p>
              <p className="schedule-detail"><strong>3:30 PM · Wedding Ceremony</strong>Alon Garden</p>
              <p className="schedule-detail"><strong>4:30 PM · Cocktails</strong></p>
              <p className="schedule-detail"><strong>6 PM · Dinner Reception</strong>Punta Bunga Beach</p>
              <p className="schedule-detail"><strong>10 PM · After-Party</strong>Sagana Ballroom<br />We’ll move indoors to dance the night away!</p>
              <details id="wedding-attire">
                <summary><span>What to wear <em>Island Formal</em></span></summary>
                <p><strong>For the ladies</strong><br />Elegant maxi dresses or gowns in light, flowing fabrics. Ankle-length hems work best on the sand.</p>
                <AttireMoodboard
                  board="formal"
                  src="/wedding/island-formal-women.webp"
                  alt="Women’s Island Formal outfit ideas with draped, pleated, and ruffled gowns in shades of blue, teal, green, yellow, coral, and fuchsia"
                />
                <p><strong>For the gentlemen</strong><br />A lightweight suit or formal Barong Tagalog with tailored trousers. Ties optional.</p>
                <AttireMoodboard
                  board="suits"
                  src="/wedding/island-formal-men.webp"
                  alt="Men’s Island Formal looks with pastel suits, an olive blazer with cream trousers, and embroidered Barong Tagalog shirts, including a close-up of landscape embroidery"
                />
                <p><strong>A note on footwear</strong><br />We’ll be on grass and sand, so we recommend block heels, wedges, or dressy flats. Bring sandals for dancing.</p>
              </details>
              <details>
                <summary>Getting there</summary>
                <p>We’re arranging shuttles and will share the schedule here closer to the wedding.</p>
              </details>
            </article>
          </div>
          <section className="schedule-farewell" aria-labelledby="farewell-heading">
            <time dateTime="2027-11-30">Tuesday, November 30</time>
            <h3 id="farewell-heading" lang="fil">Paalam</h3>
            <p>Nothing formal planned for the morning! We’ll (try our best to) be at Shangri-La’s breakfast buffet to say goodbye to guests heading out.</p>
          </section>
          <div className="schedule-rsvp" id="rsvp">
            <Artwork file="Heart" />
            <h3>Will you be joining us?</h3>
            <p>Kindly RSVP by <time dateTime="2027-05-01">Saturday, May 1, 2027</time>.</p>
            <details ref={rsvp} id="rsvp-details">
              <summary>
                <span className="rsvp-cta">RSVP</span>
                <span className="rsvp-close">Hide RSVP form</span>
              </summary>
              <WeddingRsvp online={onlineRsvp} />
            </details>
          </div>
          <section id="buddymoon" className="buddymoon-invitation" aria-labelledby="buddymoon-heading">
            <h3 id="buddymoon-heading">
              <Image unoptimized src={`${assets}buddymoon-script.svg`} alt="Buddymoon" width={784} height={174} />
              in El Nido, Palawan
            </h3>
            <p><strong>November&nbsp;30 to December&nbsp;3, 2027</strong></p>
            <ScrollReveal>We’d love a few more days with you. Come island hopping with us and explore El Nido’s hidden lagoons.</ScrollReveal>
            <ScrollReveal>We’ll fly directly from Caticlan on November&nbsp;30. Let us know if you’re interested. No commitment needed.</ScrollReveal>
          </section>
        </section>

        <section className="embroidery-section travel-section" id="travel" aria-labelledby="travel-heading">
          <h2 id="travel-heading" className="stitched-heading travel-heading">
            <HeadingStitches />
            <Image unoptimized src={`${assets}travelandstay-script.webp`} alt="Travel & Stay" width={1200} height={400} />
            <HeadingStitches />
          </h2>
          <div className="travel-details">
            <section className="reservation-details" aria-labelledby="arrival-heading">
              <h3 id="arrival-heading">When to arrive</h3>
              <p>We’d recommend getting to Boracay by <strong>Saturday, November 27</strong>, so you have time to settle in and enjoy the island, especially after a long flight from the US.</p>
              <p>If you’re arriving on <strong>Sunday, November 28</strong>, give yourself plenty of time for the airport and boat transfers. Check-in at Shangri-La starts at <strong>2 PM</strong>, and we’ll kick off the weekend with our Sunset Salu-Salo at <strong>4:30 PM</strong>.</p>
              <p>Let us know if you’ll be on the island by the 27th! We might plan a little get-together.</p>
            </section>
            <article>
              <h3>Where to stay</h3>
              <p>We’ll be staying at <strong><a href="https://www.shangri-la.com/boracay/boracayresort/">Shangri-La Boracay</a></strong>, where we’re getting married. We’d love for you to join us there for the weekend!</p>
              <p>Late November marks the start of Boracay’s high season, so we recommend <strong>booking your stay early</strong> to get your first choice of room.</p>
              <section className="stay-group" aria-labelledby="rooms-heading">
                <h4 id="rooms-heading">Wedding rates</h4>
                <p>Our special rates are available from <strong>November 26 to December 2, 2027</strong>, with a <strong>two-night minimum</strong>.</p>
                <details className="travel-dropdown">
                  <summary>Rates &amp; what’s included</summary>
                  <table className="guest-rates">
                    <thead><tr><th scope="col">Room type</th><th scope="col">Nightly total</th></tr></thead>
                    <tbody>{roomRates.map(([room, rate]) => (
                      <tr key={room}><th scope="row">{room}</th><td>₱{rate}<br /><small>≈ {approximateUsd(rate)}</small></td></tr>
                    ))}</tbody>
                  </table>
                  <p>Deluxe Rooms, Premier Seaview Rooms and Seaview Suites include the following perks for two adults and up to two children.</p>
                  <ul className="travel-list">
                    <li><strong>Breakfast</strong> for adults and children ages 5 and under.</li>
                    <li><strong>Round-trip land and speedboat transfers</strong> from Caticlan Airport for adults and children ages 11 and under.</li>
                  </ul>
                  <p>The <strong>Seaview Suite</strong> also includes butler service.</p>
                  <p>An extra guest is ₱4,289.25 (about {approximateUsd("4,289.25")}) per night.</p>
                  <p className="exchange-note">USD estimates use <a href="https://www.bsp.gov.ph/statistics/external/day99_data.aspx">₱{pesosPerUsd} per US$1 (BSP, Dec 23, 2026)</a>. The rate may change before you pay.</p>
                  <p><a href="/wedding/room-rates.png">View the hotel’s full rate sheet and inclusions</a></p>
                </details>
                <details className="travel-dropdown">
                  <summary>Guests per room</summary>
                  <p>Children are ages 11 and under.</p>
                  <dl>
                    <dt>Deluxe Room, Deluxe Seaview Room, Premier Seaview Room, and Seaview Suite</dt>
                    <dd>2 adults and 2 children, or 3 adults only.</dd>
                    <dt>Premier Family Room</dt>
                    <dd>2 adults and 2 children, 3 adults and 1 child, or 4 adults only.</dd>
                  </dl>
                  <p>There’s an extra charge for each adult after the first two. Connecting rooms are subject to availability.</p>
                  <p>Let us know if you’d like help finding a roommate.</p>
                </details>
                <details className="travel-dropdown" id="booking-heading">
                  <summary>How to book</summary>
                  <p>Email <a href={reservationLink}>reservations.slbo@shangri-la.com</a> and copy {reservationCc}.</p>
                  <p><strong>Subject:</strong> {reservationSubject}</p>
                  <p>Please include:</p>
                  <ul className="travel-list">
                    {reservationFields.map(field => <li key={field}>{field}</li>)}
                  </ul>
                  <p>No upfront payment needed. Shangri-La will email you a secure payment link <strong>120 days before check-in</strong>, when payment is due.</p>
                </details>
                <p className="villa-note"><strong>Villas</strong> aren’t included in our wedding rates. <a href="https://www.shangri-la.com/boracay/boracayresort/rooms-suites/">Browse your options</a> or <a href="mailto:reservations.slbo@shangri-la.com">contact the resort directly</a>.</p>
              </section>
              <section className="stay-group white-beach-options" aria-labelledby="white-beach-heading">
                <h4 id="white-beach-heading">Other places to stay</h4>
                <p>We love <strong>Station 1</strong> for its quieter stretch of White Beach, just a short stroll from the island’s restaurants and nightlife.</p>
                <p>We recommend <strong><a href="https://www.thelindhotels.com/boracay/">The Lind</a></strong> and <strong><a href="https://www.discoveryboracay.com/">Discovery Shores</a></strong>, where we’ll be hosting our Sunset Salu-Salo. If you’re thinking of staying at Discovery, let us know! We may be able to arrange a special group rate.</p>
                <p>For those who prefer to be closer to the action, <strong><a href="https://www.henann.com/henanncrystalsands/">Henann Crystal Sands</a></strong> is just steps from D’Mall and a short walk from Station 2.</p>
              </section>
            </article>
            <article>
              <h3>Getting to Boracay</h3>
              <p><strong>Manila → Caticlan → Boracay</strong><br />From Manila, you’re just a short flight and a boat ride away from the beach.</p>
              <p>With <a href="https://flights.philippineairlines.com/en-us/flights-to-boracay-caticlan">Philippine Airlines</a>, you can fly from the US to <strong>Boracay (Caticlan, MPH)</strong> on one ticket with a layover in Manila.</p>
              <h4>Step 1. Fly to Manila (MNL)</h4>
              <p>Here are a few routes from the US. Check with your airline for the latest schedules.</p>
              {manilaFlights.map(({ city, origin, nonstop, connections }) => (
                <details className="travel-dropdown" key={origin}>
                  <summary>From {city} ({origin})</summary>
                  <h5>Nonstop</h5>
                  {nonstop}
                  <span className="flight-path">{origin} → MNL</span>
                  <h5>One stop</h5>
                  <ul className="flight-options">
                    {connections.map(({ via, airport, airlines }) => (
                      <li key={via}>
                        <strong>Via {via}</strong> · {airlines}
                        <span className="flight-path">{origin} → {airport} → MNL</span>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
              <h4>Step 2. Fly to Caticlan (MPH)</h4>
              <p>Caticlan, the closest airport to Boracay, is a <strong>45-minute flight</strong> from Manila. Connect the same day or spend a night or two exploring Manila. Find <a href="#manila">our recommendations in the FAQ</a>.</p>
              <ul className="travel-list">
                <li><a href="https://www.philippineairlines.com/">Philippine Airlines</a></li>
                <li><a href="https://www.cebupacificair.com/">Cebu Pacific Air</a></li>
                <li><a href="https://www.airasia.com/en/gb">AirAsia</a></li>
              </ul>
              <h4>Step 3. Take a boat to Boracay</h4>
              <p>From Caticlan Airport, it’s a <strong>5- to 10-minute drive</strong> to the jetty, followed by a short boat ride to Boracay. Your hotel can help arrange both.</p>
              <h4>Transfers to Shangri-La</h4>
              <p>Shangri-La will pick you up at Caticlan Airport and take you to the <strong>Mabuhay Centre</strong>, its lounge at the port. From there, a <strong>15-minute speedboat ride</strong> takes you straight to the resort’s private jetty (White Lotus style 😎).</p>
              <h4>Other airport transfer options</h4>
              <p>These companies offer shared and private door-to-door transfers.</p>
              <ul className="travel-list">
                <li><a href="https://www.facebook.com/layodstransport/">Layod’s Travel &amp; Tours</a></li>
                <li><a href="https://www.southwesttours.com.ph/">Southwest Travel &amp; Tours</a></li>
                <li><a href="https://www.myboracayguide.com/">MyBoracayGuide</a></li>
              </ul>
              <h4>Getting around Boracay</h4>
              <p>Hop on your hotel’s <strong>complimentary shuttle</strong> or flag down an e-trike. Shangri-La’s shuttle runs to and from D’Mall on White Beach.</p>
              <p>We’d budget <strong>around ₱300 (~{approximateUsd("300")}) each way</strong> for a private e-trike between Shangri-La and White Beach. Trips within Stations 1 to 3 are usually cheaper. Confirm the fare before hopping in.</p>
              <p>Feel free to message either of us with any questions.</p>
            </article>
          </div>
        </section>

        <section className="embroidery-section faq-section" id="faq" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="stitched-heading faq-heading">
            <HeadingStitches />
            <Image unoptimized src={`${assets}faq-script.webp`} alt="FAQ" width={640} height={320} />
            <HeadingStitches />
          </h2>
          <div className="wedding-faqs">
            <details>
              <summary>Can I bring a plus-one?</summary>
              <p>We can only accommodate guests named on your invitation. If your personal situation changes&nbsp;😉, reach out to Cam or Jon and we’ll see what we can do.</p>
            </details>
            <details>
              <summary>Are children welcome?</summary>
              <p>Absolutely! We’d love to celebrate with your little ones. Just let us know if they’re joining.</p>
              <p>Shangri-La offers an <a href="https://www.shangri-la.com/boracay/boracayresort/for-kids/">indoor playground</a> and <a href="https://www.shangri-la.com/boracay/boracayresort/about/services-facilities/">babysitting</a> for children ages 4 and up. <a href="mailto:boracay@shangri-la.com">Contact the resort</a> for rates and availability.</p>
            </details>
            <details>
              <summary>Do I need a visa?</summary>
              <p>Passport holders from most countries, including the US, can visit the Philippines visa-free for up to <strong>30 days</strong>. Check the <a href="https://evisa.gov.ph/page/policy?l1=Non-Immigrant%20Visas&amp;l2=Free%20to%20enter%20the%20Philippines%20without%20Visa">official entry requirements</a> for your passport before traveling.</p>
            </details>
            <details>
              <summary>When should I complete the eTravel form?</summary>
              <p><strong>Before arrival:</strong> If you’re flying in from abroad, complete the free <a href="https://etravel.gov.ph/">eTravel form</a> within 72 hours before you arrive in the Philippines. Save a screenshot of your QR code for boarding.</p>
              <p><strong>Before departure:</strong> If you’re a Filipino citizen, complete the form again within 72 hours before you leave the Philippines. Foreign visitors don’t need to submit a departure form.</p>
            </details>
            <details>
              <summary>Can I split my stay between Shangri-La and another resort?</summary>
              <p>Yes! You can spend a few days at another resort before or after the wedding and still use Shangri-La’s airport and speedboat transfers. Just <a href="mailto:reservations.slbo@shangri-la.com">email Shangri-La’s reservations team</a> ahead of time with your travel dates and where you’ll be staying.</p>
            </details>
            <details>
              <summary>What should I pack?</summary>
              <p>Swimwear, light layers, sunscreen, sunglasses, insect repellent, and shoes suitable for grass and sand.</p>
              <p>Most major hotels and restaurants accept credit cards, but we highly recommend carrying <strong>cash in Philippine pesos</strong>, especially outside Manila. Small bills come in handy. You can also pay with <a href="https://help.gcash.com/hc/en-us/articles/53417886058521-How-to-create-a-GTourist-account-on-GCash">GCash</a> where accepted.</p>
              <p>Save a little suitcase space for <em>pasalubong</em> (gifts to bring home).</p>
            </details>
            <details>
              <summary>How can I book hair and makeup for the wedding?</summary>
              <p>For rates and appointments, contact our wedding coordinator, <strong>Events by Amanda Tirol</strong>.</p>
              <p>Call <a href="tel:+639175396220">+63 917 539 6220</a> or <a href="tel:+639989885962">+63 998 988 5962</a> Monday through Friday, 10 AM to 6 PM (Philippine time).</p>
            </details>
            <details className="manila-guide">
              <summary>What are your recos for Manila?</summary>
              <h3 id="manila">Where to stay</h3>
              <p>We’d stay in <strong>Bonifacio Global City (BGC)</strong>. It’s easy to explore on foot and reminds us a little of Singapore.</p>
              <p>Our pick is <ManilaMapLink>Shangri-La The Fort</ManilaMapLink>. It’s right in the middle of the action, with comfy rooms and a great breakfast spread. The hotel’s incredible gym, <a href="https://www.shangri-la.com/manila/shangrilaatthefort/health-leisure/health-club/">Kerry Sports Manila</a>, is Jon’s favorite place in the city (LOL). <ManilaMapLink>Grand Hyatt Manila</ManilaMapLink> is another great option.</p>
              <h3>Getting around Manila</h3>
              <p>Before you arrive, <a href="https://www.grab.com/ph/download/">download Grab</a>, Southeast Asia’s version of Uber. We’d skip the taxis and book rides through the app.</p>
              <p>Manila traffic is insane, especially during weekday rush hour. Plan accordingly, especially if you’re catching a flight!</p>
              <h3>Casual eats <span>₱₱</span></h3>
              <ul className="travel-list">
                <li><ManilaMapLink>Manam</ManilaMapLink> is a must for Filipino comfort food. Order the crispy sisig and watermelon sinigang. If you’re there for breakfast, try the pork tocino.</li>
                <li><ManilaMapLink>Wildflour</ManilaMapLink> is great for brunch. Grab a pastry for the road.</li>
                <li><ManilaMapLink>Mendokoro Ramenba</ManilaMapLink> is Cam’s favorite ramen spot.</li>
              </ul>
              <h3>Worth the splurge <span>₱₱₱₱</span></h3>
              <p>Each of these three restaurants earned one Michelin star in the <a href="https://guide.michelin.com/us/en/article/michelin-guide-ceremony/philippines-full-selection-2027">2027 Michelin Guide</a>.</p>
              <ul className="travel-list">
                <li><ManilaMapLink>Gallery by Chele</ManilaMapLink> in BGC is our top pick. We loved it so much we went back for round two. Go for the tasting menu.</li>
                <li><ManilaMapLink area="Rockwell Center, Makati">Hapag</ManilaMapLink> in Makati’s Rockwell Center serves a Filipino tasting menu featuring local ingredients.</li>
                <li><ManilaMapLink area="Karrivin Plaza, Makati">Toyo Eatery</ManilaMapLink> in Makati is another favorite. It ranked No. 42 on the 2025 list of <a href="https://www.the50.com/stories/News/asias-50-best-restaurants-2025-1-50-the-list-revealed.html">Asia’s 50 Best Restaurants</a>.</li>
              </ul>
            </details>
            <details>
              <summary>What are your recos for Boracay?</summary>
              <p>Boracay is the ultimate destination for beach bumming:</p>
              <ul className="travel-list">
                <li>Treat yourself to a massage.</li>
                <li>Order a ripe mango shake. MUST.</li>
                <li>Kick off your flip-flops and stroll along White Beach’s powder-soft sand.</li>
                <li>Take a dip in Boracay’s famously shallow, calm waters. <BeachVideo /></li>
                <li>Enjoy dinner by the water on White Beach.</li>
                <li>Try a local beer like San Miguel Pale Pilsen or Red Horse, best served ice-cold.</li>
                <li>Explore D’Mall for local finds and souvenirs.</li>
                <li>Catch the sunset aboard a <em>paraw</em>, a traditional Filipino sailboat.</li>
                <li>Go parasailing or try kitesurfing at Bulabog Beach.</li>
              </ul>
              <p>Also, if you’re staying at <strong>Shang</strong>, don’t miss the breakfast buffet. It’s S-tier! Check out the resort’s <a href="https://www.shangri-la.com/boracay/boracayresort/sports-recreation/">daily activities</a> and save a meal for <a href="https://www.shangri-la.com/boracay/boracayresort/dining/restaurants/sirena/">Sirena</a>, a clifftop seafood restaurant with epic views of Punta Bunga Beach.</p>
            </details>
            <details>
              <summary>Do you have a wedding registry?</summary>
              <p>We know the time, effort and love it takes to join us in Boracay (srsly 😭). Sharing this celebration with you is truly the greatest gift of all. If you still wish to spoil us, you can contribute to our honeymoon fund via <a href="https://venmo.com/u/Cam-Carag" target="_blank" rel="noopener noreferrer">Venmo</a> or Zelle (<strong>+1 857-265-1519</strong>).</p>
            </details>
          </div>
        </section>
        <section id="before-boracay" className="before-boracay" aria-labelledby="story-heading">
          <h2 id="story-heading">Before Boracay</h2>
          <ScrollReveal>Jon wore basketball shorts on our first date. Our second was the first of many hotpot nights.</ScrollReveal>
          <Link href="/save-the-date" prefetch={false}>
            Explore our original Save the Date <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
      <footer id="closing" className="embroidery-footer">
        <ClosingVideo />
        <div className="footer-invitation">
          <Artwork file="Heart" />
          <h2>
            We hope to see you in{" "}
            <Image unoptimized src={`${assets}boracay-script.svg`} alt="Boracay!" width={624} height={174} />
          </h2>
          <a className="rsvp-cta" href="#rsvp" onClick={() => navigateTo("rsvp")}>RSVP</a>
          <p>With love, Cam & Jon</p>
        </div>
        <a className="footer-top" href="#top">Back to the top</a>
      </footer>
    </main>
  );
}
