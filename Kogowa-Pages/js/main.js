/* KOGOWA – interactions (prototype behaviour from Figma) */
(function () {
  "use strict";

  /* ---------- Toast ---------- */
  const toast = document.querySelector(".toast");
  let toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  /* ---------- Mobile nav ---------- */
  const nav = document.getElementById("nav");
  const toggle = nav && nav.querySelector(".nav__toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open);
    });
    nav.querySelectorAll(".nav__menu a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  /* ---------- Swipe carousel (touch, trackpad, mouse drag, arrow, dots) ---------- */
  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector(".carousel__track");
    const cards = Array.from(track.children);
    const next = carousel.querySelector(".carousel__next");
    const dotsWrap = carousel.querySelector(".carousel__dots");

    const cardCenter = (card) => card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2;
    const scrollToCard = (i, smooth = true) => {
      const idx = (i + cards.length) % cards.length;
      track.scrollTo({ left: cardCenter(cards[idx]), behavior: smooth ? "smooth" : "instant" });
    };
    const currentIndex = () => {
      let best = 0, bestDist = Infinity;
      cards.forEach((c, i) => {
        const d = Math.abs(cardCenter(c) - track.scrollLeft);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    };

    // dots (visible on mobile)
    const dots = cards.map((_, i) => {
      const b = document.createElement("button");
      b.addEventListener("click", () => scrollToCard(i));
      dotsWrap && dotsWrap.appendChild(b);
      return b;
    });
    const updateDots = () => {
      const i = currentIndex();
      dots.forEach((d, j) => d.classList.toggle("is-active", i === j));
    };
    let active = 1;
    track.addEventListener("scroll", () => requestAnimationFrame(() => {
      updateDots();
      if (!track.classList.contains("is-dragging")) active = currentIndex();
    }), { passive: true });
    // keep the current card centred when the window size changes
    let rz;
    window.addEventListener("resize", () => {
      const keep = active;
      clearTimeout(rz);
      rz = setTimeout(() => scrollToCard(keep, false), 60);
    });

    // start on the 2nd card, like the Figma frame (partial cards on both sides)
    const start = () => { scrollToCard(1, false); updateDots(); };
    window.addEventListener("load", start);
    start();

    next && next.addEventListener("click", () => {
      const i = currentIndex();
      scrollToCard(i === cards.length - 1 ? 0 : i + 1);
    });

    // keyboard
    track.setAttribute("tabindex", "0");
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); scrollToCard(currentIndex() + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); scrollToCard(currentIndex() - 1); }
    });

    // mouse drag-to-swipe (touch devices use native swipe)
    let down = false, startX = 0, startScroll = 0, moved = false;
    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.target.closest("button")) return;
      down = true; moved = false;
      startX = e.clientX; startScroll = track.scrollLeft;
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) { moved = true; track.classList.add("is-dragging"); }
      track.scrollLeft = startScroll - dx;
    });
    window.addEventListener("pointerup", (e) => {
      if (!down) return;
      down = false;
      track.classList.remove("is-dragging");
      if (!moved) return;
      const dx = e.clientX - startX;
      const i = currentIndex();
      // a flick of 60px+ always moves at least one card
      if (Math.abs(dx) > 60) {
        const from = cards.findIndex((c) => Math.abs(cardCenter(c) - startScroll) < 5);
        const base = from >= 0 ? from : i;
        scrollToCard(Math.max(0, Math.min(cards.length - 1, base + (dx < 0 ? 1 : -1))));
      } else {
        scrollToCard(i);
      }
    });
  });

  /* ---------- Quantity steppers + add to cart ---------- */
  document.querySelectorAll(".card").forEach((card) => {
    const out = card.querySelector("output");
    card.querySelector("[data-minus]").addEventListener("click", () => {
      out.textContent = Math.max(1, +out.textContent - 1);
    });
    card.querySelector("[data-plus]").addEventListener("click", () => {
      out.textContent = Math.min(20, +out.textContent + 1);
    });
  });
  document.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".card");
      const name = (card && card.dataset.name) || btn.dataset.name || "Item";
      const qty = card ? +card.querySelector("output").textContent : 1;
      showToast(`Added ${qty} × ${name} to your cart!`);
    });
  });

  /* ---------- Stars ---------- */
  const STAR = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.8l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6l-6.4 3.6 1.5-7.1L1.7 9.2l7.2-.8z"/></svg>';
  document.querySelectorAll("[data-stars]").forEach((el) => {
    const n = parseFloat(el.dataset.stars);
    let html = "";
    for (let i = 1; i <= 5; i++) html += i <= Math.floor(n) ? STAR : STAR.replace("<svg", '<svg class="half"');
    el.innerHTML = html;
    el.setAttribute("aria-label", `${n} out of 5 stars`);
  });

  /* ---------- Newsletter ---------- */
  document.querySelectorAll("[data-newsletter]").forEach((form) =>
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      showToast("Thanks! You’re on the Kogo list 🎉");
      form.reset();
    })
  );

  /* ---------- Account profile (front-end prototype; passwords are never stored) ---------- */
  const accountStateKey = "kogowaAccountState";

  function readAccountState() {
    const raw = localStorage.getItem(accountStateKey);
    if (raw === null) return { profiles: {}, currentEmail: "" };
    const state = JSON.parse(raw);
    if (!state || typeof state !== "object" || Array.isArray(state) ||
        !state.profiles || typeof state.profiles !== "object" || Array.isArray(state.profiles) ||
        typeof state.currentEmail !== "string") {
      throw new Error("Stored profile data is invalid.");
    }
    return state;
  }

  function profileNameFromEmail(email) {
    return email.split("@")[0]
      .replace(/[._+-]+/g, " ")
      .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
  }

  function showProfile(profile) {
    const root = document.querySelector("[data-profile-page]");
    if (!root) return;
    const notice = root.querySelector("[data-profile-notice]");
    const greeting = root.querySelector("[data-profile-greeting]");
    const name = root.querySelector("[data-profile-name]");
    const phone = root.querySelector("[data-profile-phone]");
    const signIn = root.querySelector("[data-profile-signin]");
    const logOut = root.querySelector("[data-logout]");

    if (!profile) {
      greeting.textContent = "HELLO FRIEND!";
      name.textContent = "Guest Profile";
      phone.textContent = "Not provided";
      notice.textContent = "Sign in or register to view your account details.";
      notice.hidden = false;
      signIn.hidden = false;
      logOut.hidden = true;
      return;
    }

    const fullName = profile.name.trim();
    const firstName = fullName.split(/\s+/)[0] || fullName;
    greeting.textContent = `HELLO ${firstName.toUpperCase()}!`;
    name.textContent = fullName;
    phone.textContent = profile.phone || "Not provided";
    notice.hidden = true;
    signIn.hidden = true;
    logOut.hidden = false;
  }

  function updateProfileNavigation(state) {
    if (!state.currentEmail) return;
    document.querySelectorAll(".nav__user").forEach((link) => {
      link.href = "profile.html";
      link.setAttribute("aria-label", "Profile");
    });
  }

  /* ---------- Sign in / Register ---------- */
  document.querySelectorAll("[data-auth]").forEach((form) => {
    const err = form.querySelector(".auth__error");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const inputs = Array.from(form.querySelectorAll("input"));
      inputs.forEach((i) => i.classList.remove("is-invalid"));
      const bad = inputs.find((i) => !i.checkValidity());
      if (bad) {
        bad.classList.add("is-invalid");
        bad.focus();
        const label = bad.getAttribute("placeholder");
        err.textContent = bad.validity.valueMissing ? `Please fill in your ${label.toLowerCase()}.`
          : bad.type === "email" ? "Please enter a valid email address."
          : bad.type === "password" ? "Passwords need at least 6 characters."
          : `Please check your ${label.toLowerCase()}.`;
        return;
      }
      err.textContent = "";
      const isLogin = form.dataset.auth === "login";
      const email = form.querySelector('[name="email"]').value.trim().toLowerCase();
      const nameInput = form.querySelector('[name="name"]');
      if (!isLogin && !nameInput.value.trim()) {
        nameInput.classList.add("is-invalid");
        nameInput.focus();
        err.textContent = "Please enter your full name.";
        return;
      }
      let state;
      try {
        state = readAccountState();
      } catch {
        err.textContent = "Your saved profile data could not be read. Clear this site's saved data and try again.";
        return;
      }

      if (isLogin) {
        const existing = state.profiles[email];
        state.profiles[email] = existing || { name: profileNameFromEmail(email), email, phone: "" };
      } else {
        const name = nameInput.value.trim();
        const phone = form.querySelector('[name="phone"]').value.trim();
        state.profiles[email] = { name, email, phone };
      }
      state.currentEmail = email;
      try {
        localStorage.setItem(accountStateKey, JSON.stringify(state));
      } catch {
        err.textContent = "Your profile details couldn't be saved in this browser. Check storage settings and try again.";
        return;
      }
      showToast(isLogin ? "Welcome back, Kogo lover! 🌭" : "Welcome to the Kogo family! 🎉");
      form.reset();
      setTimeout(() => { window.location.href = "profile.html"; }, 1400);
    });
    form.addEventListener("input", (e) => {
      if (e.target.checkValidity()) { e.target.classList.remove("is-invalid"); err.textContent = ""; }
    });
  });

  const profileRoot = document.querySelector("[data-profile-page]");
  try {
    const state = readAccountState();
    const currentProfile = state.currentEmail ? state.profiles[state.currentEmail] : null;
    if (currentProfile && (typeof currentProfile.name !== "string" || typeof currentProfile.email !== "string")) {
      throw new Error("Stored profile details are invalid.");
    }
    updateProfileNavigation(state);
    showProfile(currentProfile);
  } catch {
    if (profileRoot) {
      const notice = profileRoot.querySelector("[data-profile-notice]");
      notice.textContent = "Your saved profile data could not be read. Clear this site's saved data and try again.";
      notice.hidden = false;
    }
  }

  const logOutButton = document.querySelector("[data-logout]");
  if (logOutButton) {
    logOutButton.addEventListener("click", () => {
      let state;
      try {
        state = readAccountState();
      } catch {
        const notice = profileRoot.querySelector("[data-profile-notice]");
        notice.textContent = "Your saved profile data could not be read, so you couldn't be signed out.";
        notice.hidden = false;
        return;
      }
      state.currentEmail = "";
      try {
        localStorage.setItem(accountStateKey, JSON.stringify(state));
      } catch {
        const notice = profileRoot.querySelector("[data-profile-notice]");
        notice.textContent = "You couldn't be signed out because browser storage is unavailable.";
        notice.hidden = false;
        return;
      }
      window.location.href = "login.html";
    });
  }

  /* ---------- Reservation form ---------- */
  const resv = document.getElementById("resvForm");
  if (resv) {
    const out = resv.querySelector("output[name=guests]");
    const err = resv.querySelector(".resv__error");
    resv.querySelectorAll("[data-guest]").forEach((b) =>
      b.addEventListener("click", () => {
        out.textContent = Math.min(20, Math.max(1, +out.textContent + +b.dataset.guest));
      })
    );
    const labels = { name: "your name", surname: "your surname", phone: "your phone number", branch: "a branch", type: "an event or a visit", time: "a time", email: "your email" };
    resv.addEventListener("submit", (e) => {
      e.preventDefault();
      err.textContent = "";
      let bad = null;
      resv.querySelectorAll("input, select").forEach((el) => {
        const v = el.value.trim();
        let ok = !!v;
        if (ok && el.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        if (ok && el.type === "tel") ok = /^[+\d][\d\s-]{5,}$/.test(v);
        el.classList.toggle("is-invalid", !ok);
        if (!ok && !bad) bad = el;
      });
      if (bad) {
        const what = labels[bad.name];
        err.textContent = bad.value.trim() ? `Please enter a valid ${bad.name === "email" ? "email address" : "phone number"}.` : `Please ${bad.tagName === "SELECT" ? "choose" : "fill in"} ${what}.`;
        bad.focus();
        return;
      }
      const d = new FormData(resv);
      showToast(`Spot saved for ${out.textContent} guests at ${d.get("branch")}, ${d.get("time")}! See you soon 🎉`);
      resv.reset();
      out.textContent = "2";
    });
    resv.querySelectorAll("input, select").forEach((el) =>
      el.addEventListener("input", () => el.classList.remove("is-invalid"))
    );
  }

  document.querySelectorAll("[data-top]").forEach((a) =>
    a.addEventListener("click", (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); })
  );

  /* ---------- Reveal on scroll + counters ---------- */
  const countUp = (el) => {
    const target = +el.dataset.count, suffix = el.dataset.suffix || "";
    const t0 = performance.now(), dur = 1200;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        en.target.querySelectorAll("[data-count]").forEach(countUp);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
  }
})();
