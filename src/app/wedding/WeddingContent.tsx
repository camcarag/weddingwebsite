"use client";

import Image from "next/image";
import WeddingRsvp from "@/components/WeddingRsvp";
import AttireMoodboard from "./AttireMoodboard";
import IslandStitches, { Burda } from "./IslandStitches";
import { useEffect, useId, useRef, useState } from "react";

const assets = "/wedding/embroidery/";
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
const reservationLink = `mailto:reservations.slbo@shangri-la.com?cc=boracayweddings@yahoo.com&subject=${encodeURIComponent(reservationSubject)}&body=${encodeURIComponent(reservationBody)}`;

function Artwork({ file, className = "" }: { file: string; className?: string }) {
  return <Image unoptimized src={`${assets}${file}.webp`} alt="" aria-hidden="true" width={1081} height={1081} className={`stitch-art ${className}`} />;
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
    const sections = Array.from(document.querySelectorAll<HTMLElement>(".embroidery-section, #rsvp"));
    function update() {
      const edge = header.current?.offsetHeight ?? 0;
      // The scalloped hem extends below the hero's layout box.
      setScrolled(hero.getBoundingClientRect().top + hero.scrollHeight <= edge);
      const current = sections.filter(section => section.getBoundingClientRect().top <= edge + 32).pop();
      // The FAQ can be shorter than the screen, so its heading may never reach the header.
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (!pending.current) setActive(atEnd ? sections[sections.length - 1].id : current?.id ?? "top");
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
    function outside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [menuOpen]);

  return (
    <main className="embroidered-wedding" id="top">
      <a className="wedding-skip" href="#schedule">Skip to the schedule</a>
      <header ref={header} className="embroidery-header" data-scrolled={scrolled}>
        <a className="mobile-home" href="#top" onClick={() => setMenuOpen(false)}>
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
        <nav id="wedding-navigation" aria-label="Wedding navigation" data-open={menuOpen}>
          {navigation.map(({ label, id, art, width, height }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => navigateTo(id)}>
              <span className="mobile-nav-label">{label}</span>
              <Image className="desktop-nav-art" unoptimized src={`${assets}${art}.webp`}
                alt={label} width={width} height={height} style={{ width: width / 4 }} />
              <span className="nav-stitches" aria-hidden="true"><i /><i /><i /></span>
            </a>
          ))}
        </nav>
      </header>

      <section className="embroidered-hero" aria-labelledby="couple-heading">
        <IslandStitches />
        <Burda />
        <div className="couple-photo">
          <Image unoptimized className="couple-portrait" src={`${assets}blackandwhitecamandjon.webp`} alt="Cam and Jon smiling together on the beach in Boracay" width={1448} height={1086} sizes="(max-width: 600px) 70vw, 450px" preload />
          <Artwork file="Sun" className="hero-sun" />
          <Artwork file="Heart" className="hero-heart" />
        </div>
        <h1 id="couple-heading"><Image unoptimized src={`${assets}camandjon-script.webp`} alt="Cam & Jon" width={1624} height={541} preload /></h1>
        <p className="wedding-date">November 28 – 29, 2027<br />Boracay Island, Philippines</p>
      </section>

      <div className="mustard-sections">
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
              <h4 className="schedule-event-title">Island Sundowner</h4>
              <p className="schedule-venue">Discovery Shores Boracay</p>
              <p className="schedule-detail"><strong>4:30 PM · Sunset Gathering</strong>Join us on White Beach for one of Boracay’s famous sunsets.</p>
              <p className="schedule-detail"><strong>After Sunset · Filipino Boodle Fight</strong>Gather around for a traditional Filipino feast, served on banana leaves and enjoyed with your hands!</p>
              <details id="welcome-attire">
                <summary>What to wear</summary>
                <h5>Colorful Resort Chic</h5>
                <p>Think bold colors, playful prints, breezy silhouettes, and unexpected details. Have fun with your favorite resort pieces and dress for a colorful evening by the sea.</p>
                <p><strong>For the ladies</strong><br />Flowy dresses, vibrant separates, matching sets, and statement accessories.</p>
                <AttireMoodboard
                  board="resort"
                  src="/wedding/island-sundowner-moodboard.webp"
                  alt="Colorful Resort Chic outfit ideas with bright dresses, a printed shorts set, a palm-print skirt, woven bags and sunglasses"
                />
                <p><strong>For the gentlemen</strong><br />Colorful, embroidered, or printed short-sleeved shirts paired with relaxed trousers, loafers, or dress sandals.</p>
                <AttireMoodboard
                  board="shirts"
                  src="/wedding/island-sundowner-men.webp"
                  alt="Men’s Colorful Resort Chic outfit ideas with embroidered and printed shirts, relaxed trousers, sandals and sunglasses"
                />
              </details>
              <details>
                <summary>Getting to the Island Sundowner</summary>
                <p>We’ll share the shuttle schedule here closer to the wedding.</p>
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
                <summary>What to wear</summary>
                <h5>Island Formal</h5>
                <p>We’d love to see you dressed up for our wedding day, with a nod to our island setting.</p>
                <p><strong>For the ladies</strong><br />We recommend elegant maxi dresses or gowns in light, flowing fabrics. An ankle-length hem will help keep your dress out of the sand.</p>
                <AttireMoodboard
                  board="formal"
                  src="/wedding/island-formal-women.webp"
                  alt="Women’s Island Formal outfit ideas with draped, pleated, and ruffled gowns in shades of blue, teal, green, yellow, coral, and fuchsia"
                />
                <p><strong>For the gentlemen</strong><br />A lightweight suit or a formal Barong Tagalog with tailored trousers. Ties are optional.</p>
                <AttireMoodboard
                  board="suits"
                  src="/wedding/island-formal-men.webp"
                  alt="Men’s Island Formal looks with pastel suits, an olive blazer with cream trousers, and embroidered Barong Tagalog shirts, including a close-up of landscape embroidery"
                />
                <p><strong>A note on footwear</strong><br />Our ceremony is in the garden and our reception is on the beach. We recommend block heels, wedges, or dressy flats. Feel free to bring sandals for dancing in the sand!</p>
              </details>
              <details>
                <summary>Hair and makeup appointments</summary>
                <p>Our wedding coordinator, <strong>Events by Amanda Tirol</strong>, can help you book hair and makeup for the wedding day.</p>
                <p>Call <a href="tel:+639175396220">+63 917 539 6220</a> or <a href="tel:+639989885962">+63 998 988 5962</a> Monday–Friday, 10 AM–6 PM (Philippine time).</p>
              </details>
            </article>
          </div>
          <div className="schedule-rsvp" id="rsvp">
            <Artwork file="Heart" />
            <h3>Will you be joining us?</h3>
            <p>We’d love to celebrate with you in Boracay.</p>
            <details ref={rsvp} id="rsvp-details">
              <summary>
                <span className="rsvp-cta">RSVP</span>
                <span className="rsvp-close">Hide RSVP form</span>
              </summary>
              <WeddingRsvp online={onlineRsvp} />
            </details>
          </div>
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
              <p>We recommend arriving by <strong>Saturday, November 27</strong>, especially if you’re flying directly from the US, so you’ll have time to settle in before the Island Sundowner. Let us know if you’ll be there by Saturday! We may plan an optional activity for early arrivals. If you plan to arrive on <strong>Sunday, November 28</strong>, just allow time for the drive and boat ride from Caticlan. Check-in at Shangri-La starts at <strong>2 PM</strong>, and the Island Sundowner begins at <strong>4:30 PM at Discovery Shores</strong>.</p>
            </section>
            <article>
              <h3><Artwork file="palm" />Where to stay</h3>
              <p>We’ll be staying at <strong><a href="https://www.shangri-la.com/boracay/boracayresort/">Shangri-La Boracay</a></strong>, where our ceremony and reception will take place, and we’d love to have you there with us.</p>
              <p>Tucked away at the northern end of the island, the 5-star resort offers a quiet, private escape from the bustle of White Beach.</p>
              <section className="stay-group" aria-labelledby="rooms-heading">
                <h4 id="rooms-heading">Wedding rates</h4>
                <p>Our special rates at Shangri-La are available from <strong>November 26 to December 2, 2027</strong>, with a <strong>two-night minimum</strong>.</p>
                <details className="travel-dropdown">
                  <summary>Room rates &amp; inclusions</summary>
                  <table className="guest-rates">
                    <thead><tr><th scope="col">Room type</th><th scope="col">Nightly total</th></tr></thead>
                    <tbody>{roomRates.map(([room, rate]) => (
                      <tr key={room}><th scope="row">{room}</th><td>₱{rate}<br /><small>≈ {approximateUsd(rate)}</small></td></tr>
                    ))}</tbody>
                  </table>
                  <p>The <strong>Seaview Suite</strong> includes butler service.</p>
                  <p>An extra guest is ₱4,289.25 (about {approximateUsd("4,289.25")}) per night.</p>
                  <p className="exchange-note">USD estimates use <a href="https://www.bsp.gov.ph/statistics/external/day99_data.aspx">₱{pesosPerUsd} per US$1 (BSP, Dec 23, 2026)</a>. The rate may change before you pay.</p>
                  <p><a href="/wedding/room-rates.png">View the hotel’s full rate sheet and inclusions</a></p>
                </details>
                <details className="travel-dropdown">
                  <summary>Room capacity</summary>
                  <p>For these room limits, children are ages 11 and under.</p>
                  <dl>
                    <dt>Deluxe Room, Deluxe Seaview Room, Premier Seaview Room, and Seaview Suite</dt>
                    <dd>2 adults and 2 children, or 3 adults only.</dd>
                    <dt>Premier Family Room</dt>
                    <dd>2 adults and 2 children, 3 adults and 1 child, or 4 adults only.</dd>
                  </dl>
                  <p>For all room types, an extra charge applies for each adult after the first two. Connecting rooms are subject to availability.</p>
                  <p>Let us know if you want help finding a roommate!</p>
                </details>
                <details className="travel-dropdown" id="booking-heading">
                  <summary>Booking instructions</summary>
                  <p>Email <a href={reservationLink}>reservations.slbo@shangri-la.com</a> and copy boracayweddings@yahoo.com.</p>
                  <p><strong>Subject:</strong> {reservationSubject}</p>
                  <p>Please include:</p>
                  <ul className="travel-list">
                    {reservationFields.map(field => <li key={field}>{field}</li>)}
                  </ul>
                  <p>No payment is needed to reserve your room. Shangri-La will email you a secure credit card payment link <strong>120 days before check-in</strong>, when payment is due.</p>
                </details>
                <p className="villa-note"><strong>Prefer a villa?</strong> Wedding rates don’t apply to villas. For prices and availability, <a href="https://www.shangri-la.com/boracay/boracayresort/rooms-suites/">browse Shangri-La’s villas</a> or <a href="mailto:reservations.slbo@shangri-la.com">email the resort</a>.</p>
              </section>
              <section className="stay-group white-beach-options" aria-labelledby="white-beach-heading">
                <h4 id="white-beach-heading">Prefer to stay on White Beach?</h4>
                <p>If you’d like to be closer to the island’s restaurants, cafés, and nightlife, we recommend <strong>Station 1</strong>, a quieter stretch of Boracay’s famous White Beach.</p>
                <p>Two beachfront options are <strong><a href="https://www.discoveryboracay.com/">Discovery Shores</a></strong>, where we’ll host the Island Sundowner, and <strong><a href="https://www.thelindhotels.com/boracay/">The Lind</a></strong>.</p>
              </section>
            </article>
            <article>
              <h3><Artwork file="airplane" />Getting to Boracay</h3>
              <h4>Flying to Manila (MNL)</h4>
              <p>Flying from the US? Choose your departure city for a few ways to get to Manila. Check with the airline for flights on your travel dates.</p>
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
              <h4>Flying to Caticlan (MPH)</h4>
              <p>Fly into <strong>Caticlan Airport (MPH)</strong>, the closest airport to Boracay. From Manila, it’s about <strong>45 minutes</strong> in the air.</p>
              <p>If you’re flying through Manila, you can connect the same day or spend a night or two in the city and book your Caticlan flights separately.</p>
              <p>These airlines fly from Manila to Caticlan daily:</p>
              <ul className="travel-list">
                <li><a href="https://www.philippineairlines.com/">Philippine Airlines</a></li>
                <li><a href="https://www.cebupacificair.com/">Cebu Pacific Air</a></li>
                <li><a href="https://www.airasia.com/en/gb">AirAsia</a></li>
              </ul>
              <h4>Getting to the island</h4>
              <p>The drive from Caticlan Airport to the jetty takes <strong>5–10 minutes</strong>. From there, take a boat to Boracay. Your hotel can help arrange both transfers.</p>
              <h4>Staying at Shangri-La?</h4>
              <p>The resort will arrange your transfer from the airport to its private <strong>Mabuhay Lounge</strong> at the jetty. From there, it’s a <strong>10-minute speedboat ride</strong> directly to the resort’s private jetty.</p>
              <h4>Need an airport transfer?</h4>
              <p>If your stay doesn’t include airport transfers, these companies offer shared door-to-door and private transfers between Boracay and <strong>Caticlan Airport</strong>.</p>
              <ul className="travel-list">
                <li><a href="https://www.facebook.com/layodstransport/">Layod’s Travel &amp; Tours</a></li>
                <li><a href="https://www.southwesttours.com.ph/">Southwest Travel &amp; Tours</a></li>
                <li><a href="https://www.myboracayguide.com/">MyBoracayGuide</a></li>
              </ul>
              <p>Feel free to message either of us if you’d like help planning your trip!</p>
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
              <p>We can only accommodate guests named on your invitation.</p>
            </details>
            <details>
              <summary>Are children welcome?</summary>
              <p>Yes! We’d love to celebrate with your little ones. Just let us know if they’ll be joining us so we can plan accordingly.</p>
              <p>Shangri-La Boracay is a great place for families. Kids can play at the <a href="https://www.shangri-la.com/boracay/boracayresort/for-kids/">Adventure Zone</a>, the resort’s indoor playground. The resort also offers <a href="https://www.shangri-la.com/boracay/boracayresort/about/services-facilities/">babysitting</a> for children ages 4 and up. Please <a href="mailto:boracay@shangri-la.com">contact the resort</a> directly for rates and availability.</p>
            </details>
            <details>
              <summary>What should I know before traveling to the Philippines?</summary>
              <p>Travelers from many countries can visit the Philippines without a visa for up to <strong>30 days</strong>. Before booking, check the <a href="https://evisa.gov.ph/page/policy?l1=Non-Immigrant%20Visas&amp;l2=Free%20to%20enter%20the%20Philippines%20without%20Visa">official visa-free entry guidelines</a> to see which requirements and length of stay apply to your passport.</p>
              <p>Most travelers also need to complete the free <a href="https://etravel.gov.ph/">Philippine eTravel form</a> within 72 hours before arriving in the Philippines. Save a screenshot of your QR code, and check the <a href="https://etravel.gov.ph/frequently-asked-questions">latest requirements</a> before you fly.</p>
            </details>
            <details>
              <summary>What should I pack for Boracay?</summary>
              <p>Between celebrations, you’ll want swimwear, light layers, sunscreen, sunglasses, and insect repellent. For the wedding, pack shoes that work on grass and sand. Dressy flats, wedges, or block heels are all good options.</p>
              <p>Leave a little room in your suitcase for <em>pasalubong</em> (gifts to bring home)!</p>
            </details>
            <details>
              <summary>Where should I go while I’m in Boracay?</summary>
              <p>For a slow morning, head to <strong>Diniwid Beach</strong>, just beyond Station 1. Stop by <strong>D’Mall in Station 2</strong> for lunch, then take a sunset stroll along <strong>White Beach</strong> to watch the paraws sail by.</p>
              <p>Have another afternoon to spare? Take a tricycle to <strong>Puka Shell Beach</strong> on the northern tip of the island for a quieter stretch of sand.</p>
            </details>
            <details>
              <summary>Do you have a wedding registry?</summary>
              <p>Having you with us in Boracay is the greatest gift of all. If you’d like to contribute to our honeymoon fund, you can do so through <a href="https://venmo.com/u/Cam-Carag" target="_blank" rel="noopener noreferrer">Venmo</a> or Zelle (<strong>+1 857-265-1519</strong>).</p>
            </details>
          </div>
          <div className="travel-details buddymoon-invitation">
            <section className="reservation-details" aria-labelledby="buddymoon">
              <h3 id="buddymoon">Buddymoon in El Nido, Palawan</h3>
              <p>We’re organizing an optional buddymoon in <strong>El Nido, Palawan</strong> from <strong>November 30 to December 3, 2027</strong>. We plan to fly directly from Caticlan (MPH) to El Nido (ENI) the day after the wedding.</p>
              <p>Boracay is for beach bumming on powdery white sand. El Nido is for exploring hidden turquoise lagoons tucked between towering limestone cliffs.</p>
              <p>Thinking of joining us? Send either of us a message, even if you’re still deciding. No commitment needed! We’ll share more details later.</p>
            </section>
          </div>
        </section>
        <footer className="embroidery-footer">
          <Artwork file="Heart" />
          <p className="footer-invitation">We hope to see you in Boracay!</p>
          <a className="rsvp-cta" href="#rsvp" onClick={() => navigateTo("rsvp")}>RSVP</a>
          <p>With love, Cam & Jon</p>
          <a href="#top">Back to the top</a>
        </footer>
      </div>
    </main>
  );
}
