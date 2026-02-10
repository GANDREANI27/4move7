// 4move – interactions & animations

/* global gsap, ScrollTrigger */

document.addEventListener("DOMContentLoaded", () => {
  if (window.gsap && ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  const body = document.body;
  const loader = document.querySelector(".loader");
  const slices = document.querySelectorAll(".loader-slice");
  const footerYear = document.querySelector(".footer-year");

  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

  // --- Helper: split text into word spans for smooth wrapping ---
  function splitTextElement(element) {
    if (!element) return;
    if (element.dataset.split === "true") return;

    const text = element.textContent;
    element.textContent = "";
    const frag = document.createDocumentFragment();

    const words = text.trim().split(/\s+/);

    words.forEach((word, index) => {
      const span = document.createElement("span");
      span.className = "word";
      span.textContent = word;
      frag.appendChild(span);

      if (index < words.length - 1) {
        frag.appendChild(document.createTextNode(" "));
      }
    });

    element.appendChild(frag);
    element.dataset.split = "true";
  }

  function setupSplitTextAnimations() {
    if (!window.gsap || !ScrollTrigger) return;

    const targets = document.querySelectorAll(".split-text");

    targets.forEach((el) => {
      splitTextElement(el);
      const words = el.querySelectorAll("span.word");

      gsap.set(words, {
        opacity: 0,
        yPercent: 120,
      });

      gsap.to(words, {
        opacity: 1,
        yPercent: 0,
        ease: "power3.out",
        duration: 0.9,
        stagger: {
          amount: 0.5,
          from: "start",
        },
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          end: "bottom 50%",
          scrub: false,
          toggleActions: "play none none reverse",
        },
      });
    });
  }

  function setupSectionVertexDeformation() {
    if (!window.gsap || !ScrollTrigger) return;

    const sections = document.querySelectorAll(".section");
    if (!sections.length) return;

    sections.forEach((section, index) => {
      // Initial straight rectangle
      section.style.clipPath = "polygon(0 0, 100% 0, 100% 100%, 0 100%)";

      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress; // 0–1

          // build a 6-point polygon (3 on top edge, 3 on bottom)
          const intensity = 8; // max vertical shift in vh
          const phase = index * 0.9;

          const t1 = 0;
          const t2 = 50;
          const t3 = 100;

          const offsetTop1 = Math.sin(p * 3 + phase) * intensity;
          const offsetTop2 = Math.sin(p * 4 + phase + 0.8) * intensity * 0.6;
          const offsetTop3 = Math.sin(p * 5 + phase + 1.4) * intensity * 0.4;

          const offsetBottom1 = Math.sin(p * 3 + phase + 1.3) * intensity * 0.6;
          const offsetBottom2 = Math.sin(p * 4 + phase + 1.9) * intensity;
          const offsetBottom3 =
            Math.sin(p * 5 + phase + 2.4) * intensity * 0.5;

          const polygon = [
            `0% ${0 + offsetTop1}vh`,
            `${t2}% ${0 + offsetTop2}vh`,
            `${t3}% ${0 + offsetTop3}vh`,
            `${t3}% ${100 + offsetBottom3}vh`,
            `${t2}% ${100 + offsetBottom2}vh`,
            `0% ${100 + offsetBottom1}vh`,
          ].join(", ");

          section.style.clipPath = `polygon(${polygon})`;
        },
      });
    });
  }

  function setupHeroLetters() {
    if (!window.gsap) return;
    const letters = document.querySelectorAll(".hero-letter");
    if (!letters.length) return;

    gsap.fromTo(
      letters,
      {
        yPercent: 60,
        opacity: 0,
        rotate: 8,
      },
      {
        yPercent: 0,
        opacity: 1,
        rotate: 0,
        ease: "expo.out",
        duration: 1.1,
        stagger: 0.07,
        delay: 0.1,
      }
    );
  }

  function runLoaderExitAnimation() {
    if (!loader || !slices.length || !window.gsap) {
      body.classList.remove("is-loading");
      if (loader) loader.style.display = "none";
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete: () => {
        body.classList.remove("is-loading");
        if (loader) {
          loader.style.display = "none";
        }
        setupHeroLetters();
        setupSplitTextAnimations();
        setupSectionVertexDeformation();
      },
    });

    // Small entrance pulse
    tl.fromTo(
      ".loader-brand-main",
      { opacity: 0, yPercent: 40 },
      { opacity: 1, yPercent: 0, duration: 0.6, ease: "power3.out" }
    )
      .fromTo(
        ".loader-brand-sub",
        { opacity: 0, yPercent: 40 },
        { opacity: 0.8, yPercent: 0, duration: 0.5, ease: "power3.out" },
        "-=0.3"
      )
      .to(".loader-brand", {
        opacity: 0,
        duration: 0.4,
        delay: 0.1,
      })
      .fromTo(
        slices,
        { xPercent: 0 },
        {
          xPercent: 110,
          duration: 1.1,
          ease: "power4.inOut",
          stagger: {
            each: 0.12,
            from: "start",
          },
        },
        "-=0.2"
      );
  }

  // Wait for full load to ensure smoother experience
  window.addEventListener("load", () => {
    runLoaderExitAnimation();
  });

  // Fallback: if GSAP not present, still show content
  if (!window.gsap) {
    body.classList.remove("is-loading");
    if (loader) loader.style.display = "none";
  }
});

