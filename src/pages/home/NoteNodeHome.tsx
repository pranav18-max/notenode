import React, { useEffect, useRef, useState } from "react";
import "./NoteNodeHome.css";
import {
  clamp,
  createBeadRenderer,
  createSurface,
  drawChromeFrame,
  drawHeroFrame,
  drawPixelBand,
  drawServiceFrame,
  drawWaveFrame,
  smooth,
  type CanvasSurface,
  type PointerState,
} from "./noteNodeRender";

export interface NoteNodeHomeProps {
  /** Whether the visitor currently has an active Supabase session */
  isAuthenticated?: boolean;
  /** Override label for signed-in right header button */
  authCtaLabel?: string;
  /** Route for signed-in header button (e.g. "/feed" or "/evaluator-dashboard") */
  dashboardHref?: string;
  /** Opens your existing auth/login modal or route */
  onSignIn?: () => void;
  /** Opens your existing Search ⌘K modal/command palette */
  onOpenSearch?: () => void;
  /** Real NoteNode contact email displayed in the footer CTA strip */
  contactEmail?: string;
  /** Real NoteNode GitHub repository URL */
  githubUrl?: string;
  /** Optional SPA router handler (e.g. router.push or navigate) for internal routes */
  onNavigate?: (href: string) => void;
}

const SECTION_LIST = [
  { id: "about", label: "About" },
  { id: "how", label: "How it works" },
  { id: "preview", label: "Preview" },
  { id: "roles", label: "Roles" },
  { id: "join", label: "Join" },
] as const;

const SCHOLAR_PATH = [
  { rank: "L1 · 0 XP", title: "Campus Novice", note: "Start asking" },
  { rank: "L2 · 100 XP", title: "Curious Learner", note: "First answers" },
  { rank: "L3 · 250 XP", title: "Doubt Resolver", note: "Consistent contributor" },
  { rank: "L4 · 450 XP", title: "Problem Solver", note: "Trusted peer" },
  { rank: "L5 · 750 XP", title: "Peer Mentor", note: "Top helper" },
  { rank: "L6 · 1200 XP", title: "Campus Scholar", note: "Elite rank" },
] as const;

const ROLE_TABS = [
  {
    id: "students",
    panelId: "panel-students",
    label: "For Students",
    description:
      "Find exam-ready explanations from your own seniors and classmates—filtered by branch, semester, and module.",
    bullets: [
      "Branch & module filtered feed",
      "Handwritten image answers",
      "XP & scholar leaderboard",
    ],
  },
  {
    id: "faculty",
    panelId: "panel-faculty",
    label: "For Faculty & TAs",
    description:
      "Verify strong student explanations once instead of answering the same pre-exam doubt fifty times.",
    bullets: [
      "One-click gold verification",
      "Pin official syllabus PDFs",
      "Dedicated evaluator dashboard",
    ],
  },
] as const;

const FOOTER_WORD = "NOTENODE";

export function NoteNodeHome({
  isAuthenticated = false,
  authCtaLabel = "Dashboard ↗",
  dashboardHref = "/feed",
  onSignIn,
  onOpenSearch,
  contactEmail = "hello@notenode.in",
  githubUrl = "https://github.com",
  onNavigate,
}: NoteNodeHomeProps) {
  const [copyStatus, setCopyStatus] = useState("Copy");
  const copyTimerRef = useRef<number | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const pageRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const dockRef = useRef<HTMLDivElement | null>(null);
  const locationSpanRef = useRef<HTMLSpanElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const storyRef = useRef<HTMLDivElement | null>(null);
  const bioRef = useRef<HTMLElement | null>(null);
  const chromeRef = useRef<HTMLDivElement | null>(null);
  const chromeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const leadRef = useRef<HTMLHeadingElement | null>(null);
  const noteEyebrowRef = useRef<HTMLHeadingElement | null>(null);
  const noteParaRef = useRef<HTMLParagraphElement | null>(null);
  const outLinksRef = useRef<HTMLDivElement | null>(null);
  const jobsWrapRef = useRef<HTMLDivElement | null>(null);
  const pixelTopRef = useRef<HTMLCanvasElement | null>(null);
  const pixelBottomRef = useRef<HTMLCanvasElement | null>(null);
  const rolesSectionRef = useRef<HTMLElement | null>(null);
  const glyphBtnRef = useRef<HTMLButtonElement | null>(null);
  const glyphCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRef = useRef<HTMLSpanElement | null>(null);
  const wordRef = useRef<HTMLDivElement | null>(null);
  const h1Ref = useRef<HTMLHeadingElement | null>(null);
  const heroAsideRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const panelRefs = useRef<Array<HTMLDivElement | null>>([]);

  const handleRouteClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (
      !onNavigate ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0
    ) {
      return;
    }
    e.preventDefault();
    onNavigate(href);
  };

  const handleSignInClick = (e: React.MouseEvent<HTMLElement>) => {
    if (isAuthenticated) {
      if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        onNavigate(dashboardHref);
      }
      return;
    }
    if (onSignIn) {
      e.preventDefault();
      onSignIn();
    } else if (onNavigate) {
      e.preventDefault();
      onNavigate("/login");
    }
  };

  const handleSearchClick = () => {
    if (onOpenSearch) {
      onOpenSearch();
    } else if (onNavigate) {
      onNavigate("/feed");
    } else {
      window.location.href = "/feed";
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopyStatus("Copied");
    } catch {
      const area = document.createElement("textarea");
      area.value = contactEmail;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      setCopyStatus(ok ? "Copied" : "Copy failed");
    }
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopyStatus("Copy");
      copyTimerRef.current = null;
    }, 1800);
  };

  // Optional ⌘K / Ctrl+K shortcut wired to onOpenSearch when mounted.
  useEffect(() => {
    if (!onOpenSearch) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenSearch();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onOpenSearch]);

  useEffect(() => {
    const root = rootRef.current;
    const page = pageRef.current;
    const header = headerRef.current;
    const dock = dockRef.current;
    const locationSpan = locationSpanRef.current;
    const dialog = dialogRef.current;
    const heroSection = heroSectionRef.current;
    const heroCanvas = heroCanvasRef.current;
    const story = storyRef.current;
    const bio = bioRef.current;
    const chrome = chromeRef.current;
    const chromeCanvas = chromeCanvasRef.current;
    const leadEl = leadRef.current;
    const noteEyebrow = noteEyebrowRef.current;
    const notePara = noteParaRef.current;
    const outLinks = outLinksRef.current;
    const jobsWrap = jobsWrapRef.current;
    const pixelTop = pixelTopRef.current;
    const pixelBottom = pixelBottomRef.current;
    const rolesSection = rolesSectionRef.current;
    const glyphBtn = glyphBtnRef.current;
    const glyphCanvas = glyphCanvasRef.current;
    const waveCanvas = waveCanvasRef.current;
    const cursor = cursorRef.current;
    const word = wordRef.current;

    if (
      !root ||
      !page ||
      !header ||
      !dock ||
      !locationSpan ||
      !dialog ||
      !heroSection ||
      !heroCanvas ||
      !story ||
      !bio ||
      !chrome ||
      !chromeCanvas ||
      !leadEl ||
      !noteEyebrow ||
      !notePara ||
      !outLinks ||
      !jobsWrap ||
      !pixelTop ||
      !pixelBottom ||
      !rolesSection ||
      !glyphBtn ||
      !glyphCanvas ||
      !waveCanvas ||
      !cursor ||
      !word
    ) {
      return;
    }

    const events = new AbortController();
    const on = (
      el: EventTarget,
      type: string,
      fn: EventListenerOrEventListenerObject,
      options: AddEventListenerOptions = {}
    ) => {
      el.addEventListener(type, fn, { ...options, signal: events.signal });
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isQuiet = () => reduced.matches;

    const motion = (
      el: Element | null,
      keys: Keyframe[],
      ms: number,
      delay = 0,
      easing = "cubic-bezier(.2,0,0,1)"
    ) => {
      if (!el || isQuiet()) return undefined;
      return el.animate(keys, { duration: ms, easing, delay, fill: "backwards" });
    };

    const reveal = (el: Element | null, delay = 0) =>
      motion(
        el,
        [
          { opacity: 0, transform: "translateY(30px)", clipPath: "inset(0 0 95%)" },
          { opacity: 1, transform: "none", clipPath: "inset(0 0 -12%)" },
        ],
        740,
        delay
      );

    // Intersection observer for scroll-triggered text reveals & giant footer wordmark.
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (target === word) {
          Array.from(word.children).forEach((child, i) => {
            motion(
              child,
              [{ transform: "translateY(112%)" }, { transform: "none" }],
              700,
              i * 36,
              "cubic-bezier(.77,0,.175,1)"
            );
          });
        } else {
          reveal(target);
        }
      });
    });

    root.querySelectorAll("[data-enter]").forEach((el) => observer.observe(el));
    observer.observe(word);

    motion(
      h1Ref.current,
      [
        { opacity: 0, transform: "translateY(22px)" },
        { opacity: 1, transform: "none" },
      ],
      620
    );
    motion(heroAsideRef.current, [{ opacity: 0 }, { opacity: 1 }], 550, 90);

    // Mobile drawer dialog management with body scroll lock cleanup.
    let oldOverflow = "";
    let locked = false;
    let closing = false;

    const unlock = () => {
      if (locked) {
        document.documentElement.style.overflow = oldOverflow;
        locked = false;
      }
    };

    const showMenu = () => {
      oldOverflow = document.documentElement.style.overflow;
      locked = true;
      document.documentElement.style.overflow = "hidden";
      if (!dialog.open) dialog.showModal();
      motion(dialog, [{ transform: "translateX(100%)" }, { transform: "none" }], 500);
      dialog.querySelectorAll("nav a").forEach((el, i) => reveal(el, 100 + i * 48));
    };

    const hideMenu = async () => {
      if (!dialog.open || closing) return;
      closing = true;
      const anim = motion(
        dialog,
        [{ transform: "none" }, { transform: "translateX(100%)" }],
        340,
        0,
        "cubic-bezier(.68,0,.3,1)"
      );
      if (anim) await anim.finished.catch(() => {});
      if (dialog.open) dialog.close();
      unlock();
      closing = false;
    };

    root.querySelectorAll(".nn-hamburger").forEach((btn) => on(btn, "click", showMenu));
    const closeBtn = dialog.querySelector(".nn-close");
    if (closeBtn) on(closeBtn, "click", () => void hideMenu());
    on(dialog, "cancel", (e) => {
      e.preventDefault();
      void hideMenu();
    });
    on(dialog, "close", unlock);

    on(dock, "pointerenter", () => dock.classList.add("expanded"));
    on(dock, "pointerleave", () => dock.classList.remove("expanded"));

    // Smooth in-page anchor navigation.
    let pinned = false;
    on(root, "click", async (e) => {
      const targetEl = e.target as HTMLElement | null;
      const link = targetEl?.closest<HTMLAnchorElement>('a[href^="#"]');
      const me = e as MouseEvent;
      if (!link || me.metaKey || me.ctrlKey || me.shiftKey) return;
      const hash = link.getAttribute("href");
      if (!hash) return;
      const destEl =
        hash === "#top"
          ? page
          : root.querySelector<HTMLElement>(hash);
      if (!destEl) return;
      e.preventDefault();
      await hideMenu();
      dock.classList.remove("expanded");
      link.blur();
      destEl.setAttribute("tabindex", "-1");
      destEl.focus({ preventScroll: true });
      const top = destEl.getBoundingClientRect().top + window.scrollY;
      const y =
        hash === "#top"
          ? 0
          : top + (destEl === story && pinned ? window.innerHeight * 0.889 : 0);
      window.scrollTo({ top: y, behavior: isQuiet() ? "instant" : "smooth" });
    });

    // Canvas & WebGL surface setup.
    const heroSurface = createSurface(heroCanvas, 32, true);
    let drawBeads = createBeadRenderer(heroSurface);
    on(heroCanvas, "webglcontextlost", (e) => e.preventDefault());
    on(heroCanvas, "webglcontextrestored", () => {
      drawBeads = createBeadRenderer(heroSurface);
      resize();
    });

    const chromeSurface = createSurface(chromeCanvas);
    const glyphSurface = createSurface(glyphCanvas);
    const waveSurface = createSurface(waveCanvas);
    const bandSurfaces = [createSurface(pixelTop), createSurface(pixelBottom)];
    const allSurfaces: CanvasSurface[] = [
      heroSurface,
      chromeSurface,
      glyphSurface,
      waveSurface,
      ...bandSurfaces,
    ];
    let litVal = 1.25;
    let shineVal = 0.5;

    for (const s of [heroSurface, glyphSurface, waveSurface]) {
      const mouse: PointerState = { x: 0, y: 0, strength: 0, target: 0 };
      s.mouse = mouse;
      on(s.canvas, "pointermove", (e) => {
        const pe = e as PointerEvent;
        const rect = s.canvas.getBoundingClientRect();
        mouse.x = pe.clientX - rect.left - s.bleed;
        mouse.y = pe.clientY - rect.top - s.bleed;
        mouse.target = 1;
      });
      on(s.canvas, "pointerleave", () => {
        mouse.target = 0;
      });
    }

    // Roles tabs & glyph ripple state.
    const tabs = tabRefs.current.filter(Boolean) as HTMLButtonElement[];
    const panels = panelRefs.current.filter(Boolean) as HTMLDivElement[];
    let selection = 0;
    let manual = false;
    let countdown = 0;
    let mix = 0;
    let pulse = -5;
    let frame = 0;
    let last = performance.now();
    let clock = 0;
    let dirty = true;
    let activeId = "";
    let scrollSpeed = 0;
    let previousY = window.scrollY;
    let mobile = false;
    let shine = 0;

    const request = () => {
      if (!frame) frame = window.requestAnimationFrame(tick);
    };

    const chooseTab = (index: number, user = false) => {
      if (user) manual = true;
      countdown = 0;
      tabs.forEach((tab, i) => {
        tab.style.removeProperty("--elapsed");
        tab.tabIndex = i === index ? 0 : -1;
        tab.setAttribute("aria-selected", String(i === index));
        if (panels[i]) panels[i].hidden = i !== index;
      });
      if (index !== selection) {
        panels[index]
          ?.querySelectorAll("p, li")
          .forEach((el, i) => reveal(el, i * 45));
        selection = index;
        if (glyphSurface.mouse) {
          glyphSurface.mouse.x = glyphSurface.w / 2;
          glyphSurface.mouse.y = glyphSurface.h / 2;
        }
        pulse = clock;
      }
      dirty = true;
      request();
    };

    tabs.forEach((tab, i) => on(tab, "click", () => chooseTab(i, true)));
    const tablist = root.querySelector('[role="tablist"]');
    if (tablist) {
      on(tablist, "keydown", (e) => {
        const ke = e as KeyboardEvent;
        const map: Record<string, number> = {
          Home: 0,
          End: 1,
          ArrowUp: 1 - selection,
          ArrowDown: 1 - selection,
          ArrowRight: 1 - selection,
          ArrowLeft: 1 - selection,
        };
        const next = map[ke.key];
        if (next === undefined) return;
        ke.preventDefault();
        chooseTab(next, true);
        tabs[next]?.focus();
      });
    }

    on(glyphBtn, "click", (e) => {
      const me = e as MouseEvent;
      const rect = glyphCanvas.getBoundingClientRect();
      if (glyphSurface.mouse) {
        glyphSurface.mouse.x = me.detail ? me.clientX - rect.left : glyphSurface.w / 2;
        glyphSurface.mouse.y = me.detail ? me.clientY - rect.top : glyphSurface.h / 2;
      }
      pulse = clock;
      dirty = true;
      request();
    });

    // Card floating hover cursor & gentle 3D tilt.
    const arts = Array.from(root.querySelectorAll<HTMLElement>(".nn-art"));
    for (const art of arts) {
      on(art, "pointermove", (e) => {
        const pe = e as PointerEvent;
        if (isQuiet() || pe.pointerType !== "mouse") return;
        cursor.textContent = art.dataset.cursor || "View in Feed";
        cursor.style.opacity = "1";
        cursor.style.transform = `translate(${pe.clientX}px, ${pe.clientY}px) translate(-50%, -50%)`;
        const rect = art.getBoundingClientRect();
        const ry = (14 * (pe.clientX - rect.left)) / rect.width - 7;
        art.style.rotate = `y ${ry}deg`;
      });
      on(art, "pointerleave", () => {
        cursor.style.opacity = "0";
        art.style.rotate = "none";
      });
    }

    on(bio, "pointermove", (e) => {
      const pe = e as PointerEvent;
      shine = (pe.clientX - bio.getBoundingClientRect().left) / bio.clientWidth - 0.5;
    });
    on(bio, "pointerleave", () => {
      shine = 0;
    });

    // Line-mask splitting for pinned scroll-through biography text.
    const blocks: HTMLElement[] = [leadEl, notePara];
    const originalTexts = blocks.map((el) => el.textContent || "");
    let lines: Array<[HTMLSpanElement, number]> = [];

    const restoreBlocks = () => {
      blocks.forEach((el, i) => {
        el.textContent = originalTexts[i];
      });
      lines = [];
    };

    const splitLines = () => {
      restoreBlocks();
      if (!pinned) return;
      blocks.forEach((el, i) => {
        const textNode = el.firstChild;
        if (!textNode) return;
        const range = document.createRange();
        const rows: string[][] = [];
        let prev = -100;
        const full = originalTexts[i];
        for (const match of full.matchAll(/\S+/g)) {
          const idx = match.index ?? 0;
          range.setStart(textNode, idx);
          range.setEnd(textNode, idx + match[0].length);
          const y = range.getBoundingClientRect().top;
          if (y > prev + 3) rows.push([]);
          rows[rows.length - 1]?.push(match[0]);
          prev = y;
        }
        el.replaceChildren();
        rows.forEach((words, k) => {
          const mask = document.createElement("span");
          const inner = document.createElement("span");
          mask.style.cssText = "display:block;overflow:clip;overflow-clip-margin:.07em";
          inner.style.cssText =
            !i && k < rows.length - 1
              ? "display:block;text-align-last:justify;white-space:nowrap"
              : "display:block;white-space:nowrap";
          inner.textContent = words.join(" ") + (k < rows.length - 1 ? " " : "");
          mask.append(inner);
          el.append(mask);
          lines.push([inner, 0.16 + i * 0.055 + k * 0.04]);
        });
      });
    };

    const lateElements: HTMLElement[] = [
      noteEyebrow,
      ...Array.from(outLinks.querySelectorAll<HTMLElement>("a")),
      jobsWrap,
      ...Array.from(jobsWrap.querySelectorAll<HTMLElement>("li")),
    ];
    const appearThresholds = [0.18, 0.56, 0.62, 0.66, 0.69, 0.72, 0.75, 0.78, 0.81, 0.84];
    const sectionRefs = SECTION_LIST.map(({ id }) =>
      root.querySelector<HTMLElement>(`#${id}`)
    );

    const resize = () => {
      const width = page.clientWidth;
      const quiet = isQuiet();
      mobile = width < 768;
      if (!mobile && dialog.open) void hideMenu();
      pinned = width >= 1024 && !quiet;
      story.classList.toggle("pin", pinned);
      splitLines();
      if (pinned && bio.offsetHeight > window.innerHeight + 2) {
        pinned = false;
        story.classList.remove("pin");
        splitLines();
      }
      if (!pinned) {
        chrome.style.transform = "";
        litVal = 1.25;
        shineVal = 0.5;
        lateElements.forEach((el) => {
          el.style.opacity = "";
        });
        outLinks.inert = false;
        cursor.style.opacity = "0";
        arts.forEach((el) => {
          el.style.transform = "";
          el.style.rotate = "none";
        });
      }
      // Stretch giant footer wordmark edge-to-edge.
      word.style.transform = "none";
      const lastChar = word.lastElementChild;
      if (lastChar) {
        const natural =
          lastChar.getBoundingClientRect().right - word.getBoundingClientRect().left;
        if (natural > 0) {
          const fs = parseFloat(getComputedStyle(word).fontSize) || 100;
          word.style.transform = `scaleX(${(word.clientWidth + 0.03 * fs) / natural})`;
        }
      }
      allSurfaces.forEach((s) => s.resize());
      dirty = true;
      request();
    };

    const updateScrollState = () => {
      const H = window.innerHeight;
      const y = window.scrollY;
      const quiet = isQuiet();
      scrollSpeed = quiet ? 0 : Math.max(-55, Math.min(55, y - previousY));
      previousY = y;

      const storyTop = story.getBoundingClientRect().top;
      const visible =
        storyTop < H * 0.75 &&
        header.getBoundingClientRect().bottom < 0 &&
        page.getBoundingClientRect().bottom > 72;
      dock.classList.toggle("visible", visible);
      dock.inert = !visible;

      if (visible) {
        let index = 0;
        sectionRefs.forEach((el, i) => {
          if (el && el.getBoundingClientRect().top < H * 0.39) index = i;
        });
        const sec = SECTION_LIST[index];
        if (activeId !== sec.id) {
          activeId = sec.id;
          locationSpan.textContent = sec.label;
          motion(
            locationSpan,
            [
              { opacity: 0, transform: "translateY(60%)" },
              { opacity: 1, transform: "none" },
            ],
            280
          );
          dock.querySelectorAll<HTMLAnchorElement>("nav a").forEach((a) => {
            if (a.hash === `#${sec.id}`) {
              a.setAttribute("aria-current", "location");
            } else {
              a.removeAttribute("aria-current");
            }
          });
        }
      }

      if (pinned) {
        const p = clamp(-storyTop / (H * 0.9));
        const drop =
          (H / 2 - chrome.offsetTop - chrome.offsetHeight / 2) *
          (1 - smooth(p / 0.37));
        chrome.style.transform = `translateY(${drop}px)`;
        litVal = -0.12 + 1.32 * clamp((0.52 - storyTop / H) / 0.45);
        for (const [el, at] of lines) {
          el.style.transform = `translateY(${(1 - smooth((p - at) / 0.2)) * 117}%)`;
        }
        lateElements.forEach((el, i) => {
          const threshold = appearThresholds[i] ?? 0.85;
          el.style.opacity = String(clamp((p - threshold) / 0.085));
        });
        outLinks.inert = p < 0.62;
      } else {
        litVal = 1.25;
        outLinks.inert = false;
      }
    };

    const heroEl: HTMLElement = heroSection;
    const rolesEl: HTMLElement = rolesSection;

    function tick(ts: number) {
      frame = 0;
      const dt = Math.min(Math.max((ts - last) / 1000, 0), 0.05);
      last = ts;
      const quiet = isQuiet();
      if (!quiet) clock += dt;
      if (dirty) updateScrollState();

      const H = window.innerHeight;
      const t = quiet ? 0 : clock;
      if (!quiet) {
        shineVal = 0.5 + 0.32 * Math.sin(t * 0.8) + 0.25 * shine;
      } else {
        shineVal = 0.5;
      }

      for (const s of allSurfaces) {
        const rect = s.canvas.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= H || !s.w || !s.h) continue;
        if (s.mouse) {
          s.mouse.strength = quiet
            ? 0
            : s.mouse.strength + (s.mouse.target - s.mouse.strength) * 0.14;
        }
        if (s === heroSurface) {
          const calm = quiet
            ? 0
            : clamp(-heroEl.getBoundingClientRect().top / (H * 0.58));
          drawHeroFrame(s, drawBeads, t, calm, mobile, s.mouse!);
        } else if (s === chromeSurface) {
          drawChromeFrame(s, litVal, shineVal);
        } else if (s === glyphSurface) {
          const box = rolesEl.getBoundingClientRect();
          if (!manual && !quiet && box.top < H * 0.4 && box.bottom > H * 0.6) {
            countdown += dt;
            tabs[selection]?.style.setProperty("--elapsed", `${(countdown * 100) / 6}%`);
            if (countdown >= 6) chooseTab(1 - selection);
          } else {
            countdown = 0;
          }
          mix = quiet ? selection : mix + (selection - mix) * (1 - Math.exp(-dt * 8));
          drawServiceFrame(
            s,
            t,
            mobile,
            mix,
            quiet ? 2 : (t - pulse) / 1.1,
            s.mouse!
          );
        } else if (s === waveSurface) {
          drawWaveFrame(s, t, mobile, s.mouse!);
        } else if (dirty || Math.floor(t * 12) !== Math.floor((t - dt) * 12)) {
          drawPixelBand(
            s,
            t,
            quiet ? 0.5 : clamp((H - rect.top) / (H + rect.height)),
            mobile
          );
        }
      }

      if (!quiet) {
        if (!mobile && Math.abs(scrollSpeed) > 0.01) {
          arts.forEach((el, i) => {
            el.style.transform = `perspective(900px) translateY(${
              scrollSpeed * i * 0.42
            }px) rotateX(${scrollSpeed * 0.13}deg)`;
          });
        }
        scrollSpeed *= 0.86;
      }

      dirty = false;
      if (!quiet) request();
    }

    on(
      window,
      "scroll",
      () => {
        dirty = true;
        request();
      },
      { passive: true }
    );
    on(window, "resize", resize);
    on(reduced, "change", resize);

    const ro = new ResizeObserver(resize);
    ro.observe(root);

    resize();
    document.fonts?.ready.then(() => {
      if (!events.signal.aborted) resize();
    });

    return () => {
      events.abort();
      ro.disconnect();
      observer.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      restoreBlocks();
      unlock();
      heroSurface.release?.();
      if (dialog.open) dialog.close();
    };
  }, []);

  const authLabel = isAuthenticated ? authCtaLabel : "Sign in ↗";

  return (
    <div className="nn-home" ref={rootRef}>
      <div className="nn-page" lang="en" id="top" ref={pageRef}>
        {/* 1. Header */}
        <header ref={headerRef}>
          <a
            className="nn-brand"
            href="/"
            aria-label="NoteNode home"
            onClick={(e) => handleRouteClick(e, "/")}
          >
            <span className="nn-brand-mark" aria-hidden="true">
              N
            </span>
            <span>NoteNode</span>
          </a>

          <nav className="nn-glass nn-links" aria-label="Main">
            <a href="/feed" onClick={(e) => handleRouteClick(e, "/feed")}>
              Feed
            </a>
            <a
              href="/materials"
              onClick={(e) => handleRouteClick(e, "/materials")}
            >
              Materials
            </a>
            <a
              href="/leaderboard"
              onClick={(e) => handleRouteClick(e, "/leaderboard")}
            >
              Leaderboard
            </a>
            <button
              type="button"
              className="nn-search-trigger"
              onClick={handleSearchClick}
              aria-label="Search questions"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.6-3.6" />
              </svg>
              <span>Search</span>
              <span className="nn-kbd">⌘K</span>
            </button>
          </nav>

          {isAuthenticated ? (
            <a
              className="nn-cta-pill is-lime"
              href={dashboardHref}
              onClick={handleSignInClick}
            >
              {authLabel}
            </a>
          ) : (
            <button
              type="button"
              className="nn-cta-pill nn-glass nn-dark"
              onClick={handleSignInClick}
            >
              {authLabel}
            </button>
          )}

          <button
            type="button"
            className="nn-glass nn-dark nn-hamburger"
            aria-haspopup="dialog"
            aria-controls="nn-menu"
          >
            Menu
          </button>
        </header>

        {/* Floating Scroll Dock */}
        <div className="nn-dock" ref={dockRef}>
          <div className="nn-island">
            <a className="nn-brand" href="#top" aria-label="Back to top">
              <span className="nn-brand-mark" aria-hidden="true">
                N
              </span>
              <span>NoteNode</span>
            </a>
            <span className="nn-location">
              <i className="nn-dot" aria-hidden="true" />
              <span ref={locationSpanRef}>About</span>
            </span>
            <nav className="nn-links" aria-label="Scroll navigation">
              {SECTION_LIST.map((sec) => (
                <a key={sec.id} href={`#${sec.id}`}>
                  {sec.label}
                </a>
              ))}
            </nav>
            <button
              type="button"
              className="nn-hamburger"
              aria-haspopup="dialog"
              aria-controls="nn-menu"
            >
              Menu
            </button>
          </div>
          {isAuthenticated ? (
            <a
              className="nn-cta-pill is-lime"
              href={dashboardHref}
              onClick={handleSignInClick}
            >
              {authLabel}
            </a>
          ) : (
            <button
              type="button"
              className="nn-cta-pill is-lime"
              onClick={handleSignInClick}
            >
              {authLabel}
            </button>
          )}
        </div>

        {/* Mobile Full-Screen Dialog Drawer */}
        <dialog
          id="nn-menu"
          className="nn-dialog"
          aria-label="Site navigation"
          ref={dialogRef}
        >
          <div className="nn-drawer">
            <div className="nn-menu-head">
              <a className="nn-brand" href="#top">
                <span className="nn-brand-mark" aria-hidden="true">
                  N
                </span>
                <span>NoteNode</span>
              </a>
              <button
                type="button"
                className="nn-glass nn-dark nn-close"
                autoFocus
              >
                Close
              </button>
            </div>

            <nav aria-label="Menu">
              {SECTION_LIST.map((sec) => (
                <a key={sec.id} href={`#${sec.id}`}>
                  {sec.label}
                </a>
              ))}
            </nav>

            <div className="nn-drawer-routes">
              <a href="/feed" onClick={(e) => handleRouteClick(e, "/feed")}>
                Feed ↗
              </a>
              <a
                href="/materials"
                onClick={(e) => handleRouteClick(e, "/materials")}
              >
                Materials ↗
              </a>
              <a
                href="/leaderboard"
                onClick={(e) => handleRouteClick(e, "/leaderboard")}
              >
                Leaderboard ↗
              </a>
              <button
                type="button"
                className="nn-btn-lime"
                onClick={handleSignInClick}
              >
                {authLabel}
              </button>
            </div>

            <div className="nn-menu-end">
              <a href={`mailto:${contactEmail}`} className="nn-line">
                {contactEmail} ↗
              </a>
              <div className="nn-networks">
                <a
                  href="/staff"
                  onClick={(e) => handleRouteClick(e, "/staff")}
                >
                  Staff ↗
                </a>
                {githubUrl && githubUrl !== "#" && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </dialog>

        {/* 2. Hero Section */}
        <section
          className="nn-hero nn-grid"
          aria-labelledby="nn-headline"
          ref={heroSectionRef}
        >
          <div className="nn-field">
            <canvas ref={heroCanvasRef} aria-hidden="true" />
          </div>

          <h1 id="nn-headline" ref={h1Ref}>
            Sync your <em>syllabus</em>, share what you know, and{" "}
            <em>level up.</em>
          </h1>

          <div className="nn-hero-aside" ref={heroAsideRef}>
            <p className="nn-intro">
              Campus-only Q&amp;A and verified study notes built for engineering
              exams—no generic internet noise.
            </p>
            <div className="nn-hero-ctas">
              <a
                href="/feed"
                className="nn-btn-lime"
                onClick={(e) => handleRouteClick(e, "/feed")}
              >
                Browse questions →
              </a>
              {isAuthenticated ? (
                <a
                  href={dashboardHref}
                  className="nn-btn-outline"
                  onClick={handleSignInClick}
                >
                  Open dashboard
                </a>
              ) : (
                <button
                  type="button"
                  className="nn-btn-outline"
                  onClick={handleSignInClick}
                >
                  Sign in to post
                </button>
              )}
            </div>
          </div>
        </section>

        <div className="nn-fade" aria-hidden="true" />

        {/* 3. Dark Brand & Scholar Path Section */}
        <div className="nn-story nn-dark" id="about" ref={storyRef}>
          <section className="nn-bio nn-grid" aria-label="About" ref={bioRef}>
            {/* Procedural 3D extruded beveled chrome NOTENODE wordmark */}
            <div
              className="nn-chrome"
              role="img"
              aria-label="NOTENODE"
              ref={chromeRef}
            >
              <canvas ref={chromeCanvasRef} aria-hidden="true" />
            </div>

            <h2 className="nn-lead" ref={leadRef}>
              Built for BMSIT&amp;M — because exam prep shouldn&apos;t rely on
              generic internet answers.
            </h2>

            <div className="nn-notes">
              <h3 className="nn-tag" ref={noteEyebrowRef}>
                Why campus-only
              </h3>
              <p ref={noteParaRef}>
                Generic forums bury the exact method your professor grades for.
                NoteNode keeps handwritten answers, module PDFs, and
                faculty-verified solutions strictly aligned to our BMSIT&amp;M
                college syllabus—so every derivation, diagram, and revision pack
                matches what actually shows up in internals and semester exams.
              </p>
              <div className="nn-out" ref={outLinksRef}>
                <a
                  className="nn-line"
                  href="/feed"
                  onClick={(e) => handleRouteClick(e, "/feed")}
                >
                  Explore Feed ↗
                </a>
                <a
                  className="nn-line"
                  href="/leaderboard"
                  onClick={(e) => handleRouteClick(e, "/leaderboard")}
                >
                  View Leaderboard ↗
                </a>
              </div>

              <div className="nn-jobs" ref={jobsWrapRef}>
                <h3 className="nn-tag">Scholar Path</h3>
                <ol>
                  {SCHOLAR_PATH.map((row) => (
                    <li key={row.rank}>
                      <span>
                        <i className="nn-dot" aria-hidden="true" />
                        {row.rank}
                      </span>
                      <b>{row.title}</b>
                      <span>{row.note}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        </div>

        <canvas className="nn-pixels" ref={pixelTopRef} aria-hidden="true" />

        {/* 4. How NoteNode Works */}
        <section id="how" className="nn-grid" aria-labelledby="nn-how-title">
          <div className="nn-tag">How NoteNode works</div>
          <h2 id="nn-how-title" data-enter>
            Ask freely, answer visually, and earn faculty-verified trust.
          </h2>
          <div className="nn-stats" data-enter>
            <div>
              <strong>+50 XP</strong>
              <p>Earned for every faculty-verified answer</p>
            </div>
            <div>
              <strong>0 XP</strong>
              <p>Cost to ask any syllabus question</p>
            </div>
          </div>

          <div className="nn-reasons">
            <article data-enter>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <h3>Ask</h3>
              <p>
                Post doubts tagged by branch, semester, and module with zero
                friction. Asking costs no XP, so questions stay honest before
                internals.
              </p>
            </article>
            <article data-enter>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
              <h3>Answer</h3>
              <p>
                Upload clear handwritten derivations, diagrams, or concise
                explanations directly from your notebook so classmates can study
                step by step.
              </p>
            </article>
            <article data-enter>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3 4 6.5v5.5c0 4.8 3.4 8.2 8 9 4.6-.8 8-4.2 8-9V6.5L12 3Z" />
                <path d="m8.8 12.2 2.2 2.2 4.4-4.6" />
              </svg>
              <h3>Get verified</h3>
              <p>
                Professors and lab TAs stamp accurate answers with a gold
                verification badge, locking in trustworthy solutions for the
                whole batch.
              </p>
            </article>
            <article data-enter>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 17l6-6 4 4 6-7" />
                <path d="M15 8h5v5" />
              </svg>
              <h3>Level up</h3>
              <p>
                Earn XP, unlock scholar ranks from Campus Novice to Campus
                Scholar, and climb the campus leaderboard before internals.
              </p>
            </article>
          </div>
        </section>

        {/* 5. Static Visual Showcase: Inside NoteNode */}
        <section
          className="nn-grid"
          id="preview"
          aria-labelledby="nn-preview-title"
        >
          <div className="nn-tag">Inside NoteNode</div>
          <h2 id="nn-preview-title" data-enter>
            Real campus notes, answers &amp; threads
          </h2>

          <div className="nn-cards nn-grid">
            {/* Card 1 (Large): Faculty-Verified Handwritten Answer */}
            <a href="/feed" onClick={(e) => handleRouteClick(e, "/feed")}>
              <div className="nn-art nn-art-square">
                <div className="nn-mock is-dark">
                  <div className="nn-mock-top">
                    <span className="nn-mock-mono">DSA · Module 3</span>
                    <span className="nn-badge-gold">
                      <svg
                        width="11"
                        height="11"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M12 3 4 6.5v5.5c0 4.8 3.4 8.2 8 9 4.6-.8 8-4.2 8-9V6.5L12 3Z" />
                        <path d="m8.8 12.2 2.2 2.2 4.4-4.6" />
                      </svg>
                      Verified by Prof.
                    </span>
                  </div>
                  <div className="nn-mock-sheet is-ruled">
                    <div className="nn-mock-sheet-title">
                      Dijkstra Edge Relaxation Proof
                    </div>
                    <svg
                      className="nn-mock-graph"
                      viewBox="0 0 220 96"
                      aria-hidden="true"
                    >
                      <line x1="32" y1="54" x2="104" y2="24" />
                      <line x1="32" y1="54" x2="104" y2="76" />
                      <line x1="104" y1="24" x2="188" y2="48" />
                      <line
                        x1="104"
                        y1="76"
                        x2="188"
                        y2="48"
                        stroke="#72a300"
                        strokeDasharray="4 3"
                      />
                      <circle cx="32" cy="54" r="13" fill="#b8ff00" />
                      <circle cx="104" cy="24" r="12" fill="#fafaf8" />
                      <circle cx="104" cy="76" r="12" fill="#fafaf8" />
                      <circle cx="188" cy="48" r="13" fill="#0f0f0f" />
                      <text
                        x="32"
                        y="58"
                        textAnchor="middle"
                        fontSize="11"
                        stroke="none"
                        fill="#0f0f0f"
                        fontWeight="700"
                      >
                        S
                      </text>
                      <text
                        x="104"
                        y="28"
                        textAnchor="middle"
                        fontSize="10"
                        stroke="none"
                        fill="#0f0f0f"
                      >
                        A
                      </text>
                      <text
                        x="104"
                        y="80"
                        textAnchor="middle"
                        fontSize="10"
                        stroke="none"
                        fill="#0f0f0f"
                      >
                        B
                      </text>
                      <text
                        x="188"
                        y="52"
                        textAnchor="middle"
                        fontSize="11"
                        stroke="none"
                        fill="#b8ff00"
                        fontWeight="700"
                      >
                        T
                      </text>
                    </svg>
                    <div className="nn-mock-bars">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                  <div className="nn-mock-foot">
                    <span>Handwritten scan · 2 pages</span>
                    <span>+50 XP awarded</span>
                  </div>
                </div>
              </div>
              <h3>Faculty-Verified Handwritten Answer</h3>
              <p>
                DSA · Module 3 — Graph Traversal &amp; Shortest Paths, reviewed
                and stamped by department faculty.
              </p>
            </a>

            {/* Card 2: Syllabus-Aligned Module PDFs */}
            <a
              href="/materials"
              onClick={(e) => handleRouteClick(e, "/materials")}
            >
              <div className="nn-art nn-art-square" data-cursor="View Materials">
                <div className="nn-mock is-paper">
                  <div className="nn-mock-top">
                    <span className="nn-mock-mono">PDF · Unit 2</span>
                    <span className="nn-badge-ink">Syllabus</span>
                  </div>
                  <div className="nn-mock-pdf-stack">
                    <div className="nn-mock-sheet-title">
                      Discrete Math — Revision Pack
                    </div>
                    <div className="nn-mock-bars">
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                  <div className="nn-mock-foot">
                    <span>18 pages · Curated notes</span>
                    <span>Open PDF ↗</span>
                  </div>
                </div>
              </div>
              <h3>Syllabus-Aligned Module PDFs</h3>
              <p>
                Discrete Mathematics — Unit 2 Exam Revision Pack organized by
                semester and subject code.
              </p>
            </a>

            {/* Card 3: Live Peer Doubt Thread */}
            <a href="/feed" onClick={(e) => handleRouteClick(e, "/feed")}>
              <div className="nn-art nn-art-wide">
                <div className="nn-mock is-slate">
                  <div className="nn-mock-top">
                    <span className="nn-mock-mono">COA · Active</span>
                    <span className="nn-badge-lime">+50 XP Bounty</span>
                  </div>
                  <div className="nn-mock-thread">
                    <p>
                      How do data forwarding paths resolve RAW hazards without
                      stalling the 5-stage pipeline?
                    </p>
                    <span className="nn-mock-mono">2 peer replies · Open</span>
                  </div>
                  <div className="nn-mock-foot">
                    <span>Sem 4 · CSE</span>
                    <span>Answer thread →</span>
                  </div>
                </div>
              </div>
              <h3>Live Peer Doubt Thread</h3>
              <p>
                Computer Organization — Pipeline Hazards Explained, waiting for
                your verified solution.
              </p>
            </a>
          </div>

          <div className="nn-actions">
            <a
              href="/feed"
              className="nn-btn-lime"
              onClick={(e) => handleRouteClick(e, "/feed")}
            >
              Browse all questions
            </a>
            {isAuthenticated ? (
              <a
                href={dashboardHref}
                className="nn-btn-outline"
                onClick={handleSignInClick}
              >
                Open dashboard
              </a>
            ) : (
              <button
                type="button"
                className="nn-btn-outline"
                onClick={handleSignInClick}
              >
                Sign in to post
              </button>
            )}
          </div>

          <span className="nn-cursor" ref={cursorRef} aria-hidden="true">
            View in Feed
          </span>
        </section>

        {/* 6. Dark Hairline Bento Module: Built for Campus */}
        <section
          id="roles"
          className="nn-dark"
          aria-labelledby="nn-roles-title"
          ref={rolesSectionRef}
        >
          <h2 id="nn-roles-title" data-enter>
            Two ways to use NoteNode.
          </h2>
          <div className="nn-spacer" />

          <div className="nn-options">
            <span id="nn-choose">Choose your role</span>
            <div
              role="tablist"
              aria-labelledby="nn-choose"
              aria-orientation="vertical"
            >
              {ROLE_TABS.map((tab, i) => (
                <button
                  key={tab.id}
                  id={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={i === 0}
                  aria-controls={tab.panelId}
                  tabIndex={i === 0 ? 0 : -1}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                >
                  <i aria-hidden="true" />
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="nn-spacer" />

          <button
            type="button"
            className="nn-glyph"
            ref={glyphBtnRef}
            aria-label="Animate role illustration"
          >
            <canvas ref={glyphCanvasRef} aria-hidden="true" />
          </button>

          {ROLE_TABS.map((tab, i) => (
            <div
              key={tab.panelId}
              id={tab.panelId}
              role="tabpanel"
              aria-labelledby={tab.id}
              hidden={i !== 0}
              ref={(el) => {
                panelRefs.current[i] = el;
              }}
            >
              <p>{tab.description}</p>
              <ul>
                {tab.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* 7. Dark CTA Wave Section */}
        <section
          className="nn-dark nn-grid"
          id="join"
          aria-labelledby="nn-join-title"
        >
          <h2 className="nn-tag" id="nn-join-title">
            Get started
          </h2>
          <p className="nn-statement" data-enter>
            Stuck on a module before exams? Ask your campus.
          </p>

          <div className="nn-wave">
            <canvas ref={waveCanvasRef} aria-hidden="true" />
            <a href="/feed" onClick={(e) => handleRouteClick(e, "/feed")}>
              Browse questions
              <span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 12h16m-7-7 7 7-7 7" />
                </svg>
              </span>
            </a>
          </div>

          <div className="nn-details">
            <div>
              <p className="nn-tag">Status</p>
              <span>
                <i className="nn-dot" aria-hidden="true" />
                Live at BMSIT&amp;M
              </span>
            </div>

            <div>
              <p className="nn-tag">Contact</p>
              <button
                type="button"
                className="nn-copy"
                onClick={() => void handleCopyEmail()}
              >
                <span>{contactEmail}</span>
                <small aria-live="polite">{copyStatus}</small>
              </button>
            </div>

            <div>
              <p className="nn-tag">Links</p>
              <div className="nn-networks">
                <a href="/feed" onClick={(e) => handleRouteClick(e, "/feed")}>
                  Feed ↗
                </a>
                <a
                  href="/materials"
                  onClick={(e) => handleRouteClick(e, "/materials")}
                >
                  Materials ↗
                </a>
                <a
                  href="/staff"
                  onClick={(e) => handleRouteClick(e, "/staff")}
                >
                  Staff ↗
                </a>
                {githubUrl && githubUrl !== "#" && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        <canvas
          className="nn-pixels"
          ref={pixelBottomRef}
          aria-hidden="true"
        />

        {/* Light Footer & Split-Character Kinetic Wordmark */}
        <footer>
          <div className="nn-meta nn-grid">
            <p>© 2026 NoteNode</p>
            <p>Built for BMSIT&amp;M</p>
            <a href="#top" className="nn-line">
              Back to top ↑
            </a>
          </div>
          <div
            className="nn-word"
            aria-label="NoteNode"
            role="img"
            ref={wordRef}
          >
            {FOOTER_WORD.split("").map((ch, idx) => (
              <span key={`${ch}-${idx}`}>{ch}</span>
            ))}
          </div>
        </footer>
      </div>
    </div>
  );
}

export default NoteNodeHome;
