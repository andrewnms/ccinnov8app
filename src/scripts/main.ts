// Motion for the study page, rebuilt from how mammothmurals.com behaves.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, InertiaPlugin);
CustomEase.create("ease-secondary", "0.31,0.75,0.22,1");
CustomEase.create("ease-fade", "0.76, 0, 0.24, 1");
CustomEase.create("ease-transition", "0.16, 1, 0.35, 1");

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mm = gsap.matchMedia();

// Smooth scroll, driven by GSAP's ticker so ScrollTrigger reads the same frame.
const lenis = new Lenis({ duration: 0.8 });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
history.scrollRestoration = "manual";
lenis.scrollTo(0, { immediate: true, force: true });

// Giant one-line words fill their row exactly: binary-search the font size.
function fitText() {
  for (const el of $$("[data-fit-text]")) {
    const max = el.parentElement!.offsetWidth;
    if (!max) continue;
    let lo = 10, hi = 2500;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      el.style.fontSize = mid + "px";
      el.scrollWidth <= max ? (lo = mid) : (hi = mid);
    }
    el.style.fontSize = lo + "px";
  }
}
fitText();
let fitTimer = 0;
addEventListener("resize", () => { clearTimeout(fitTimer); fitTimer = window.setTimeout(fitText, 150); });

// Preloader fills as fonts and above-the-fold pictures land, then the hero
// writes itself in. Capped at 3s from page open so slow mobile data never waits on a picture.
function heroReady() {
  const bar = $(".preloader-bar");
  const imgs = $$<HTMLImageElement>(".hero-photo-img, .hero-reel-box img:first-of-type");
  const waits = [document.fonts.ready, ...imgs.map((img) => img.decode().catch(() => {}))];
  let done = 0;
  for (const w of waits) w.then(() => { if (bar) bar.style.transform = `scaleX(${++done / waits.length})`; });
  return Promise.race([Promise.all(waits), new Promise((r) => setTimeout(r, Math.max(0, 3000 - performance.now())))]);
}

heroReady().then(() => {
  fitText();
  ScrollTrigger.refresh();
  gsap.set("[data-hero-wrap]", { autoAlpha: 1 });
  gsap.to(".preloader", { autoAlpha: 0, duration: 0.4, ease: "ease-fade", delay: 0.21 });

  for (const el of $$("[data-split-text]")) {
    SplitText.create(el, {
      type: "lines", mask: "lines", autoSplit: true,
      onSplit: (s) => gsap.from(s.lines, { yPercent: 150, rotate: 0.001, ease: "ease-secondary", duration: 1, stagger: 0.0825, delay: 0.2 }),
    });
  }
  const tl = gsap.timeline({ delay: 0.3 });
  tl.from(".hero-btns > *", { autoAlpha: 0, yPercent: 100, ease: "ease-transition", duration: 1, stagger: 0.1 }, "+=0.1");
  mm.add("(min-width: 992px)", () => { tl.from(".hero-reel", { yPercent: 120, ease: "ease-transition", duration: 1 }, "-=0.5"); });
  mm.add("(max-width: 991px)", () => { tl.from(".hero-reel", { autoAlpha: 0, yPercent: 40, ease: "ease-transition", duration: 1 }, "-=0.5"); });

  // Link letters roll up one by one; the shadow copy rides in underneath.
  mm.add("(min-width: 768px)", () => {
    for (const link of $$("[data-link-stagger]")) {
      const text = $("[data-link-stagger-text]", link);
      if (!text) continue;
      const chars = SplitText.create(text, { type: "chars", charsClass: "stagger-char" }).chars;
      const roll = { duration: 0.4, ease: "ease-secondary", stagger: { each: 0.015 }, force3D: true };
      link.addEventListener("mouseenter", () => gsap.fromTo(chars, { y: "0em" }, { ...roll, y: "-1em" }));
      link.addEventListener("mouseleave", () => gsap.fromTo(chars, { y: "-1em" }, { ...roll, y: "0em" }));
    }
  });
});

// Set while the desktop strip is pinned: the page scroll position that centres a given letter.
let confessScrollTo: ((card: HTMLElement) => number) | null = null;

// Confessions: pin the strip and turn vertical scroll into a sideways walk through every letter.
// Created before the stacking triggers below so their positions include the pin's extra scroll.
{
  const box = $("[data-confess]"), track = $("[data-confess-track]");
  const count = $("[data-confess-count]"), bar = $("[data-confess-bar]");
  const cards = $$(".confess-card");
  // The counter names the letter nearest the middle of the screen; the bar shows how far along the strip is.
  const show = (progress: number) => {
    const mid = innerWidth / 2;
    let n = 1, best = Infinity;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid);
      if (d < best) { best = d; n = i + 1; }
    });
    // The first and last cards stop at the edges, never the middle.
    if (progress < 0.005) n = 1;
    if (progress > 0.995) n = cards.length;
    if (count) count.textContent = String(n).padStart(2, "0");
    if (bar) gsap.set(bar, { scaleX: progress });
  };
  if (box && track) {
    mm.add("(min-width: 768px)", () => {
      const distance = () => track.scrollWidth - box.clientWidth;
      const tween = gsap.to(track, {
        x: () => -distance(), ease: "none",
        scrollTrigger: {
          // The strip moves about 1.4x faster than the wheel, so 39 letters do not feel endless.
          // Pinned a little below centre so the cards clear the nav and sit low, with less empty space under them.
          trigger: box, start: "center 56%", end: () => "+=" + distance() * 0.7,
          pin: true, scrub: true, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: (self) => show(self.progress),
        },
      });
      confessScrollTo = (card) => {
        const st = tween.scrollTrigger!;
        const p = gsap.utils.clamp(0, 1, (card.offsetLeft + card.offsetWidth / 2 - box.clientWidth / 2) / distance());
        return st.start + p * (st.end - st.start);
      };
      return () => (confessScrollTo = null);
    });
    mm.add("(max-width: 767px)", () => {
      const onScroll = () => show(track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth));
      track.addEventListener("scroll", onScroll, { passive: true });
      return () => track.removeEventListener("scroll", onScroll);
    });
  }
}

// Parallax: the hero photo drifts down through its frame, the spray-and-text drifts up over OUR WORK.
mm.add("(min-width: 992px)", () => {
  if (reduced) return;
  for (const box of $$("[data-scroll-container]")) {
    const to = parseFloat(box.dataset.targetTranslate || "800");
    for (const el of $$("[data-translate]", box)) {
      gsap.fromTo(el, { y: -to }, {
        y: to, ease: "none",
        scrollTrigger: { trigger: box, start: box.dataset.start || "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      });
    }
  }

  // Stacking: while a section rises into view, the one before it sinks 20% behind it.
  const cards = $$("[data-stacking-card]");
  cards.slice(1).forEach((card, i) => {
    gsap.fromTo(cards[i], { yPercent: 0 }, {
      yPercent: 20, ease: "none",
      scrollTrigger: { trigger: card, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true },
    });
  });
});

// Nav tucks away on the way down (logo left, links up, CTA right) and returns on the way up.
{
  const home = $(".nav-home"), links = $$(".nav-li"), cta = $(".nav-cta");
  let last = 0;
  ScrollTrigger.create({
    start: "top -300", end: "max",
    onUpdate: (self) => {
      const y = self.scroll();
      if (Math.abs(y - last) <= 25 && y !== 0) return;
      const ease = "ease-secondary", overwrite = "auto" as const;
      if (y === 0 || self.direction === -1) {
        gsap.to(links, { yPercent: 0, ease, stagger: 0.055, duration: 0.4, overwrite });
        gsap.to([home, cta], { xPercent: 0, ease, duration: 0.65, overwrite });
      } else if (y > last) {
        gsap.to(links, { yPercent: -200, ease, stagger: 0.055, duration: 0.4, overwrite });
        gsap.to(home, { xPercent: -150, ease, duration: 0.65, overwrite });
        gsap.to(cta, { xPercent: 150, ease, duration: 0.65, overwrite });
      }
      last = Math.max(0, y);
    },
  });
}

// Partner logos: four slots, each swaps to an unseen logo in a left-to-right wave every 3.5 s.
for (const wall of $$("[data-logo-wall]")) {
  const items = $$("[data-logo-wall-item]", wall);
  const all = items.map((i) => $("[data-logo-wall-target]", i)!);
  let pool: HTMLElement[] = [], slots: HTMLElement[] = [], loop: gsap.core.Timeline | undefined;
  const visible = () => items.filter((i) => getComputedStyle(i).display !== "none");

  const setup = () => {
    loop?.kill();
    slots = visible();
    all.forEach((t) => t.remove());
    pool = gsap.utils.shuffle(all.slice());
    slots.forEach((s) => $("[data-logo-wall-parent]", s)!.appendChild(pool.shift()!));
    loop = gsap.timeline({ repeat: -1, repeatDelay: 3.5 }).call(swap);
  };
  const swap = () => {
    if (visible().length !== slots.length) return setup();
    slots.forEach((slot, i) => {
      const parent = $("[data-logo-wall-parent]", slot)!;
      gsap.delayedCall(i * 0.15, () => {
        const out = $("[data-logo-wall-target]", parent), next = pool.shift();
        if (!next) return;
        gsap.set(next, { yPercent: 30, autoAlpha: 0 });
        parent.appendChild(next);
        if (out) gsap.to(out, { yPercent: -30, autoAlpha: 0, duration: 0.25, ease: "ease-secondary", onComplete: () => { out.remove(); pool.push(out); } });
        gsap.to(next, { yPercent: 0, autoAlpha: 1, duration: 0.65, delay: 0.1, ease: "ease-secondary" });
      });
    });
  };
  setup();
  ScrollTrigger.create({
    trigger: wall, start: "top bottom", end: "bottom top",
    onToggle: (self) => (self.isActive ? loop?.play() : loop?.pause()),
  });
  document.addEventListener("visibilitychange", () => (document.hidden ? loop?.pause() : loop?.play()));
}

// Flipbooks (hero reel, "see all letters" cover) flip a frame every 300 ms while on screen.
for (const book of $$("[data-flipbook]")) {
  const frames = $$("img", book);
  let i = 0, timer = 0;
  frames.forEach((f, n) => gsap.set(f, { opacity: n === 0 ? 1 : 0 }));
  const tick = () => { gsap.set(frames[i], { opacity: 0 }); i = (i + 1) % frames.length; gsap.set(frames[i], { opacity: 1 }); };
  if (frames.length > 1) ScrollTrigger.create({
    trigger: book, start: "top bottom", end: "bottom top",
    onToggle: (self) => { clearInterval(timer); if (self.isActive) timer = window.setInterval(tick, 300); },
  });
}

// Arrow CTAs: on hover the arrows blink yellow in a chase, outward from both sides.
if (fine) for (const link of $$("[data-underline-hover]")) {
  let chase: gsap.core.Timeline | undefined;
  link.addEventListener("mouseenter", () => {
    const start = $$("[data-direction='start']", link), end = $$("[data-direction='end']", link);
    const step = (els: HTMLElement[], color: string, from: "start" | "end") => ({ targets: els, vars: { color, duration: 0.1, stagger: { each: 0.1, from } } });
    chase = gsap.timeline({ repeat: -1 });
    const a = step(start, "#FFD900", "start"), b = step(end, "#FFD900", "end");
    chase.to(a.targets, a.vars);
    if (end.length) chase.to(b.targets, b.vars, "<");
    chase.to(start, { color: "#120C00", duration: 0.1, stagger: { each: 0.1, from: "start" } }, "+=0.1");
    if (end.length) chase.to(end, { color: "#120C00", duration: 0.1, stagger: { each: 0.1, from: "end" } }, "<");
  });
  link.addEventListener("mouseleave", () => { chase?.kill(); gsap.to($$("[data-arrow]", link), { color: "#120C00", duration: 0.2 }); });
}

// Closing fan: cards pop in from the middle out, then kick away from the cursor with real momentum.
{
  const cards = $$(".cta-fan-card");
  ScrollTrigger.create({
    trigger: ".cta-fan", start: "top bottom", once: true,
    onEnter: () => gsap.to(cards, { scale: 1, autoAlpha: 1, filter: "blur(0px)", duration: 0.65, ease: "ease-secondary", stagger: { each: 0.055, from: "center" } }),
  });

  const root = $("[data-momentum]");
  if (fine && root) {
    let px = 0, py = 0, vx = 0, vy = 0, raf = 0;
    const clampXY = gsap.utils.clamp(-1080, 1080), clampRot = gsap.utils.clamp(-60, 60);
    root.addEventListener("mousemove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => { vx = e.clientX - px; vy = e.clientY - py; px = e.clientX; py = e.clientY; raf = 0; });
    });
    for (const card of $$("[data-momentum-element]", root)) {
      card.addEventListener("mouseenter", (e) => {
        const img = $("[data-momentum-target]", card)!;
        const r = img.getBoundingClientRect();
        const ox = e.clientX - (r.left + r.width / 2), oy = e.clientY - (r.top + r.height / 2);
        const torque = (ox * vy - oy * vx) / (Math.hypot(ox, oy) || 1);
        gsap.to(img, {
          inertia: {
            x: { velocity: clampXY(vx * 20), end: 0 },
            y: { velocity: clampXY(vy * 20), end: 0 },
            rotation: { velocity: clampRot(torque * 20), end: 0 },
            resistance: 10,
          },
        });
      });
    }
  }
}

// FAQ: one open at a time.
for (const list of $$("[data-accordion]")) {
  list.addEventListener("click", (e) => {
    const item = (e.target as Element).closest("[data-accordion-toggle]")?.closest<HTMLElement>("[data-accordion-status]");
    if (!item) return;
    const open = item.dataset.accordionStatus === "active";
    $$("[data-accordion-status='active']", list).forEach((o) => (o.dataset.accordionStatus = "not-active"));
    item.dataset.accordionStatus = open ? "not-active" : "active";
  });
}

// Phone menu: a yellow card swings up from the bottom-right corner.
{
  const body = document.body;
  const card = $(".menu-card"), scrim = $(".menu-scrim"), links = $$(".menu-link"), bottom = $$(".menu-bottom > *");
  gsap.set(links, { yPercent: 110 });
  gsap.set(bottom, { autoAlpha: 0 });
  let tl: gsap.core.Timeline | undefined;
  const open = () => {
    tl?.kill();
    lenis.stop();
    tl = gsap.timeline()
      .to(scrim, { autoAlpha: 1, duration: 0.4, ease: "ease-secondary" })
      .to(card, { rotateZ: 0, x: "0%", y: "0%", duration: 0.65, ease: "ease-secondary" }, "<")
      .set(scrim, { pointerEvents: "all" }, "<")
      .to(links, { yPercent: 0, duration: 0.65, ease: "ease-secondary", stagger: 0.055 }, "-=0.5")
      .to(bottom, { autoAlpha: 1, duration: 0.65, ease: "ease-secondary" }, "-=0.5");
  };
  const close = () => {
    tl?.kill();
    lenis.start();
    tl = gsap.timeline()
      .to(scrim, { autoAlpha: 0, duration: 0.4, ease: "ease-fade" })
      .to(card, { rotateZ: -50, x: "120%", y: "150%", duration: 0.65, ease: "ease-secondary" }, "<")
      .set(scrim, { pointerEvents: "none" }, "<")
      .to(links, { yPercent: 100, duration: 0.4, ease: "ease-secondary", stagger: 0.055 })
      .to(bottom, { autoAlpha: 0 }, "<");
  };
  const toggle = (next?: boolean) => {
    const isOpen = body.dataset.navigationStatus === "is-open";
    const want = next ?? !isOpen;
    if (want === isOpen) return;
    body.dataset.navigationStatus = want ? "is-open" : "is-closed";
    want ? open() : close();
  };
  $$("[data-menu-btn]").forEach((b) => b.addEventListener("click", () => toggle()));
  scrim?.addEventListener("click", () => toggle(false));
  addEventListener("keydown", (e) => e.key === "Escape" && toggle(false));

  // In-page links go through Lenis. A native hash jump fired while Lenis is still gliding
  // gets dragged back to Lenis's own target, so one click looked like it did nothing.
  document.addEventListener("click", (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const target = link && link.hash.length > 1 ? $(link.hash) : null;
    if (!target) return;
    e.preventDefault();
    toggle(false);
    lenis.start();
    history.replaceState(null, "", link!.hash);
    const letter = target.closest<HTMLElement>(".confess-card");
    if (!letter) return lenis.scrollTo(target, { duration: 1.2, force: true });
    // A letter lives inside the sideways strip: land on it, then give it a little shove so it reads as "this one".
    const nudge = () => gsap.fromTo(letter, { rotate: -4, scale: 1.04 }, { rotate: 0, scale: 1, duration: 0.9, ease: "elastic.out(1, 0.4)" });
    if (confessScrollTo) {
      lenis.scrollTo(confessScrollTo(letter), { duration: 1.6, force: true, onComplete: nudge });
    } else {
      const track = letter.parentElement!;
      lenis.scrollTo($("[data-confess]")!, { offset: -80, duration: 1.2, force: true, onComplete: () => {
        track.scrollTo({ left: letter.offsetLeft, behavior: "smooth" });
        setTimeout(nudge, 450);
      } });
    }
  });
}

// Small touches: live year, and the tab title calls out when you look away.
const title = document.title;
addEventListener("blur", () => (document.title = document.body.dataset.awayTitle || title));
addEventListener("focus", () => (document.title = title));
