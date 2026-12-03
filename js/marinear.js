"use strict";

(function () {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const paintSeaDepth = () => {
    const range = document.body.offsetHeight - window.innerHeight;
    const scrollPercent = range > 0 ? window.scrollY / range : 0;
    const lightness = 70 - scrollPercent * 50;
    document.body.style.backgroundColor = `hsl(215, 70%, ${lightness}%)`;
  };
  window.addEventListener("scroll", paintSeaDepth, { passive: true });
  paintSeaDepth();

  const faces = [
    {
      src: "imgs/marinear/card-n009.png",
      alt: "Marine XR card N009, green turtle Chelonia mydas, phylum Chordata",
      phylum: "Chordata",
      slug: "chordata",
      zh: "綠海龜",
      latin: "Chelonia mydas",
    },
    {
      src: "imgs/marinear/card-n001.png",
      alt: "Marine XR card N001, bowed fiddler crab Tubuca acuta, phylum Arthropoda",
      phylum: "Arthropoda",
      slug: "arthropoda",
      zh: "銳齒招潮蟹",
      latin: "Tubuca acuta",
    },
    {
      src: "imgs/marinear/card-n032.png",
      alt: "Marine XR card N032, smooth spooner crab Etisus laevimanus, phylum Arthropoda",
      phylum: "Arthropoda",
      slug: "arthropoda",
      zh: "光手滑面蟹",
      latin: "Etisus laevimanus",
    },
  ];

  faces.forEach((face) => {
    const preload = new Image();
    preload.src = face.src;
  });

  const spin = document.getElementById("cardSpin");
  const rig = document.getElementById("cardRig");
  const frontImg = document.getElementById("cardFrontImg");
  const shadow = document.getElementById("cardShadow");
  const phylum = document.getElementById("cardPhylum");
  const zh = document.getElementById("cardZh");
  const latin = document.getElementById("cardLatin");
  const stage = document.querySelector(".card-stage");
  const hero = document.querySelector(".mar-hero");

  const HOLD_MS = 3200;
  const SPIN_MS = 2300;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let reduce = motionQuery.matches;
  let index = 0;
  let shownImage = 0;
  let mode = "hold";
  let modeStart = performance.now();
  let spinSwapped = false;
  let captionSynced = true;
  let running = true;
  let loopOn = false;
  let tiltX = 0;
  let tiltY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;

  function ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function showImage(i) {
    const face = faces[i];
    if (!frontImg || shownImage === i) return;
    shownImage = i;
    frontImg.src = face.src;
    frontImg.alt = face.alt;
  }

  function showCaption(i) {
    const face = faces[i];
    if (phylum) {
      phylum.textContent = face.phylum;
      phylum.className = `phylum phylum--${face.slug}`;
    }
    if (zh) zh.textContent = face.zh;
    if (latin) latin.textContent = face.latin;
  }

  function place(angle) {
    if (spin) spin.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
    if (rig) {
      rig.style.transform = `rotateX(${(8 + tiltX).toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
    }
    if (shadow) {
      const shade = Math.abs(Math.cos((angle * Math.PI) / 180));
      shadow.style.transform = `scaleX(${(0.28 + shade * 0.72).toFixed(3)})`;
      shadow.style.opacity = String(0.16 + shade * 0.28);
    }
  }

  function frame(now) {
    if (!running || reduce) {
      loopOn = false;
      return;
    }

    tiltX += (targetTiltX - tiltX) * 0.08;
    tiltY += (targetTiltY - tiltY) * 0.08;

    const elapsed = now - modeStart;
    let angle = 0;

    if (mode === "hold") {
      if (elapsed >= HOLD_MS) {
        mode = "spin";
        modeStart = now;
        spinSwapped = false;
        captionSynced = true;
      }
    } else {
      const progress = Math.min(elapsed / SPIN_MS, 1);
      angle = ease(progress) * 360;
      if (!spinSwapped && angle >= 96) {
        index = (index + 1) % faces.length;
        showImage(index);
        spinSwapped = true;
        captionSynced = false;
      }
      if (spinSwapped && !captionSynced && angle >= 300) {
        showCaption(index);
        captionSynced = true;
      }
      if (progress >= 1) {
        mode = "hold";
        modeStart = now;
        angle = 0;
        if (!captionSynced) {
          showCaption(index);
          captionSynced = true;
        }
      }
    }

    place(angle);
    requestAnimationFrame(frame);
  }

  function startLoop() {
    if (loopOn || reduce || !spin) return;
    loopOn = true;
    mode = "hold";
    modeStart = performance.now();
    spinSwapped = false;
    requestAnimationFrame(frame);
  }

  if (stage) {
    stage.addEventListener("pointermove", (event) => {
      if (reduce) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetTiltY = ((event.clientX - rect.left) / rect.width - 0.5) * 9;
      targetTiltX = ((event.clientY - rect.top) / rect.height - 0.5) * -6;
    });
    stage.addEventListener("pointerleave", () => {
      targetTiltX = 0;
      targetTiltY = 0;
    });
  }

  motionQuery.addEventListener("change", (event) => {
    reduce = event.matches;
    if (reduce) {
      place(0);
      showImage(index);
      showCaption(index);
      return;
    }
    running = true;
    startLoop();
  });

  if (hero) {
    const observer = new IntersectionObserver(
      (entries) => {
        running = entries.some((entry) => entry.isIntersecting) && document.visibilityState !== "hidden";
        if (running) startLoop();
      },
      { threshold: 0.2 }
    );
    observer.observe(hero);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      running = false;
      return;
    }
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    running = rect.bottom > 0 && rect.top < window.innerHeight;
    if (running) startLoop();
  });

  if (reduce) place(0);
  else startLoop();

  const dialog = document.getElementById("posterDialog");
  const posterImg = document.getElementById("posterImg");
  const posterClose = document.getElementById("posterClose");

  document.querySelectorAll(".poster-open").forEach((button) => {
    button.addEventListener("click", () => {
      if (!dialog || !posterImg || typeof dialog.showModal !== "function") return;
      const src = button.getAttribute("data-poster");
      if (!src) return;
      posterImg.src = src;
      posterImg.alt = button.getAttribute("data-alt") || "";
      dialog.showModal();
    });
  });

  if (posterClose && dialog) {
    posterClose.addEventListener("click", () => dialog.close());
  }

  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  setupCallouts();
})();

function setupCallouts() {
  const maps = [...document.querySelectorAll("[data-callouts]")];
  if (!maps.length) return;

  const mobileQuery = window.matchMedia("(max-width: 991.98px)");
  const section = document.getElementById("samples");
  let activeSpot = null;
  let tracking = false;

  maps.forEach((map) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.classList.add("wires");
    svg.setAttribute("aria-hidden", "true");
    map.querySelectorAll(".note").forEach((note) => {
      const id = note.getAttribute("data-callout");
      if (!id) return;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("data-callout", id);
      svg.appendChild(line);
    });
    map.appendChild(svg);
  });

  function closeActive() {
    if (!activeSpot) return;
    activeSpot.classList.remove("is-active");
    activeSpot.setAttribute("aria-expanded", "false");
    const map = activeSpot.closest("[data-callouts]");
    const slot = map ? map.querySelector(".callout-slot") : null;
    if (slot) {
      slot.hidden = true;
      slot.replaceChildren();
    }
    activeSpot = null;
  }

  function openSpot(spot) {
    const map = spot.closest("[data-callouts]");
    const id = spot.getAttribute("data-callout");
    if (!map || !id) return;
    const note = map.querySelector(`.note[data-callout="${id}"]`);
    const slot = map.querySelector(".callout-slot");
    if (!note || !slot) return;
    const title = note.querySelector("h4");
    const body = note.querySelector("p");
    const heading = document.createElement("h4");
    heading.textContent = title ? title.textContent : "";
    const copy = document.createElement("p");
    copy.textContent = body ? body.textContent : "";
    slot.replaceChildren(heading, copy);
    slot.hidden = false;
    spot.classList.add("is-active");
    spot.setAttribute("aria-expanded", "true");
    activeSpot = spot;
  }

  document.querySelectorAll("[data-callouts] .hotspot").forEach((spot) => {
    const toggle = () => {
      if (!mobileQuery.matches) return;
      if (activeSpot === spot) return;
      closeActive();
      openSpot(spot);
    };
    let fromPointer = false;
    spot.addEventListener("pointerdown", (event) => {
      if (!mobileQuery.matches) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      fromPointer = true;
      event.preventDefault();
      toggle();
    });
    spot.addEventListener("click", () => {
      if (fromPointer) {
        fromPointer = false;
        return;
      }
      toggle();
    });
  });

  function drawMap(map) {
    const svg = map.querySelector(".wires");
    if (!svg || mobileQuery.matches) return;
    const box = map.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return;
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    svg.querySelectorAll("line").forEach((line) => {
      const id = line.getAttribute("data-callout");
      const note = map.querySelector(`.note[data-callout="${id}"]`);
      const spot = map.querySelector(`.hotspot[data-callout="${id}"]`);
      if (!note || !spot) return;
      const noteBox = note.getBoundingClientRect();
      const spotBox = spot.getBoundingClientRect();
      const x2 = spotBox.left + spotBox.width / 2 - box.left;
      const y2 = spotBox.top + spotBox.height / 2 - box.top;
      const y1 = noteBox.top + noteBox.height / 2 - box.top;
      const towardRight = x2 >= noteBox.right - box.left;
      const x1 = (towardRight ? noteBox.right : noteBox.left) - box.left;
      line.setAttribute("x1", x1.toFixed(1));
      line.setAttribute("y1", y1.toFixed(1));
      line.setAttribute("x2", x2.toFixed(1));
      line.setAttribute("y2", y2.toFixed(1));
    });
  }

  function drawAll() {
    maps.forEach(drawMap);
  }

  function frame() {
    if (!tracking) return;
    drawAll();
    requestAnimationFrame(frame);
  }

  function startTracking() {
    if (tracking || mobileQuery.matches) return;
    tracking = true;
    requestAnimationFrame(frame);
  }

  function stopTracking() {
    tracking = false;
  }

  if (section) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting) && document.visibilityState !== "hidden";
        if (visible) startTracking();
        else stopTracking();
      },
      { threshold: 0.05 }
    );
    observer.observe(section);
  } else {
    startTracking();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      stopTracking();
      return;
    }
    if (!section) return;
    const rect = section.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) startTracking();
  });

  mobileQuery.addEventListener("change", () => {
    closeActive();
    if (mobileQuery.matches) stopTracking();
    else startTracking();
  });

  window.addEventListener("resize", drawAll);
}
