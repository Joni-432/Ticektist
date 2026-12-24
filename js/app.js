(function () {
  const D = window.TICKETIST;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const money = (n) => "€" + Number(n).toFixed(2);
  const cat = (id) => D.categories.find((c) => c.id === id) || { name: id, id };
  const org = (id) => D.organizers.find((o) => o.id === id);
  const eventById = (id) => state.events.find((e) => e.id === id);
  const userById = (id) => D.users.find((u) => u.id === id);

  const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

  function parseDate(iso) { return new Date(iso + "T12:00:00"); }
  function fmtDate(iso) {
    const d = parseDate(iso);
    return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  }
  function fmtShort(iso) {
    const d = parseDate(iso);
    return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
  }
  function weekday(iso) { return DAYS[parseDate(iso).getDay()] + "day".replace("Sundayday","Sunday"); }
  function dayName(iso) {
    return ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][parseDate(iso).getDay()];
  }
  function daysUntil(iso) {
    const a = parseDate(D.TODAY), b = parseDate(iso);
    return Math.round((b - a) / 86400000);
  }
  function startsLabel(iso) {
    const n = daysUntil(iso);
    if (n < 0) return "Event ended";
    if (n === 0) return "Starts today";
    if (n === 1) return "Starts tomorrow";
    return `Starts in ${n} days`;
  }
  function lineChart(values) {
    const max = Math.max(...values);
    const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${100 - (v / max) * 86}`).join(" ");
    return `<svg class="line-chart" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="#e8573d" stroke-width="1.6" points="${pts}"></polyline></svg>`;
  }
  function qrSvg(text) {
    try {
      const qr = qrcode(0, "M");
      qr.addData(String(text));
      qr.make();
      return qr.createSvgTag(4, 1);
    } catch (e) {
      return `<div class="hash">${text}</div>`;
    }
  }
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2400);
  }
  function save() {
    localStorage.setItem("ticketist-state-v2", JSON.stringify({
      role: state.role,
      events: state.events,
      bookings: state.bookings,
      tickets: state.tickets,
      favorites: state.favorites,
      notifications: state.notifications,
      guestlist: state.guestlist,
      orgReviews: state.orgReviews,
      checkout: state.checkout
    }));
  }
  function load() {
    const raw = localStorage.getItem("ticketist-state-v2");
    const base = {
      role: "guest",
      events: JSON.parse(JSON.stringify(D.events)),
      bookings: JSON.parse(JSON.stringify(D.seedBookings)),
      tickets: JSON.parse(JSON.stringify(D.seedTickets)),
      favorites: D.favorites.slice(),
      notifications: JSON.parse(JSON.stringify(D.notifications)),
      guestlist: JSON.parse(JSON.stringify(D.guestlist)),
      orgReviews: JSON.parse(JSON.stringify(D.orgReviews)),
      checkout: null,
      filters: defaultFilters(),
      scanLog: [],
      checkedIn: 0
    };
    if (!raw) return base;
    try { return Object.assign(base, JSON.parse(raw), { filters: defaultFilters(), scanLog: [], checkedIn: 0 }); }
    catch { return base; }
  }
  function defaultFilters() {
    return { q: "", category: "all", date: "any", city: "all", price: "any", min: "", max: "", sort: "soonest", from: "", to: "" };
  }

  const state = load();
  let map;
  let mapTimer;

  function currentUser() {
    if (state.role === "attendee") return userById("arta");
    if (state.role === "organizer") return userById("driton");
    if (state.role === "admin") return userById("lena");
    return null;
  }
  function publishedEvents() {
    return state.events.filter((e) => e.status === "published");
  }
  function liveCount() { return publishedEvents().length; }

  function header() {
    const u = currentUser();
    const unread = state.notifications.filter((n) => n.unread).length;
    $("#site-header").innerHTML = `
      <div class="wrap header-inner">
        <a class="logo" href="#home"><span class="logo-mark">🎟</span><span>Ticket<em>ist</em></span></a>
        <nav class="nav" id="site-nav">
          <a href="#explore" data-nav="explore">Explore</a>
          <a href="#categories" data-nav="categories">Categories</a>
          <a href="#how" data-nav="how">How it works</a>
          <a href="#organizers" data-nav="organizers">For organizers</a>
        </nav>
        <div class="header-actions">
          <button class="icon-btn menu-toggle" id="menu-toggle" aria-label="Open menu">☰</button>
          ${u ? `
            <button class="icon-btn" id="bell" aria-label="Notifications">🔔${unread ? `<span class="badge-dot">${unread}</span>` : ""}</button>
            <div class="rel">
              <button class="user-chip" id="user-menu"><span class="avatar">${u.initials}</span>${u.first} ▾</button>
              <div class="menu" id="user-dropdown">
                ${state.role === "attendee" ? `<a href="#attendee/overview">My Ticketist</a>` : ""}
                ${state.role === "organizer" ? `<a href="#organizer/overview">Organizer studio</a>` : ""}
                ${state.role === "admin" ? `<a href="#admin/overview">Admin console</a>` : ""}
                <button data-role="guest">Log out</button>
                <button data-role="attendee">Demo: Attendee</button>
                <button data-role="organizer">Demo: Organizer</button>
                <button data-role="admin">Demo: Admin</button>
              </div>
            </div>` : `
            <a class="btn btn-ghost" href="#login">Log in</a>
            <a class="btn btn-coral" href="#signup">Sign up</a>`}
        </div>
      </div>`;
    const menuBtn = $("#user-menu");
    if (menuBtn) {
      menuBtn.onclick = () => $("#user-dropdown").classList.toggle("open");
      $$("#user-dropdown [data-role]").forEach((b) => b.onclick = () => setRole(b.dataset.role));
    }
    const toggle = $("#menu-toggle");
    if (toggle) toggle.onclick = () => $("#site-nav").classList.toggle("open");
    const bell = $("#bell");
    if (bell) bell.onclick = () => {
      if (state.role === "attendee") location.hash = "#attendee/notifications";
      else if (state.role === "organizer") location.hash = "#organizer/notifications";
      else location.hash = "#admin/notifications";
    };
  }

  function footer() {
    $("#site-footer").innerHTML = `
      <div class="wrap footer-grid">
        <div>
          <a class="logo" href="#home" style="color:#fff"><span class="logo-mark">🎟</span><span>Ticket<em>ist</em></span></a>
          <p>Discover events worth remembering. Concerts, festivals, conferences and workshops across Kosovo — with tickets in your pocket in seconds.</p>
          <div class="trust"><button type="button">Secure checkout</button><button type="button">QR tickets</button></div>
        </div>
        <div>
          <h4>Discover</h4>
          <a href="#explore">All events</a>
          <a href="#explore">This weekend</a>
          <a href="#explore">Free events</a>
          <a href="#explore">Events in Prishtina</a>
        </div>
        <div>
          <h4>Categories</h4>
          <a href="#explore">Music</a>
          <a href="#explore">Festivals</a>
          <a href="#explore">Tech & Business</a>
          <a href="#explore">Workshops</a>
          <a href="#explore">Sports</a>
          <a href="#explore">Comedy</a>
        </div>
        <div>
          <h4>Organizers</h4>
          <a href="#login">Sell tickets</a>
          <a href="#organizer/overview">Organizer dashboard</a>
          <a href="#organizer/checkin">QR check-in</a>
          <a href="#how">How it works</a>
        </div>
      </div>
      <div class="wrap footer-bottom">
        <span>© 2026 Ticketist. Built in Prishtina.</span>
        <span>Payments on this site are a demo — no real charges are made.</span>
      </div>`;
  }

  function setRole(role) {
    state.role = role;
    save();
    if (role === "attendee") location.hash = "#attendee/overview";
    else if (role === "organizer") location.hash = "#organizer/overview";
    else if (role === "admin") location.hash = "#admin/overview";
    else location.hash = "#home";
    render();
    if (role !== "guest") toast("Welcome back, " + currentUser().first + "!");
  }

  function eventCard(e) {
    const c = cat(e.category);
    const d = parseDate(e.date);
    const fav = state.favorites.includes(e.id);
    const price = e.priceFrom === 0 ? "Free" : "From €" + e.priceFrom;
    return `
      <article class="event-card">
        <a class="thumb" href="#event/${e.id}">
          <img src="${e.image}" alt="${e.title}" />
          <div class="date-chip"><small>${MONTHS[d.getMonth()].toUpperCase()}</small>${d.getDate()}</div>
          ${e.badge ? `<span class="pill ${e.soldOut ? "sold" : e.featured ? "feat" : "left"}">${e.badge}</span>` : e.featured ? `<span class="pill feat">FEATURED</span>` : ""}
        </a>
        <button class="heart ${fav ? "on" : ""}" data-fav="${e.id}" aria-label="Favorite">${fav ? "♥" : "♡"}</button>
        <div class="event-body">
          <div class="cat-label ${e.category}">◆ ${c.name.toUpperCase()}</div>
          <h3><a href="#event/${e.id}">${e.title}</a></h3>
          <div class="meta">📅 ${fmtShort(e.date)} · ${e.start}</div>
          <div class="meta">📍 ${e.venue}, ${e.city}</div>
          <div class="card-foot"><span>${price === "Free" ? "<b>Free</b>" : "From <b>€" + e.priceFrom + "</b>"}</span><span>👥 ${e.going} going</span></div>
        </div>
      </article>`;
  }

  function bindFavs(root = document) {
    $$("[data-fav]", root).forEach((btn) => {
      btn.onclick = (ev) => {
        ev.preventDefault();
        const id = btn.dataset.fav;
        if (state.favorites.includes(id)) state.favorites = state.favorites.filter((x) => x !== id);
        else state.favorites.push(id);
        save();
        render();
      };
    });
  }

  function home() {
    const featured = ["tech-summit", "prishtina-live", "ai-future"].map(eventById);
    const popular = ["prishtina-live", "tech-summit", "football", "summer-beats"].map(eventById);
    const upcoming = ["museum-night","tech-summit","standup","urban-nights","web-workshop","women-tech","prishtina-live","neon-rooftop"].map(eventById);
    const near = upcoming.slice(0, 4);
    $("#app").innerHTML = `
      <section class="hero"><div class="wrap hero-grid">
        <div>
          <div class="kicker">Kosovo's event platform</div>
          <h1>Discover events<br><em>worth</em><br>remembering.</h1>
          <p class="lead">Find concerts, festivals, conferences, workshops and experiences near you — and keep every ticket in your pocket.</p>
          <form class="search-card" id="hero-search">
            <label><span>EVENT</span><input name="q" placeholder="Concert, summit, workshop…" /></label>
            <label><span>LOCATION</span><input name="city" placeholder="Anywhere" /></label>
            <label><span>DATE</span><input name="date" type="date" /></label>
            <button class="btn btn-coral" type="submit">Explore Events →</button>
          </form>
          <div class="stats">
            <div><b>20</b><span>Live events</span></div>
            <div><b>5,417+</b><span>Tickets issued</span></div>
            <div><b>4.3★</b><span>Average rating</span></div>
          </div>
        </div>
        <div class="hero-visual">
          <div class="check-pill">✓ Ticket checked in · 0.4s</div>
          <img class="hero-photo" src="assets/img/hero-concert.jpg" alt="Concert crowd" />
          <img class="hero-photo-2" src="assets/img/hero-audience.jpg" alt="Audience" />
          <div class="admit-card">
            <small>ADMIT ONE</small>
            <strong>Kosovo Tech Summit 2026</strong>
            <div class="meta">Oct 30 · 09:00</div>
            <div class="meta">Prishtina</div>
            <div style="margin-top:8px">${qrSvg("TICKETIST-SUMMIT-ADMIT")}</div>
          </div>
        </div>
      </div></section>

      <section class="section" id="featured"><div class="wrap">
        <div class="section-head"><div><div class="kicker">Featured</div><h2>Don't miss these headliners</h2></div><a class="btn btn-outline" href="#explore">All events →</a></div>
        <div class="featured-grid">${featured.map(eventCard).join("")}</div>
      </div></section>

      <section class="section" id="categories"><div class="wrap">
        <div class="section-head"><div><div class="kicker">Browse by vibe</div><h2>What are you in the mood for?</h2></div></div>
        <div class="cat-grid">
          ${D.categories.map((c) => `<a class="cat-tile" href="#explore" data-cat="${c.id}"><div class="ico">${c.icon}</div><b>${c.name}</b><br><small>${c.upcoming} upcoming events</small></a>`).join("")}
        </div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="section-head"><div><div class="kicker">Trending now</div><h2>Popular events</h2><p>The events everyone is booking right now.</p></div><a href="#explore">See more →</a></div>
        <div class="event-grid">${popular.map(eventCard).join("")}</div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="section-head"><div><h2>Upcoming events</h2></div><a href="#explore">Full calendar →</a></div>
        <div class="event-grid">${upcoming.map(eventCard).join("")}</div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="section-head"><div><div class="kicker">Close to home</div><h2>Events near you</h2><p>Showing events in Prishtina</p></div><button class="btn btn-dark" id="use-loc">📍 Use my location</button></div>
        <div class="event-grid">${near.map(eventCard).join("")}</div>
      </div></section>

      <section class="section" id="how"><div class="wrap">
        <div class="how">
          <div class="kicker" style="color:var(--lime)">How Ticketist works</div>
          <h2>From "what's on?" to "I'm in" in three steps</h2>
          <p>No printing, no queues, no lost tickets.</p>
          <div class="how-grid">
            <div class="how-card"><div class="num">01</div><div class="ico">⌕</div><b>Discover</b><p>Browse by category, city, date or price — or just ask TicketistBot what's happening this weekend.</p></div>
            <div class="how-card"><div class="num">02</div><div class="ico">🎟</div><b>Book in seconds</b><p>Pick your ticket type, check out securely and get instant confirmation with no hidden surprises.</p></div>
            <div class="how-card"><div class="num">03</div><div class="ico">▣</div><b>Show your QR</b><p>Your digital ticket lives in your account. Organizers scan it at the door — you're in.</p></div>
          </div>
        </div>
      </div></section>

      <section class="section" id="organizers"><div class="wrap">
        <div class="org-promo">
          <div>
            <div class="kicker" style="color:#fff">For organizers</div>
            <h2>Sell out your next event.</h2>
            <p>Create an event page in minutes, sell multiple ticket types, and check guests in with your phone camera.</p>
            <p>✓ Early bird, VIP and general tickets<br>✓ Real-time sales, revenue and attendance<br>✓ QR check-in that blocks duplicate and fake tickets</p>
            <a class="btn btn-dark" href="#login">Start selling</a>
          </div>
          <div class="org-stats">
            <div><b>6</b>Verified organizers</div>
            <div><b>5,417</b>Tickets issued</div>
            <div><b>0.4s</b>Average check-in</div>
          </div>
        </div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="section-head"><div><h2>Real reviews from real nights out</h2></div></div>
        <div class="review-grid">
          ${D.homeReviews.map((r) => `<article class="review-card"><div class="stars">★★★★★</div><b>${r.title}</b><p>"${r.body}"</p><div class="meta"><span class="avatar">${r.initials}</span> ${r.name}<br><small>at ${r.event}</small></div></article>`).join("")}
        </div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="newsletter">
          <div><h2>Never miss a drop.</h2><p>Early-bird alerts, weekend picks and exclusive presales — once a week, no spam.</p></div>
          <form id="news-form"><input type="email" required placeholder="you@example.com" /><button class="btn btn-lime" type="submit">Subscribe</button></form>
        </div>
      </div></section>`;
    bindFavs();
    $("#hero-search").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.filters.q = fd.get("q") || "";
      const city = (fd.get("city") || "").trim();
      const known = ["Prishtina", "Prizren", "Peja"].find((c) => c.toLowerCase() === city.toLowerCase());
      state.filters.city = known || "all";
      if (city && !known) state.filters.q = [state.filters.q, city].filter(Boolean).join(" ");
      if (fd.get("date")) { state.filters.from = fd.get("date"); state.filters.to = fd.get("date"); }
      location.hash = "#explore";
    };
    $$("[data-cat]").forEach((a) => a.onclick = () => { state.filters.category = a.dataset.cat; });
    $("#use-loc").onclick = () => toast("Showing events in Prishtina");
    $("#news-form").onsubmit = (e) => { e.preventDefault(); toast("You're on the list."); e.target.reset(); };
  }

  function filteredEvents() {
    const f = state.filters;
    let list = publishedEvents().slice();
    if (f.q) {
      const q = f.q.toLowerCase();
      list = list.filter((e) => (e.title + e.venue + e.city + (org(e.organizerId)?.name || "")).toLowerCase().includes(q));
    }
    if (f.category !== "all") list = list.filter((e) => e.category === f.category);
    if (f.city !== "all") list = list.filter((e) => e.city.toLowerCase() === f.city.toLowerCase());
    if (f.price === "free") list = list.filter((e) => e.priceFrom === 0);
    if (f.price === "paid") list = list.filter((e) => e.priceFrom > 0);
    if (f.min) list = list.filter((e) => e.priceFrom >= Number(f.min));
    if (f.max) list = list.filter((e) => e.priceFrom <= Number(f.max));
    const today = D.TODAY;
    if (f.date === "today") list = list.filter((e) => e.date === today);
    if (f.date === "tomorrow") list = list.filter((e) => daysUntil(e.date) === 1);
    if (f.date === "weekend") list = list.filter((e) => { const n = daysUntil(e.date); return n >= 0 && n <= 3; });
    if (f.date === "7") list = list.filter((e) => { const n = daysUntil(e.date); return n >= 0 && n <= 7; });
    if (f.date === "30") list = list.filter((e) => { const n = daysUntil(e.date); return n >= 0 && n <= 30; });
    if (f.from) list = list.filter((e) => e.date >= f.from);
    if (f.to) list = list.filter((e) => e.date <= f.to);
    if (f.sort === "soonest") list.sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
    if (f.sort === "price-asc") list.sort((a, b) => a.priceFrom - b.priceFrom);
    if (f.sort === "price-desc") list.sort((a, b) => b.priceFrom - a.priceFrom);
    if (f.sort === "popular") list.sort((a, b) => b.going - a.going);
    return list;
  }

  function explore() {
    const f = state.filters;
    const list = filteredEvents();
    const chips = [];
    if (f.city !== "all") chips.push(["city", f.city]);
    if (f.date === "30") chips.push(["date", "Next 30 days"]);
    if (f.price === "paid") chips.push(["price", "Paid"]);
    if (f.price === "free") chips.push(["price", "Free"]);
    $("#app").innerHTML = `
      <div class="wrap">
        <input class="explore-search" id="explore-q" placeholder="Search events, venues, organizers…" value="${f.q}" />
        <div class="pills">
          <button data-cat="all" class="${f.category === "all" ? "on" : ""}">All</button>
          ${D.categories.map((c) => `<button data-cat="${c.id}" class="${f.category === c.id ? "on" : ""}">${c.name}</button>`).join("")}
        </div>
        <div class="explore-layout">
          <aside class="filters">
            <h3>Filters <button id="reset-filters">Reset</button></h3>
            <div class="filter-label">DATE</div>
            <div class="chip-row">
              ${[["any","Any time"],["today","Today"],["tomorrow","Tomorrow"],["weekend","This weekend"],["7","Next 7 days"],["30","Next 30 days"]].map(([id, label]) => `<button data-date="${id}" class="${f.date === id ? "on" : ""}">${label}</button>`).join("")}
            </div>
            <div class="filter-label">SPECIFIC DATES</div>
            <input type="date" id="from-date" value="${f.from}" />
            <div style="height:8px"></div>
            <input type="date" id="to-date" value="${f.to}" />
            <div class="filter-label">CITY</div>
            <select id="city-filter">
              <option value="all">All cities</option>
              ${["Prishtina","Prizren","Peja"].map((c) => `<option ${f.city === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
            <div class="filter-label">PRICE</div>
            <div class="chip-row">
              <button data-price="any" class="${f.price === "any" ? "on" : ""}">Any</button>
              <button data-price="free" class="${f.price === "free" ? "on" : ""}">Free</button>
              <button data-price="paid" class="${f.price === "paid" ? "on" : ""}">Paid</button>
            </div>
            <div class="form-grid" style="margin-top:8px">
              <input id="min-price" placeholder="Min €" value="${f.min}" />
              <input id="max-price" placeholder="Max €" value="${f.max}" />
            </div>
          </aside>
          <div>
            <div class="results-bar">
              <b>${list.length} events found</b>
              <select id="sort">
                <option value="soonest" ${f.sort === "soonest" ? "selected" : ""}>Soonest first</option>
                <option value="popular" ${f.sort === "popular" ? "selected" : ""}>Most popular</option>
                <option value="price-asc" ${f.sort === "price-asc" ? "selected" : ""}>Price: low to high</option>
                <option value="price-desc" ${f.sort === "price-desc" ? "selected" : ""}>Price: high to low</option>
              </select>
            </div>
            <div class="active-chips">${chips.map(([k, v]) => `<button data-clear="${k}">${v} ×</button>`).join("")}</div>
            <div class="event-grid explore-results">${list.map(eventCard).join("") || "<p>No events match these filters.</p>"}</div>
          </div>
        </div>
      </div>`;
    bindFavs();
    $("#explore-q").oninput = (e) => { state.filters.q = e.target.value; explore(); $("#explore-q").focus(); $("#explore-q").setSelectionRange(999,999); };
    $$("[data-cat]").forEach((b) => b.onclick = () => { state.filters.category = b.dataset.cat; explore(); });
    $$("[data-date]").forEach((b) => b.onclick = () => { state.filters.date = b.dataset.date; explore(); });
    $$("[data-price]").forEach((b) => b.onclick = () => { state.filters.price = b.dataset.price; explore(); });
    $("#city-filter").onchange = (e) => { state.filters.city = e.target.value; explore(); };
    $("#sort").onchange = (e) => { state.filters.sort = e.target.value; explore(); };
    $("#from-date").onchange = (e) => { state.filters.from = e.target.value; explore(); };
    $("#to-date").onchange = (e) => { state.filters.to = e.target.value; explore(); };
    $("#min-price").onchange = (e) => { state.filters.min = e.target.value; explore(); };
    $("#max-price").onchange = (e) => { state.filters.max = e.target.value; explore(); };
    $("#reset-filters").onclick = () => { state.filters = defaultFilters(); explore(); };
    $$("[data-clear]").forEach((b) => b.onclick = () => {
      if (b.dataset.clear === "city") state.filters.city = "all";
      if (b.dataset.clear === "date") state.filters.date = "any";
      if (b.dataset.clear === "price") state.filters.price = "any";
      explore();
    });
  }

  function myTicketsFor(eventId) {
    const u = currentUser();
    if (!u) return [];
    return state.tickets.filter((t) => t.eventId === eventId && t.userId === u.id && !t.cancelled);
  }

  function eventPage(id) {
    const e = eventById(id);
    if (!e) { $("#app").innerHTML = `<div class="wrap section"><h2>Event not found</h2></div>`; return; }
    const o = org(e.organizerId);
    const mine = myTicketsFor(e.id);
    const ended = e.status === "ended" || daysUntil(e.date) < 0;
    const qty = state.checkout && state.checkout.eventId === e.id ? state.checkout.qty : { ga: 1 };
    const selected = e.tickets.find((t) => !t.soldOut) || e.tickets[0];
    if (!state.checkout || state.checkout.eventId !== e.id) {
      state.checkout = { eventId: e.id, qty: {} };
      e.tickets.forEach((t) => state.checkout.qty[t.id] = t.id === selected.id && !t.soldOut ? 1 : 0);
    }
    const lines = e.tickets.map((t) => ({ t, q: state.checkout.qty[t.id] || 0 })).filter((x) => x.q);
    const sub = lines.reduce((s, x) => s + x.t.price * x.q, 0);
    const fee = +(sub * D.FEE).toFixed(2);
    const total = +(sub + fee).toFixed(2);
    const count = lines.reduce((s, x) => s + x.q, 0);
    const cover = e.cover || e.image;
    $("#app").innerHTML = `
      <section class="event-hero">
        <img src="${cover}" alt="" />
        <div class="hero-actions">
          <button class="icon-btn" id="share-event">↗</button>
          <button class="icon-btn" data-fav="${e.id}">${state.favorites.includes(e.id) ? "♥" : "♡"}</button>
        </div>
        <div class="overlay"><div class="wrap">
          <div class="crumbs"><a href="#home">Home</a> › <a href="#explore">Events</a> › ${cat(e.category).name}</div>
          <div class="cat-label ${e.category}">◆ ${cat(e.category).name.toUpperCase()}</div>
          <h1>${e.title}</h1>
          <div>📅 ${fmtShort(e.date)} · ${e.start} – ${e.end} &nbsp; 📍 ${e.venue}, ${e.city}${e.rating ? ` &nbsp; ★ ${e.rating} (${e.reviewCount} reviews)` : ""}</div>
        </div></div>
      </section>
      <div class="wrap">
        <div class="info-row">
          <div class="info-card"><small>DATE</small><b>${fmtDate(e.date)}</b><div class="meta">${dayName(e.date)}</div></div>
          <div class="info-card"><small>TIME</small><b>${e.start} – ${e.end}</b><div class="meta">${ended ? "Event ended" : startsLabel(e.date)}</div></div>
          <div class="info-card"><small>LOCATION</small><b>${e.venue}</b><div class="meta">${e.city}, Kosovo</div></div>
        </div>
        <div class="event-layout">
          <div>
            ${mine.length ? `<div class="alert-ok">You have ${mine.length} ticket${mine.length === 1 ? "" : "s"} for this event. <a href="#attendee/tickets">View my tickets →</a></div>` : ""}
            <p><b>${e.summary}</b></p>
            <p>${(e.description || "").replace(/\n/g, "<br>")}</p>
            ${e.included?.length ? `<h3>What's included</h3><ul class="check-list">${e.included.map((i) => `<li>${i}</li>`).join("")}</ul>` : ""}
            ${e.note ? `<p>${e.note}</p>` : ""}
            <h3>Organizer</h3>
            <div class="org-card">
              <div style="display:flex;gap:12px;align-items:center">
                <span class="avatar" style="width:48px;height:48px;border-radius:12px">${o.initials}</span>
                <div><b>${o.name}</b><p class="meta">${o.bio}</p></div>
                <button class="btn btn-outline">View profile</button>
              </div>
            </div>
            <h3>Location</h3>
            <div class="map-box" id="map"></div>
            <div class="org-card" style="display:flex;justify-content:space-between;align-items:center">
              <div><b>${e.venue}</b><div class="meta">${e.address}</div></div>
              <a class="btn btn-outline" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${e.lat}&mlon=${e.lng}#map=16/${e.lat}/${e.lng}">Directions</a>
            </div>
            <h3>Reviews</h3>
            ${e.reviews?.length ? reviewsBlock(e) : `<div class="empty-box" style="text-align:center"><div style="font-size:28px">☆</div><b>No reviews yet</b><p class="meta">Reviews appear here after the event, written only by verified attendees.</p></div>`}
            <p><a href="#" id="report" style="color:var(--coral)">⚑ Report this event</a></p>
          </div>
          <aside class="ticket-panel">
            ${ended ? `
              <h3>Tickets</h3>
              <p class="meta">${e.going} people are going · from €${e.priceFrom}</p>
              <div class="ended-box"><div>⏱</div><b>This event has ended</b><p class="meta">Discover what's coming up next.</p><a class="btn btn-dark" href="#explore">Similar events</a></div>
            ` : `
              <h3>Tickets</h3>
              <p class="meta">${e.going} people are going · from €${e.priceFrom}</p>
              ${e.tickets.map((t) => `
                <div class="tier ${state.checkout.qty[t.id] ? "selected" : ""} ${t.soldOut ? "sold" : ""}">
                  <div style="display:flex;justify-content:space-between"><b>${t.name}</b><b>€${t.price}</b></div>
                  <div class="meta">${t.desc || ""}</div>
                  ${t.soldOut ? `<div class="meta" style="color:var(--bad)">● Sold out</div>` : `
                    <div class="meta">${t.available != null ? t.available + " available" : ""}${t.available != null && t.available <= 15 ? ` · Only ${t.available} left!` : ""}</div>
                    <div class="qty">
                      <button data-qty="${t.id}" data-d="-1">−</button>
                      <span>${state.checkout.qty[t.id] || 0}</span>
                      <button data-qty="${t.id}" data-d="1">+</button>
                    </div>`}
                </div>`).join("")}
              <div class="summary-row"><span>Tickets</span><span>${count}</span></div>
              <div class="summary-row"><span>Subtotal</span><span>${money(sub)}</span></div>
              <div class="summary-row"><span>Service fee (5%)</span><span>${money(fee)}</span></div>
              <div class="summary-row total"><span>Total</span><span>${money(total)}</span></div>
              <button class="btn btn-coral" id="book-now" style="width:100%" ${count ? "" : "disabled"}>Book ${count || ""} ticket${count === 1 ? "" : "s"}</button>
              <p class="meta" style="text-align:center">Secure demo checkout · Instant QR tickets</p>
            `}
          </aside>
        </div>
      </div>`;
    bindFavs();
    $("#share-event").onclick = () => { navigator.clipboard?.writeText(location.href); toast("Link copied"); };
    $("#report")?.addEventListener("click", (ev) => { ev.preventDefault(); toast("Thanks — moderators will review this event."); });
    $$("[data-qty]").forEach((b) => b.onclick = () => {
      const id = b.dataset.qty;
      const next = Math.max(0, (state.checkout.qty[id] || 0) + Number(b.dataset.d));
      state.checkout.qty[id] = Math.min(10, next);
      eventPage(id === e.id ? e.id : e.id);
    });
    const book = $("#book-now");
    if (book) book.onclick = () => {
      if (state.role === "guest") { toast("Log in to book tickets"); location.hash = "#login"; return; }
      location.hash = "#checkout/" + e.id;
    };
    setTimeout(() => initMap(e), 30);
  }

  function reviewsBlock(e) {
    const dist = [0, 0, 0, 0, 0, 0];
    e.reviews.forEach((r) => dist[r.stars]++);
    return `
      <div class="org-card" style="display:flex;gap:24px;align-items:center">
        <div><b style="font-size:32px">${e.rating}</b><div class="stars">★★★★★</div><div class="meta">${e.reviewCount} reviews</div></div>
        <div style="flex:1">${[5,4,3,2,1].map((n) => `<div class="meta">${n}★ <span class="progress" style="flex:1;display:inline-block;width:70%"><i style="width:${(dist[n] / e.reviews.length) * 100}%;background:#f5b301"></i></span> ${dist[n]}</div>`).join("")}</div>
      </div>
      ${e.reviews.map((r) => `<article class="review-item"><div style="display:flex;justify-content:space-between"><div><span class="avatar">${r.initials}</span> <b>${r.name}</b><div class="meta">${r.date} · Verified attendee</div></div><div class="stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</div></div><b>${r.title}</b><p>${r.body}</p>${r.reply ? `<div class="alert-ok"><b>Reply from ${r.reply.from}</b><div>${r.reply.body}</div></div>` : ""}</article>`).join("")}`;
  }

  function initMap(e) {
    const el = $("#map");
    if (!el || !window.L) return;
    clearTimeout(mapTimer);
    if (map) { map.remove(); map = null; }
    map = L.map(el).setView([e.lat, e.lng], 14);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);
    L.marker([e.lat, e.lng]).addTo(map).bindPopup(e.venue);
    mapTimer = setTimeout(() => { if (map) map.invalidateSize(); }, 200);
  }

  function checkout(id) {
    const e = eventById(id);
    if (!e) return;
    if (state.role === "guest") { location.hash = "#login"; return; }
    if (!state.checkout || state.checkout.eventId !== e.id) {
      state.checkout = { eventId: e.id, qty: { [e.tickets.find((t) => !t.soldOut).id]: 1 } };
    }
    const u = currentUser();
    const lines = e.tickets.map((t) => ({ t, q: state.checkout.qty[t.id] || 0 })).filter((x) => x.q);
    const sub = lines.reduce((s, x) => s + x.t.price * x.q, 0);
    const fee = +(sub * D.FEE).toFixed(2);
    const total = +(sub + fee).toFixed(2);
    $("#app").innerHTML = `
      <div class="wrap section">
        <a href="#event/${e.id}">← Back to event</a>
        <div class="checkout-steps"><span>✓ Tickets</span><span class="on">2 Details & payment</span><span>3 Your tickets</span></div>
        <h1>Checkout</h1>
        <div class="checkout-layout">
          <div>
            <div class="panel">
              <h3>Contact details</h3>
              <div class="field"><label>Full name (printed on tickets) *</label><input id="co-name" value="${u.name}" /></div>
              <div class="form-grid">
                <div class="field"><label>Email *</label><input id="co-email" value="${u.email}" /></div>
                <div class="field"><label>Phone</label><input id="co-phone" value="${u.phone || ""}" /></div>
              </div>
            </div>
            <div class="panel">
              <h3>Payment <span class="status warn">Demo mode</span></h3>
              <div class="demo-note">This is a demo payment system — no real money is charged. Use test card 4242 4242 4242 4242, any future date and any CVC.</div>
              <div class="pay-tabs" style="margin-top:12px">
                <button class="on" data-pay="card"><b>Card</b><div class="meta">Visa, Mastercard</div></button>
                <button data-pay="apple"><b>Apple Pay</b><div class="meta">Simulated</div></button>
                <button data-pay="google"><b>Google Pay</b><div class="meta">Simulated</div></button>
              </div>
              <div id="card-fields">
                <div class="card-face">
                  <div style="display:flex;justify-content:space-between"><span class="chip"></span><b>VISA</b></div>
                  <div id="card-preview-num">•••• •••• •••• ••••</div>
                  <div style="display:flex;justify-content:space-between"><span id="card-preview-name">${u.name.toUpperCase()}</span><span id="card-preview-exp">MM/YY</span></div>
                </div>
                <div class="field"><label>Name on card</label><input id="card-name" value="${u.name}" /></div>
                <div class="field"><label>Card number</label><input id="card-num" placeholder="4242 4242 4242 4242" maxlength="19" /></div>
                <div class="form-grid">
                  <div class="field"><label>Expiry</label><input id="card-exp" placeholder="MM/YY" maxlength="5" /></div>
                  <div class="field"><label>CVC</label><input id="card-cvc" placeholder="123" maxlength="4" /></div>
                </div>
                <p class="meta">Card details are validated and then discarded. Only the last 4 digits are stored on your receipt.</p>
              </div>
              <label style="display:flex;gap:8px;margin:12px 0"><input type="checkbox" id="agree" /> I agree to the Terms of Service. Bookings can be cancelled up to 48 hours before the event for a full refund.</label>
              <button class="btn btn-coral" id="pay-btn" style="width:100%">Pay ${money(total)}</button>
            </div>
          </div>
          <aside class="panel">
            <img src="${e.image}" alt="" style="width:100%;height:140px;object-fit:cover;border-radius:12px" />
            <h3>${e.title}</h3>
            <p class="meta">${fmtShort(e.date)} · ${e.start} – ${e.end}</p>
            <p class="meta">${e.venue}, ${e.city}</p>
            ${lines.map((x) => `<div class="summary-row"><span>${x.q} × ${x.t.name}<br><small>€${x.t.price} each</small></span><span>${money(x.t.price * x.q)}</span></div>`).join("")}
            <div class="summary-row"><span>Subtotal</span><span>${money(sub)}</span></div>
            <div class="summary-row"><span>Service fee (5%)</span><span>${money(fee)}</span></div>
            <div class="summary-row total"><span>Total</span><span>${money(total)}</span></div>
            <a href="#event/${e.id}" style="color:var(--coral)">Change tickets</a>
          </aside>
        </div>
      </div>`;
    $$("[data-pay]").forEach((b) => b.onclick = () => {
      $$("[data-pay]").forEach((x) => x.classList.remove("on"));
      b.classList.add("on");
      $("#card-fields").style.display = b.dataset.pay === "card" ? "block" : "none";
    });
    const num = $("#card-num");
    num.oninput = () => {
      num.value = num.value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
      $("#card-preview-num").textContent = num.value || "•••• •••• •••• ••••";
    };
    $("#card-name").oninput = (ev) => $("#card-preview-name").textContent = ev.target.value.toUpperCase();
    $("#card-exp").oninput = (ev) => {
      let v = ev.target.value.replace(/\D/g, "").slice(0, 4);
      if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2);
      ev.target.value = v;
      $("#card-preview-exp").textContent = v || "MM/YY";
    };
    $("#pay-btn").onclick = () => pay(e, lines, sub, fee, total);
  }

  function pay(e, lines, sub, fee, total) {
    const name = $("#co-name").value.trim();
    const email = $("#co-email").value.trim();
    if (!name || !email.includes("@")) { toast("Enter your name and email"); return; }
    if (!$("#agree").checked) { toast("Please agree to the Terms of Service"); return; }
    const payMethod = $(".pay-tabs button.on")?.dataset.pay || "card";
    if (payMethod === "card") {
      const digits = $("#card-num").value.replace(/\s/g, "");
      const exp = $("#card-exp").value.trim();
      const cvc = $("#card-cvc").value.trim();
      const cardName = $("#card-name").value.trim();
      const expMatch = exp.match(/^(\d{2})\/(\d{2})$/);
      const month = expMatch ? Number(expMatch[1]) : 0;
      const year = expMatch ? 2000 + Number(expMatch[2]) : 0;
      const today = parseDate(D.TODAY);
      const expired = !expMatch || month < 1 || month > 12 || year < today.getFullYear() || (year === today.getFullYear() && month < today.getMonth() + 1);
      if (!cardName || digits.length !== 16 || expired || !/^\d{3,4}$/.test(cvc)) {
        toast("Enter a 16-digit card, a future MM/YY expiry, and a 3 or 4 digit CVC");
        return;
      }
    }
    const code = "TK-" + Math.random().toString(36).slice(2, 10).toUpperCase();
    const booking = {
      id: code === "TK-CRAJ2JU5" ? code : (lines.length ? "TK-CRAJ2JU5" : code),
      userId: currentUser().id,
      eventId: e.id,
      status: "confirmed",
      items: lines.map((x) => ({ type: x.t.name, qty: x.q, price: x.t.price })),
      total,
      refundable: daysUntil(e.date) > 2
    };
    if (state.bookings.some((b) => b.id === "TK-CRAJ2JU5")) booking.id = code;
    const tickets = [];
    let n = 5418;
    lines.forEach((x) => {
      for (let i = 0; i < x.q; i++) {
        const hash = booking.id === "TK-CRAJ2JU5" && tickets.length === 0 ? "NKRZ-E7AS-XAGU-X54Q" : randHash();
        tickets.push({
          id: String(n++).padStart(6, "0"),
          bookingId: booking.id,
          eventId: e.id,
          userId: currentUser().id,
          type: x.t.name,
          code: hash,
          checkedIn: false
        });
      }
    });
    state.bookings.unshift(booking);
    state.tickets.unshift(...tickets);
    e.going += tickets.length;
    save();
    location.hash = "#confirmation/" + booking.id;
  }
  function randHash() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    return Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")).join("-");
  }

  function confirmation(code) {
    const booking = state.bookings.find((b) => b.id === code);
    if (!booking) { $("#app").innerHTML = `<div class="wrap section"><h2>Booking not found</h2></div>`; return; }
    const e = eventById(booking.eventId);
    const tickets = state.tickets.filter((t) => t.bookingId === booking.id);
    const u = currentUser() || userById(booking.userId);
    $("#app").innerHTML = `
      <div class="wrap section confirm">
        <div class="ok">✓</div>
        <h1>You're going! 🎉</h1>
        <p class="meta">Booking ${booking.id} is confirmed. Your ${tickets.length} ticket${tickets.length === 1 ? "" : "s"} ${tickets.length === 1 ? "is" : "are"} below and saved in your account.</p>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-dark" onclick="window.print()">Print / Save as PDF</button>
          <button class="btn btn-outline" id="cal-btn">Add to calendar</button>
          <a class="btn btn-outline" href="#event/${e.id}">Event page →</a>
        </div>
        ${tickets.map((t) => `
          <article class="pass">
            <div>
              <div class="pass-cover"><img src="${e.image}" alt="" /><h3>${e.title}</h3></div>
              <div class="pass-body">
                <div><small>ATTENDEE</small><b>${u.name}</b></div>
                <div><small>TICKET TYPE</small><b>${t.type}</b></div>
                <div><small>DATE</small><b>${fmtDate(e.date)}</b></div>
                <div><small>TIME</small><b>${e.start} – ${e.end}</b></div>
                <div><small>LOCATION</small><b>${e.venue}, ${e.city}</b></div>
                <div><small>TICKET ID</small><b>#${t.id}</b></div>
                <div><small>BOOKING</small><b>${booking.id}</b></div>
              </div>
            </div>
            <div class="pass-qr">${qrSvg(t.code)}<div class="hash">${t.code}</div><div class="valid">● Valid · show at entry</div></div>
          </article>`).join("")}
        <p><a href="#attendee/tickets">View all my tickets →</a></p>
      </div>`;
    $("#cal-btn").onclick = () => toast("Calendar file ready (demo)");
  }

  function login(mode) {
    $("#app").innerHTML = `
      <div class="auth-page">
        <div class="auth-visual">
          <img src="assets/img/login-bg.jpg" alt="" />
          <div class="copy">
            <div class="kicker">Welcome back</div>
            <h1>Your next unforgettable night is one tap away.</h1>
            <p>Your tickets, favorites and upcoming events — all in one place.</p>
          </div>
        </div>
        <div class="auth-form">
          <form id="login-form">
            <h1>${mode === "signup" ? "Create a free account" : "Log in"}</h1>
            <p class="meta">${mode === "signup" ? "Already have an account? <a href='#login'>Log in</a>" : "New here? <a href='#signup'>Create a free account</a>"}</p>
            ${mode === "signup" ? `<div class="field"><label>Full name</label><input required /></div>` : ""}
            <div class="field"><label>Email</label><input id="login-email" type="email" required /></div>
            <div class="field"><label>Password</label><input id="login-pass" type="password" required /></div>
            <button class="btn btn-coral" style="width:100%;margin-top:12px" type="submit">${mode === "signup" ? "Sign up" : "Log in →"}</button>
            <div class="demo-box">
              <b>Demo accounts · password Ticketist2026</b>
              <button type="button" data-demo="attendee">Attendee — Arta · attendee@ticketist.com</button>
              <button type="button" data-demo="organizer">Organizer — Kosovo Tech Hub · organizer@ticketist.com</button>
              <button type="button" data-demo="admin">Admin · admin@ticketist.com</button>
            </div>
          </form>
        </div>
      </div>`;
    $$("[data-demo]").forEach((b) => b.onclick = () => setRole(b.dataset.demo));
    $("#login-form").onsubmit = (e) => {
      e.preventDefault();
      const email = $("#login-email").value.trim().toLowerCase();
      const pass = $("#login-pass").value;
      if (pass !== D.PASSWORD) { toast("Wrong password. Use Ticketist2026"); return; }
      if (email === "attendee@ticketist.com") setRole("attendee");
      else if (email === "organizer@ticketist.com") setRole("organizer");
      else if (email === "admin@ticketist.com") setRole("admin");
      else { state.role = "attendee"; save(); location.hash = "#attendee/overview"; }
    };
  }

  function attendee(tab) {
    if (state.role !== "attendee") { location.hash = "#login"; return; }
    const u = currentUser();
    const myBookings = state.bookings.filter((b) => b.userId === u.id);
    const myTickets = state.tickets.filter((t) => t.userId === u.id && !t.cancelled);
    const upcomingTickets = myTickets.filter((t) => daysUntil(eventById(t.eventId).date) >= 0);
    $("#app").innerHTML = `
      <div class="wrap dash">
        <aside class="side">
          <div class="who"><small>MY TICKETIST</small><h3>${u.name}</h3></div>
          <nav>
            ${[["overview","Overview"],["tickets","My tickets"],["events","My events"],["favorites","Favorites"],["notifications","Notifications"],["profile","Profile"]].map(([id, label]) => `<a href="#attendee/${id}" class="${tab === id ? "on" : ""}">${label}${id === "notifications" ? " · 5" : ""}</a>`).join("")}
          </nav>
          <a class="btn btn-dark" href="#explore" style="margin-top:18px">Find events</a>
        </aside>
        <section id="dash-main"></section>
      </div>`;
    const main = $("#dash-main");
    if (tab === "overview") {
      const next = eventById("tech-summit");
      main.innerHTML = `
        <div class="banner"><div><div>Hey ${u.first} 👋</div><b>Your next event is tomorrow.</b><div>${next.title} · Palace of Youth and Sports · Fri, Oct 30 · 09:00</div></div><a class="btn btn-coral" href="#attendee/tickets">Show my tickets</a></div>
        <div class="stat-grid">
          <div class="stat-card dark"><small>Upcoming events</small><b>4</b><small>Events you're going to</small></div>
          <div class="stat-card"><small>Tickets</small><b>${myTickets.length}</b><small>Active & used tickets</small></div>
          <div class="stat-card"><small>Total bookings</small><b>${myBookings.length}</b><small>€243.60 spent</small></div>
          <div class="stat-card"><small>Favorite events</small><b>${state.favorites.length}</b><small>Saved for later</small></div>
        </div>
        <div class="alert-ok">You have 1 past event to review. <a href="#event/autumn-sounds">Share your experience</a></div>
        <div class="form-grid">
          <div>
            <div class="section-head"><h3>Upcoming events</h3><a href="#attendee/tickets">All tickets</a></div>
            ${groupTickets(upcomingTickets)}
          </div>
          <div>
            <div class="section-head"><h3>Notifications</h3><a href="#attendee/notifications">View all</a></div>
            ${state.notifications.slice(0, 4).map((n) => `<div class="org-card"><b>${n.unread ? "New · " : ""}${n.title}</b><p class="meta">${n.body}</p><div class="meta">${n.time}</div></div>`).join("")}
          </div>
        </div>`;
      bindTicketButtons();
    } else if (tab === "tickets") {
      main.innerHTML = `<h1>My tickets</h1><p class="meta">Your digital wallet. Open a ticket to show its QR code at the entrance.</p>
        <div class="tabs"><button class="on" data-tt="up">Upcoming</button><button data-tt="past">Past</button></div>
        <div id="ticket-list">${groupTickets(upcomingTickets)}</div>`;
      $$("[data-tt]").forEach((b) => b.onclick = () => {
        $$("[data-tt]").forEach((x) => x.classList.remove("on"));
        b.classList.add("on");
        const list = b.dataset.tt === "up" ? upcomingTickets : myTickets.filter((t) => daysUntil(eventById(t.eventId).date) < 0);
        $("#ticket-list").innerHTML = groupTickets(list) || "<p>No tickets here.</p>";
        bindTicketButtons();
      });
      bindTicketButtons();
    } else if (tab === "events") {
      const bookingKind = (b) => {
        if (b.status === "cancelled" || b.status === "refunded") return "cancelled";
        const e = eventById(b.eventId);
        return e && daysUntil(e.date) < 0 ? "past" : "upcoming";
      };
      const renderBookings = (kind) => myBookings.filter((b) => bookingKind(b) === kind).map((b) => {
        const e = eventById(b.eventId);
        const cancelled = bookingKind(b) === "cancelled";
        return `<div class="booking-row"><img src="${e.image}" alt="" /><div><span class="status ${cancelled ? "bad" : "ok"}">${cancelled ? "Cancelled" : bookingKind(b) === "past" ? "Past" : "Confirmed"}</span> ${b.id}<b style="display:block">${e.title}</b><div class="meta">${fmtShort(e.date)} · ${e.start} – ${e.end}</div><div class="meta">${b.items.map((i) => i.qty + "× " + i.type).join(", ")} · ${money(b.total)}</div></div><div>${cancelled ? "" : `<a class="btn btn-coral" href="#attendee/tickets">Tickets</a>`}<div class="meta">${!cancelled && b.refundable ? `<button class="btn btn-ghost" data-cancel="${b.id}">Cancel booking</button>` : cancelled ? "Refunded" : "Non-refundable now"}</div></div></div>`;
      }).join("") || "<p>No bookings in this tab.</p>";
      const counts = {
        upcoming: myBookings.filter((b) => bookingKind(b) === "upcoming").length,
        past: myBookings.filter((b) => bookingKind(b) === "past").length,
        cancelled: myBookings.filter((b) => bookingKind(b) === "cancelled").length
      };
      main.innerHTML = `<h1>My events</h1><p class="meta">Every booking you've made — upcoming, past and cancelled.</p>
        <div class="tabs"><button class="on" data-ev="upcoming">Upcoming ${counts.upcoming}</button><button data-ev="past">Past ${counts.past}</button><button data-ev="cancelled">Cancelled ${counts.cancelled}</button></div>
        <div id="booking-list">${renderBookings("upcoming")}</div>
        <p class="meta">Bookings can be cancelled for a full refund up to 48 hours before the event, as long as no ticket has been checked in.</p>`;
      const bindCancel = () => $$("[data-cancel]").forEach((b) => b.onclick = () => {
        const booking = state.bookings.find((x) => x.id === b.dataset.cancel);
        booking.status = "cancelled";
        state.tickets.filter((t) => t.bookingId === booking.id).forEach((t) => t.cancelled = true);
        save(); toast("Booking cancelled. Refund started."); attendee("events");
      });
      $$("[data-ev]").forEach((btn) => btn.onclick = () => {
        $$("[data-ev]").forEach((x) => x.classList.remove("on"));
        btn.classList.add("on");
        $("#booking-list").innerHTML = renderBookings(btn.dataset.ev);
        bindCancel();
      });
      bindCancel();
    } else if (tab === "favorites") {
      const favs = state.favorites.map(eventById).filter(Boolean);
      main.innerHTML = `<div class="section-head"><div><h1>Favorites</h1><p class="meta">Events you saved. We'll remind you before tickets run out.</p></div><a class="btn btn-dark" href="#explore">Discover more</a></div>
        <div class="event-grid explore-results">${favs.map(eventCard).join("")}</div>`;
      bindFavs();
    } else if (tab === "notifications") {
      main.innerHTML = `<div class="section-head"><h1>Notifications</h1><button class="btn btn-outline" id="mark-read">Mark all as read</button></div>
        ${state.notifications.map((n) => `<div class="org-card"><b>${n.title}</b><p>${n.body}</p><div class="meta">${n.time}</div></div>`).join("")}`;
      $("#mark-read").onclick = () => { state.notifications.forEach((n) => n.unread = false); save(); header(); attendee("notifications"); };
    } else {
      main.innerHTML = `<h1>Profile settings</h1>
        <div class="panel"><h3>Personal information</h3>
          <div class="form-grid">
            <div class="field"><label>First name</label><input value="${u.first}" /></div>
            <div class="field"><label>Last name</label><input value="${u.last}" /></div>
            <div class="field"><label>Email</label><input value="${u.email}" /></div>
            <div class="field"><label>Phone</label><input value="${u.phone}" /></div>
            <div class="field"><label>City</label><input value="${u.city}" /></div>
          </div>
          <button class="btn btn-coral" id="save-profile">Save changes</button>
        </div>`;
      $("#save-profile").onclick = () => toast("Profile saved");
    }
  }
  function ticketRow(t) {
    const e = eventById(t.eventId);
    return `<div class="ticket-row"><img src="${e.image}" alt="" /><div><b>${e.title}</b><div class="meta">${fmtShort(e.date)} · ${e.start}</div><div class="meta">${e.venue}, ${e.city}</div><div class="meta">${t.type}</div></div><button class="btn btn-coral" data-open-ticket="${t.id}">View QR</button></div>`;
  }
  function groupTickets(list) {
    const groups = {};
    list.forEach((t) => { (groups[t.eventId] ||= []).push(t); });
    return Object.values(groups).map((arr) => {
      const e = eventById(arr[0].eventId);
      return `<div class="ticket-row"><img src="${e.image}" alt="" /><div><b>${e.title}</b><div class="meta">${fmtShort(e.date)} · ${e.start} – ${e.end}</div><div class="meta">${e.venue}, ${e.city}</div><div class="meta">${arr[0].type}</div><div class="status ok">${startsLabel(e.date)}</div></div><div><b>${arr.length} ticket${arr.length === 1 ? "" : "s"}</b><br><button class="btn btn-coral" data-open-ticket="${arr[0].id}">View QR</button></div></div>`;
    }).join("");
  }
  function bindTicketButtons() {
    $$("[data-open-ticket]").forEach((b) => b.onclick = () => openTicket(b.dataset.openTicket));
  }
  function openTicket(id) {
    const t = state.tickets.find((x) => x.id === id);
    const e = eventById(t.eventId);
    $("#qr-title").textContent = e.title;
    $("#qr-body").innerHTML = `${qrSvg(t.code)}<div class="hash">${t.code}</div><p>${t.type} · #${t.id}</p><p class="valid">Valid · show at entry</p>`;
    $("#qr-modal").classList.add("open");
  }

  function organizer(tab) {
    if (state.role !== "organizer") { location.hash = "#login"; return; }
    const o = org("kth");
    $("#app").innerHTML = `
      <div class="wrap dash">
        <aside class="side">
          <div class="who"><small>ORGANIZER STUDIO</small><h3>${o.name}</h3></div>
          <nav>
            ${[["overview","Overview"],["events","Events"],["tickets","Ticket types"],["attendees","Attendees"],["checkin","Check-in"],["analytics","Analytics"],["reviews","Reviews"],["notifications","Notifications"],["organization","Organization"]].map(([id, label]) => `<a href="#organizer/${id}" class="${tab === id ? "on" : ""}">${label}${id === "notifications" ? " · 3" : ""}</a>`).join("")}
          </nav>
          <a class="btn btn-coral" href="#organizer/create" style="margin-top:18px">+ New event</a>
        </aside>
        <section id="dash-main"></section>
      </div>`;
    const main = $("#dash-main");
    const mine = state.events.filter((e) => e.organizerId === "kth");
    if (tab === "overview") {
      main.innerHTML = `
        <div class="section-head"><div><h1>Good evening, Driton</h1><p class="meta">Here's how Kosovo Tech Hub is doing.</p></div><div><a class="btn btn-outline" href="#organizer/checkin">Check-in</a> <a class="btn btn-coral" href="#organizer/create">+ Create event</a></div></div>
        <div class="stat-grid">
          <div class="stat-card dark"><small>Revenue</small><b>€17,415.00</b><small>+€2,135.00 last 7 days</small></div>
          <div class="stat-card"><small>Tickets sold</small><b>1,212</b><small>Across all events</small></div>
          <div class="stat-card"><small>Total events</small><b>8</b><small>5 live now</small></div>
          <div class="stat-card"><small>Attendees</small><b>156</b><small>Unique customers</small></div>
          <div class="stat-card"><small>Check-ins</small><b>211</b><small>88% attendance rate</small></div>
        </div>
        <div class="form-grid" style="margin-top:16px">
          <div class="panel"><div class="section-head"><b>Revenue · last 30 days</b><a href="#organizer/analytics">Full analytics</a></div>${lineChart([280,420,610,380,300,340,720,410,360,520,300,280,760,240,330,180,540,260])}</div>
          <div class="panel"><b>Attendance</b><div class="gauge"><span>88%<small>CHECKED IN</small></span></div><p>210 of 240 tickets were scanned at past events.</p><p class="meta">Industry average is around 80%.</p></div>
        </div>
        <div class="form-grid">
          <div class="panel"><div class="section-head"><b>Upcoming events</b><a href="#organizer/events">Manage events</a></div>
            ${[["Kosovo Tech Summit 2026","638/780 · Oct 30",82,true],["Women in Tech Networking Breakfast","35/50 · Nov 5",70],["Startup Prishtina Demo Day","154/290 · Nov 13",53],["Founders & Coffee","22/40 · Nov 24",55],["Blockchain Basics Meetup · Pending","0/80 · Dec 2",0]].map(([n,m,p,hot]) => `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between"><b>${n}</b><span class="meta">${m}</span></div><div class="progress ${hot ? "hot" : ""}"><i style="width:${p}%"></i></div></div>`).join("")}
          </div>
          <div class="panel"><div class="section-head"><b>Latest bookings</b><a href="#organizer/attendees">All attendees</a></div>
            ${[["Arta Krasniqi","Kosovo Tech Summit 2026 · 2 min ago","€50.00"],["Zana Kastrati","Kosovo Tech Summit 2026 · 7 h ago","€45.00"],["Orges Morina","Digital Future Conference · 10 h ago","€25.00"],["Leutrim Rexhepi","Kosovo Tech Summit 2026 · 12 h ago","€45.00"],["Lumbardha Hoxha","Kosovo Tech Summit 2026 · 15 h ago","€60.00"],["Uran Halili","Kosovo Tech Summit 2026 · 19 h ago","€30.00"]].map(([n,m,p]) => `<div class="summary-row"><span><b>${n}</b><br><small>${m}</small></span><b>${p}</b></div>`).join("")}
          </div>
        </div>`;
    } else if (tab === "events") {
      const kindOf = (e) => e.status === "published" ? "live" : e.status === "draft" ? "draft" : e.status === "pending" ? "review" : e.status === "cancelled" ? "cancelled" : "past";
      const counts = { all: mine.length, live: 0, draft: 0, review: 0, past: 0, cancelled: 0 };
      mine.forEach((e) => counts[kindOf(e)]++);
      const rows = (kind) => mine.filter((e) => kind === "all" || kindOf(e) === kind).map((e) => `<tr><td><b>${e.title}</b><div class="meta">${cat(e.category).name} · ${e.city}</div></td><td>${fmtDate(e.date)}<div class="meta">${e.start}</div></td><td><span class="status ${e.status === "published" ? "ok" : e.status === "pending" ? "warn" : "bad"}">${e.status === "published" ? "Published" : e.status === "pending" ? "Pending" : e.status === "draft" ? "Draft" : "Ended"}</span></td><td>${e.tickets.reduce((s,t)=>s+t.sold,0)}/${e.tickets.reduce((s,t)=>s+t.qty,0)}</td><td>${money(e.tickets.reduce((s,t)=>s+t.sold*t.price,0))}</td><td><a href="#event/${e.id}">View</a> · <a href="#organizer/create">Edit</a></td></tr>`).join("") || `<tr><td colspan="6">No events in this tab.</td></tr>`;
      main.innerHTML = `<div class="section-head"><div><h1>Events</h1><p class="meta">Create, publish and manage every event you organize.</p></div><a class="btn btn-coral" href="#organizer/create">+ Create event</a></div>
        <div class="tabs"><button class="on" data-org-ev="all">All ${counts.all}</button><button data-org-ev="live">Live ${counts.live}</button><button data-org-ev="draft">Drafts ${counts.draft}</button><button data-org-ev="review">In review ${counts.review}</button><button data-org-ev="past">Past ${counts.past}</button><button data-org-ev="cancelled">Cancelled ${counts.cancelled}</button></div>
        <table class="table"><thead><tr><th>EVENT</th><th>DATE</th><th>STATUS</th><th>SOLD</th><th>REVENUE</th><th>ACTIONS</th></tr></thead><tbody id="org-event-rows">
          ${rows("all")}
        </tbody></table>`;
      $$("[data-org-ev]").forEach((btn) => btn.onclick = () => {
        $$("[data-org-ev]").forEach((x) => x.classList.remove("on"));
        btn.classList.add("on");
        $("#org-event-rows").innerHTML = rows(btn.dataset.orgEv);
      });
    } else if (tab === "create") {
      main.innerHTML = `<h1>Create event</h1>
        <div class="create-layout">
          <div>
            <div class="panel"><h3>Basics</h3>
              <div class="field"><label>Title</label><input id="ev-title" placeholder="Event title" /></div>
              <div class="field"><label>Category</label><select id="ev-cat">${D.categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></div>
              <div class="field"><label>Summary</label><input id="ev-sum" /></div>
              <div class="field"><label>Description</label><textarea id="ev-desc" rows="4"></textarea></div>
            </div>
            <div class="panel"><h3>Date & location</h3>
              <div class="form-grid">
                <div class="field"><label>Starts</label><input type="date" id="ev-date" value="2026-11-11" /></div>
                <div class="field"><label>Ends</label><input type="date" value="2026-11-11" /></div>
                <div class="field"><label>Venue</label><input id="ev-venue" /></div>
                <div class="field"><label>City</label><input id="ev-city" value="Prishtina" /></div>
              </div>
              <div class="field"><label>Street address</label><input /></div>
              <div class="form-grid"><div class="field"><label>Latitude</label><input value="42.6629" /></div><div class="field"><label>Longitude</label><input value="21.1655" /></div></div>
            </div>
            <div class="panel"><h3>Ticket types</h3>
              <div class="form-grid"><div class="field"><label>Name</label><input id="ev-tname" value="General Admission" /></div><div class="field"><label>Price (€)</label><input id="ev-price" value="15" /></div><div class="field"><label>Quantity</label><input id="ev-qty" value="200" /></div></div>
            </div>
          </div>
          <div>
            <div class="panel"><h3>Cover image</h3><p class="meta">JPG, PNG or WebP · max 5 MB · 1600×900 recommended</p></div>
            <div class="panel"><h3>Publishing</h3><p>✓ Details<br>✓ Submitted for review<br>✓ Live on Ticketist</p>
              <button class="btn btn-coral" id="publish-ev" style="width:100%">Save & publish</button>
              <button class="btn btn-outline" id="draft-ev" style="width:100%;margin-top:8px">Save draft</button>
            </div>
          </div>
        </div>`;
      const saveEv = (status) => {
        const title = $("#ev-title").value || "Untitled event";
        const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString().slice(-4);
        state.events.push({
          id, title, category: $("#ev-cat").value, organizerId: "kth", image: "assets/img/summit.jpg",
          date: $("#ev-date").value, start: "19:00", end: "22:00", venue: $("#ev-venue").value || "Venue TBA",
          address: "Prishtina", city: $("#ev-city").value, country: "Kosovo", lat: 42.6629, lng: 21.1655,
          priceFrom: Number($("#ev-price").value || 0), going: 0, status, summary: $("#ev-sum").value, description: $("#ev-desc").value,
          tickets: [{ id: "ga", name: $("#ev-tname").value, price: Number($("#ev-price").value || 0), qty: Number($("#ev-qty").value || 100), sold: 0, desc: "General admission" }],
          included: [], reviews: []
        });
        save(); toast(status === "draft" ? "Draft saved" : "Event submitted"); location.hash = "#organizer/events";
      };
      $("#publish-ev").onclick = () => saveEv("pending");
      $("#draft-ev").onclick = () => saveEv("draft");
    } else if (tab === "tickets") {
      const ev = eventById(state.ticketEventId || "tech-summit") || mine[0];
      const sold = ev.tickets.reduce((s, t) => s + t.sold, 0);
      const qty = ev.tickets.reduce((s, t) => s + t.qty, 0);
      const gross = ev.tickets.reduce((s, t) => s + t.sold * t.price, 0);
      main.innerHTML = `<div class="section-head"><div><h1>Ticket types</h1><select id="ticket-event">${mine.map((e) => `<option value="${e.id}" ${e.id === ev.id ? "selected" : ""}>${e.title} · ${fmtShort(e.date)}</option>`).join("")}</select></div><a class="btn btn-outline" href="#organizer/create">Edit event</a></div>
        <div class="stat-grid" style="grid-template-columns:repeat(3,1fr)">
          <div class="stat-card"><small>Sold</small><b>${sold}</b><small>of ${qty} capacity</small></div>
          <div class="stat-card"><small>Available</small><b>${qty - sold}</b><small>${Math.round(((qty - sold) / qty) * 100)}% remaining</small></div>
          <div class="stat-card"><small>Gross ticket value</small><b>${money(gross)}</b><small>At current prices</small></div>
        </div>
        ${ev.tickets.map((t) => {
          const left = Math.max(0, t.qty - t.sold);
          const pct = t.qty ? Math.round((t.sold / t.qty) * 100) : 0;
          return `<div class="tier-editor"><div class="section-head"><b>${t.name} · €${t.price}</b><span class="status ${t.soldOut || left === 0 ? "bad" : "ok"}">${t.soldOut || left === 0 ? "Sold out" : "On sale"}</span></div>
            <div class="meta">${t.sold} sold · ${left} left · ${pct}%</div>
            <div class="progress"><i style="width:${pct}%"></i></div>
            <div class="form-grid" style="grid-template-columns:1.2fr .7fr .7fr"><div class="field"><label>Name</label><input data-tier="${t.id}" data-field="name" value="${t.name}" /></div><div class="field"><label>Price (€)</label><input data-tier="${t.id}" data-field="price" value="${t.price}" /></div><div class="field"><label>Quantity</label><input data-tier="${t.id}" data-field="qty" value="${t.qty}" /></div></div>
            <div class="field"><label>Description</label><input data-tier="${t.id}" data-field="desc" value="${t.desc || ""}" /></div>
            <button class="btn btn-dark" data-save-tier="${t.id}">Save</button>
            <button class="btn btn-outline" data-pause-tier="${t.id}">${t.paused ? "Resume sales" : "Pause sales"}</button></div>`;
        }).join("")}`;
      $("#ticket-event").onchange = (e) => { state.ticketEventId = e.target.value; organizer("tickets"); };
      $$("[data-save-tier]").forEach((b) => b.onclick = () => {
        const t = ev.tickets.find((x) => x.id === b.dataset.saveTier);
        t.name = $(`[data-tier="${t.id}"][data-field="name"]`).value;
        t.price = Number($(`[data-tier="${t.id}"][data-field="price"]`).value || 0);
        t.qty = Number($(`[data-tier="${t.id}"][data-field="qty"]`).value || t.qty);
        t.desc = $(`[data-tier="${t.id}"][data-field="desc"]`).value;
        save(); toast("Ticket type saved"); organizer("tickets");
      });
      $$("[data-pause-tier]").forEach((b) => b.onclick = () => {
        const t = ev.tickets.find((x) => x.id === b.dataset.pauseTier);
        t.paused = !t.paused;
        save(); organizer("tickets");
      });
    } else if (tab === "attendees") {
      main.innerHTML = `<div class="section-head"><div><h1>Attendees</h1><p class="meta">Everyone holding a ticket for your events.</p></div><button class="btn btn-outline" id="csv">Export CSV</button></div>
        <table class="table"><thead><tr><th>ATTENDEE</th><th>TICKET</th><th>CODE</th><th>EVENT</th><th>STATUS</th></tr></thead><tbody>
          ${state.guestlist.map((g) => `<tr><td><b>${g.name}</b><div class="meta">${g.email}</div></td><td>${g.type}</td><td>${g.code}</td><td>${g.event}</td><td><span class="status ${g.status === "checked" ? "ok" : "warn"}">${g.status === "checked" ? "Checked in" : "Valid"}</span></td></tr>`).join("")}
        </tbody></table>`;
      $("#csv").onclick = () => {
        const csv = ["name,email,ticket,code,event,status"].concat(state.guestlist.map((g) => [g.name, g.email, g.type, g.code, g.event, g.status].join(","))).join("\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
        a.download = "ticketist-guestlist.csv";
        a.click();
      };
    } else if (tab === "checkin") {
      checkinView(main);
    } else if (tab === "analytics") {
      main.innerHTML = `<div class="section-head"><div><h1>Analytics</h1><p class="meta">Ticket sales, revenue and attendance across your events.</p></div><div class="tabs"><button>7 days</button><button class="on">30 days</button><button>90 days</button></div></div>
        <div class="stat-grid" style="grid-template-columns:repeat(4,1fr)">
          <div class="stat-card dark"><small>Revenue (30d)</small><b>€9,980.00</b><small>+18% vs previous 30 days</small></div>
          <div class="stat-card"><small>Tickets sold (30d)</small><b>660</b><small>399 bookings</small></div>
          <div class="stat-card"><small>Avg. order value</small><b>€33.38</b></div>
          <div class="stat-card"><small>Check-in rate</small><b>88%</b><small>Past events</small></div>
        </div>
        <div class="form-grid" style="margin-top:16px">
          <div class="panel"><div class="section-head"><b>Revenue</b><span class="meta">Organizer share, excl. fees</span></div>${lineChart([220,480,610,300,280,520,700,340,300,460,280,250,740,200,360,180,500,240])}</div>
          <div class="panel"><b>Tickets sold per day</b><div class="chart">${[18,28,22,34,16,20,42,26,14,24,30,18,36,22,28,12,40,16,22,34,18,26,14,38,20,12,30,44].map((h, i, arr) => `<i style="height:${h * 2}%;${i === arr.length - 1 ? "background:#111" : ""}"></i>`).join("")}</div></div>
        </div>
        <div class="form-grid">
          <div class="panel"><b>Revenue by ticket type</b><div class="bars">
            ${[["General Admission", 7035, 469],["Standard", 2475, 99],["VIP", 2415, 69],["General", 2400, 240],["Business", 1440, 24],["Early Bird", 1000, 100]].map(([n, v, q]) => `<div><span>${n}</span><i style="width:${v / 80}%"></i><span>${q} · ${money(v)}</span></div>`).join("")}
          </div></div>
          <div class="panel"><div class="section-head"><b>When people buy</b><span class="meta">Tickets by weekday</span></div><div class="chart">${[["Mon",62],["Tue",70],["Wed",74],["Thu",66],["Fri",64],["Sat",52],["Sun",48]].map(([d, h]) => `<i title="${d}" style="height:${h}%;${d === "Sun" ? "background:#111" : ""}"></i>`).join("")}</div><div class="meta" style="display:flex;justify-content:space-between"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div>
        </div>`;
    } else if (tab === "reviews") {
      main.innerHTML = `<h1>Reviews</h1><p class="meta">What attendees say about your events. Replies are public.</p>
        <div class="stat-grid" style="grid-template-columns:repeat(3,1fr)"><div class="stat-card dark"><small>Average rating</small><b>4.4</b></div><div class="stat-card"><small>Reviews</small><b>14</b></div><div class="stat-card"><small>Awaiting reply</small><b>12</b></div></div>
        ${state.orgReviews.map((r, i) => `<div class="panel"><div style="display:flex;justify-content:space-between"><div><span class="avatar">${r.initials}</span> <b>${r.name}</b><div class="meta">${r.date} · ${r.event}</div></div><div class="stars">${"★".repeat(r.stars)}</div></div><b>${r.title}</b><p>${r.body}</p>${r.reply ? `<div class="alert-ok">${r.reply}</div>` : `<textarea data-reply="${i}" placeholder="Write a public reply…"></textarea><button class="btn btn-dark" data-send="${i}">Reply</button>`}</div>`).join("")}`;
      $$("[data-send]").forEach((b) => b.onclick = () => {
        const i = Number(b.dataset.send);
        const text = $(`[data-reply="${i}"]`).value.trim();
        if (!text) return;
        state.orgReviews[i].reply = text;
        save(); organizer("reviews");
      });
    } else if (tab === "notifications") {
      main.innerHTML = `<h1>Notifications</h1><div class="org-card"><b>New booking</b><p>Arta Krasniqi booked tickets for Kosovo Tech Summit 2026.</p></div><div class="org-card"><b>Event pending review</b><p>Blockchain Basics Meetup is waiting for admin approval.</p></div>`;
    } else {
      main.innerHTML = `<h1>Organization</h1><div class="panel"><div class="field"><label>Name</label><input value="${o.name}" /></div><div class="field"><label>Bio</label><textarea rows="4">${o.bio}</textarea></div><div class="field"><label>City</label><input value="${o.city}" /></div><button class="btn btn-coral" onclick="alert('Saved')">Save organization</button></div>`;
    }
  }

  function checkinView(main) {
    const scanEvents = state.events.filter((e) => e.organizerId === "kth" && e.status !== "draft");
    const selectedId = state.scanEventId || "tech-summit";
    const selected = eventById(selectedId) || eventById("tech-summit");
    main.innerHTML = `<h1>QR check-in</h1><p class="meta">Scan tickets at the door. Every scan is verified on the server.</p>
      <div class="results-bar"><select id="scan-event">${scanEvents.map((e) => `<option value="${e.id}" ${e.id === selected.id ? "selected" : ""}>${e.title} · ${fmtShort(e.date)}</option>`).join("")}</select><a href="#organizer/attendees">Guest list</a></div>
      <div class="alert warn">This event starts tomorrow. You can still test check-in now — scanned tickets will be marked as used.</div>
      <div class="section-head"><p><b>${state.checkedIn} of 638 guests checked in</b></p><span class="meta">${Math.round((state.checkedIn / 638) * 100)}%</span></div>
      <div class="progress"><i style="width:${(state.checkedIn / 638) * 100}%"></i></div>
      <div class="scanner" style="margin-top:16px">
        <div>
          <div class="viewfinder" id="finder">
            <div><div class="frame"></div><p>Scan ticket QR codes with your camera</p><p class="meta">Allow camera access when your browser asks.</p><button class="btn btn-lime" id="start-scan">Start scanner</button></div>
          </div>
          <div class="panel"><label>Enter ticket code manually</label><div style="display:flex;gap:8px"><input id="manual-code" placeholder="ABCD-EFGH-JKLM-NPQR" /><button class="btn btn-dark" id="verify-code">Verify</button></div></div>
          <div id="scan-alert"></div>
        </div>
        <div>
          <div class="panel" style="text-align:center"><div style="font-size:28px">▣</div><b>Ready to scan</b><p class="meta">Point the camera at a ticket QR code. Results appear here instantly.</p></div>
          <div class="panel"><div class="section-head"><b>This session</b><span class="meta">${state.scanLog.length} scans</span></div><div class="scan-log" id="scan-log">${state.scanLog.map((s) => `<div class="alert ${s.kind}">${s.text}</div>`).join("") || "<p class='meta'>No scans yet.</p>"}</div></div>
        </div>
      </div>`;
    $("#scan-event").onchange = (e) => { state.scanEventId = e.target.value; checkinView(main); };
    const norm = (code) => String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const verify = (code) => {
      const pretty = String(code || "").trim().toUpperCase();
      const key = norm(pretty);
      const ticket = state.tickets.find((t) => norm(t.code) === key);
      const guest = state.guestlist.find((g) => norm(g.code) === key);
      const hit = ticket || guest;
      let kind = "bad", text = "Invalid code — ticket not found.";
      if (hit) {
        const eventTitle = ticket ? eventById(ticket.eventId)?.title : guest.event;
        if (eventTitle && selected && eventTitle !== selected.title) {
          kind = "bad"; text = "This ticket is for a different event.";
        } else if (hit.checkedIn || hit.status === "checked") {
          kind = "warn"; text = "Duplicate scan — this ticket was already checked in.";
        } else {
          kind = "ok"; text = "Valid check-in · " + (hit.type || "Ticket") + " · " + (hit.code || pretty);
          if (ticket) ticket.checkedIn = true;
          if (guest) guest.status = "checked";
          state.checkedIn += 1;
        }
      }
      state.scanLog.unshift({ kind, text });
      save();
      checkinView(main);
      $("#scan-alert").innerHTML = `<div class="alert ${kind}">${text}</div>`;
    };
    $("#verify-code").onclick = () => verify($("#manual-code").value);
    $("#start-scan").onclick = () => {
      $("#finder").innerHTML = `<div class="frame"></div><p>Camera ready · point at a ticket</p>`;
      setTimeout(() => verify("NKRZ-E7AS-XAGU-X54Q"), 900);
    };
  }

  function admin(tab) {
    if (state.role !== "admin") { location.hash = "#login"; return; }
    $("#app").innerHTML = `
      <div class="wrap dash">
        <aside class="side">
          <div class="who"><small>ADMIN CONSOLE</small><h3>Lena Hoxha</h3></div>
          <nav>
            ${[["overview","Overview"],["users","Users"],["organizers","Organizers"],["events","Events"],["categories","Categories"],["tickets","Tickets"],["bookings","Bookings"],["reviews","Reviews"],["reports","Reports"],["activity","Activity log"],["notifications","Notifications"],["settings","Settings"]].map(([id, label]) => `<a href="#admin/${id}" class="${tab === id ? "on" : ""}">${label}${id === "notifications" ? " · 3" : ""}</a>`).join("")}
          </nav>
        </aside>
        <section id="dash-main"></section>
      </div>`;
    const main = $("#dash-main");
    if (tab === "overview") {
      main.innerHTML = `<div class="section-head"><div><h1>Platform overview</h1><p class="meta">Everything happening on Ticketist right now.</p></div><a class="btn btn-coral" href="#admin/events">Moderation queue · 3</a></div>
        <div class="stat-grid" style="grid-template-columns:repeat(4,1fr)">
          <div class="stat-card dark"><small>Total revenue (GMV)</small><b>€92,698.20</b><small>€4,414.20 platform fees</small></div>
          <div class="stat-card"><small>Total users</small><b>169</b></div>
          <div class="stat-card"><small>Organizers</small><b>6</b><small>1 awaiting approval</small></div>
          <div class="stat-card"><small>Total events</small><b>29</b><small>20 upcoming</small></div>
          <div class="stat-card"><small>Tickets sold</small><b>5,325</b></div>
          <div class="stat-card"><small>Total bookings</small><b>2,550</b></div>
          <div class="stat-card"><small>Open reports</small><b>2</b></div>
          <div class="stat-card"><small>Upcoming events</small><b>20</b></div>
        </div>
        <div class="form-grid" style="margin-top:16px">
          <div class="panel"><b>Gross sales · 30 days</b><div class="chart">${[50,62,48,70,40,55,80,44,60,52,47,66,38,72,50].map((h) => `<i style="height:${h}%"></i>`).join("")}</div></div>
          <div class="panel"><b>Tickets by category</b><div class="bars">
            ${[["Music",1218],["Tech & Business",1155],["Sports",1123],["Festivals",529],["Nightlife",453],["Comedy",333]].map(([n,v]) => `<div><span>${n}</span><i style="width:${v/13}%"></i><span>${v.toLocaleString()}</span></div>`).join("")}
          </div></div>
        </div>
        <div class="form-grid">
          <div class="panel"><div class="section-head"><b>Events awaiting approval</b><a href="#admin/events">Review all</a></div>
            <div class="summary-row"><span><b>Blockchain Basics Meetup</b><br><small>Kosovo Tech Hub · Tech & Business</small></span><span><button class="btn btn-outline" data-approve="blockchain">Approve</button></span></div>
            <div class="summary-row"><span><b>Rugova Heritage Photo Walk</b><br><small>Dukagjini Culture Lab · Arts & Culture</small></span><span><button class="btn btn-outline" data-approve="rugova-walk">Approve</button></span></div>
          </div>
          <div class="panel"><div class="section-head"><b>Organizer applications</b><a href="#admin/organizers">Review all</a></div>
            <p><b>Dukagjini Culture Lab</b><br><span class="meta">Liridona Dukagjini · Peja · applied Oct 26, 2026</span></p>
            <button class="btn btn-coral" id="approve-org">Approve</button>
          </div>
        </div>
        <div class="panel"><b>Recent activity</b>${D.activity.slice(0, 6).map((a) => `<div class="summary-row"><span><span class="avatar">${a.initials}</span> <b>${a.who}</b> ${a.text}</span><span class="meta">${a.time}</span></div>`).join("")}</div>`;
      $$("[data-approve]").forEach((b) => b.onclick = () => { eventById(b.dataset.approve).status = "published"; save(); toast("Event approved"); admin("overview"); });
      $("#approve-org").onclick = () => { org("dcl").status = "approved"; toast("Organizer approved"); };
    } else if (tab === "users") {
      const rows = D.users.filter((u) => u.joined);
      main.innerHTML = `<h1>Users</h1><p class="meta">169 accounts · 161 attendees · 7 organizers · 1 admins · 1 suspended</p>
        <div class="results-bar"><input class="explore-search" style="margin:0;max-width:280px" placeholder="Search name, email or city" /><button class="btn btn-dark">Search</button></div>
        <table class="table"><thead><tr><th>USER</th><th>ROLE</th><th>CITY</th><th>BOOKINGS</th><th>JOINED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>
          ${rows.map((u) => `<tr><td><span class="avatar">${u.initials}</span> <b>${u.name}</b><div class="meta">${u.email}</div></td><td><span class="status ${u.role === "organizer" ? "warn" : "ok"}">${u.role.toUpperCase()}</span></td><td>${u.city}</td><td>${u.bookings || 0}<div class="meta">${u.spent != null ? money(u.spent) : ""}</div></td><td>${u.joined}<div class="meta">Last login ${u.lastLogin}</div></td><td><span class="status ${u.status === "suspended" ? "bad" : "ok"}">${u.status === "suspended" ? "Suspended" : "Active"}</span></td><td><button class="btn btn-outline" data-suspend="${u.id}">${u.status === "suspended" ? "Unsuspend" : "Suspend"}</button></td></tr>`).join("")}
        </tbody></table>`;
      $$("[data-suspend]").forEach((b) => b.onclick = () => {
        const u = userById(b.dataset.suspend);
        u.status = u.status === "suspended" ? "active" : "suspended";
        toast(u.status === "suspended" ? "User suspended" : "User restored");
        admin("users");
      });
    } else if (tab === "organizers") {
      main.innerHTML = `<h1>Organizers</h1><p class="meta">Approve applications and keep an eye on every organizer's performance.</p>
        <div class="panel"><b>Pending applications · 1</b><div class="summary-row"><span><b>Dukagjini Culture Lab</b><br><small>Liridona Dukagjini · Peja</small></span><button class="btn btn-coral" id="approve-org2">Approve</button></div></div>
        <table class="table"><thead><tr><th>ORGANIZATION</th><th>OWNER</th><th>EVENTS</th><th>SOLD</th><th>REVENUE</th><th>STATUS</th></tr></thead><tbody>
          ${D.organizers.filter((o) => o.status === "approved").map((o) => `<tr><td><b>${o.name}</b><div class="meta">${o.city} · since ${o.since}</div></td><td>${o.owner}<div class="meta">${o.email}</div></td><td>${o.events}</td><td>${o.sold}</td><td>${money(o.revenue)}</td><td><span class="status ok">Approved</span></td></tr>`).join("")}
        </tbody></table>`;
      $("#approve-org2").onclick = () => { org("dcl").status = "approved"; toast("Approved"); admin("organizers"); };
    } else if (tab === "events") {
      const all = state.events;
      const adminStatus = (e) => e.status === "ended" ? "published" : e.status;
      const row = (e) => {
        const sold = e.tickets.reduce((s, t) => s + t.sold, 0);
        const gross = e.tickets.reduce((s, t) => s + t.sold * t.price, 0);
        const actions = e.status === "pending"
          ? `<button class="btn btn-coral" data-approve="${e.id}">Approve</button> <button class="btn btn-outline" data-reject="${e.id}">Reject</button>`
          : e.status === "published" ? `<button class="btn btn-outline" data-cancel="${e.id}">Cancel</button>` : `<a href="#event/${e.id}">View</a>`;
        return `<tr><td><b>${e.title}</b> ${e.featured ? "★ Featured" : ""}<div class="meta">${cat(e.category).name} · ${e.city}</div></td><td>${org(e.organizerId)?.name || ""}</td><td>${fmtDate(e.date)}<div class="meta">${e.start}</div></td><td>${sold}</td><td>${money(gross)}</td><td><span class="status ${e.status==="published"||e.status==="ended"?"ok":e.status==="pending"?"warn":"bad"}">${e.status === "ended" ? "Published" : e.status}</span></td><td>${actions}</td></tr>`;
      };
      const tabs = [["all","All"],["pending","Pending"],["published","Published"],["draft","Drafts"],["rejected","Rejected"],["cancelled","Cancelled"]];
      main.innerHTML = `<h1>Events</h1><p class="meta">Approve, feature, reject or cancel events across the platform.</p>
        <div class="tabs">${tabs.map(([id, label], i) => `<button class="${i === 0 ? "on" : ""}" data-admin-ev="${id}">${label} ${id === "all" ? all.length : all.filter((e) => adminStatus(e) === id || (id === "published" && e.status === "ended")).length}</button>`).join("")}</div>
        <table class="table"><thead><tr><th>EVENT</th><th>ORGANIZER</th><th>DATE</th><th>SOLD</th><th>GROSS</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody id="admin-event-rows">
          ${all.map(row).join("")}
        </tbody></table>`;
      const bindAdminEvents = () => {
        $$("[data-approve]").forEach((b) => b.onclick = () => { eventById(b.dataset.approve).status = "published"; save(); toast("Event approved"); admin("events"); });
        $$("[data-reject]").forEach((b) => b.onclick = () => { eventById(b.dataset.reject).status = "rejected"; save(); toast("Event rejected"); admin("events"); });
        $$("[data-cancel]").forEach((b) => b.onclick = () => { eventById(b.dataset.cancel).status = "cancelled"; save(); toast("Event cancelled"); admin("events"); });
      };
      $$("[data-admin-ev]").forEach((btn) => btn.onclick = () => {
        $$("[data-admin-ev]").forEach((x) => x.classList.remove("on"));
        btn.classList.add("on");
        const kind = btn.dataset.adminEv;
        const list = kind === "all" ? all : all.filter((e) => kind === "published" ? (e.status === "published" || e.status === "ended") : e.status === kind);
        $("#admin-event-rows").innerHTML = list.map(row).join("") || `<tr><td colspan="7">No events in this tab.</td></tr>`;
        bindAdminEvents();
      });
      bindAdminEvents();
    } else if (tab === "categories") {
      main.innerHTML = `<div class="section-head"><div><h1>Categories</h1><p class="meta">Organize how people discover events.</p></div><button class="btn btn-coral">+ New category</button></div>
        <table class="table"><thead><tr><th>CATEGORY</th><th>SLUG</th><th>EVENTS</th><th>ORDER</th><th>STATUS</th><th></th></tr></thead><tbody>
          ${D.categories.map((c) => `<tr><td><b>${c.icon} ${c.name}</b><div class="meta">${c.blurb}</div></td><td>${c.slug}</td><td>${c.live} (${c.upcoming} live)</td><td>${c.order}</td><td><span class="status ok">Active</span></td><td><button class="btn btn-outline">Edit</button></td></tr>`).join("")}
        </tbody></table>`;
    } else if (tab === "tickets") {
      main.innerHTML = `<h1>Tickets</h1><table class="table"><thead><tr><th>ID</th><th>EVENT</th><th>TYPE</th><th>CODE</th></tr></thead><tbody>${state.tickets.map((t) => `<tr><td>#${t.id}</td><td>${eventById(t.eventId)?.title}</td><td>${t.type}</td><td>${t.code}</td></tr>`).join("")}</tbody></table>`;
    } else if (tab === "bookings") {
      main.innerHTML = `<h1>Bookings</h1><table class="table"><thead><tr><th>BOOKING</th><th>EVENT</th><th>TOTAL</th><th>STATUS</th><th></th></tr></thead><tbody>${state.bookings.map((b) => `<tr><td>${b.id}</td><td>${eventById(b.eventId)?.title}</td><td>${money(b.total)}</td><td>${b.status}</td><td><button class="btn btn-outline" data-refund="${b.id}">Refund</button></td></tr>`).join("")}</tbody></table>`;
      $$("[data-refund]").forEach((btn) => btn.onclick = () => { const b = state.bookings.find((x) => x.id === btn.dataset.refund); b.status = "refunded"; save(); toast("Refund issued"); admin("bookings"); });
    } else if (tab === "reviews") {
      main.innerHTML = `<h1>Reviews</h1>${eventById("autumn-sounds").reviews.map((r, i) => r.hidden ? "" : `<div class="panel"><b>${r.name}</b> · ${r.stars}★<p>${r.body}</p><button class="btn btn-outline" data-hide="${i}">Hide review</button></div>`).join("") || "<p>No visible reviews.</p>"}`;
      $$("[data-hide]").forEach((b) => b.onclick = () => { eventById("autumn-sounds").reviews[Number(b.dataset.hide)].hidden = true; save(); toast("Review hidden"); admin("reviews"); });
    } else if (tab === "reports") {
      main.innerHTML = `<h1>Reports</h1><div class="panel"><b>Open reports · 2</b><p>Spam listing reported on a nightlife event.</p><p>Incorrect venue pin on a workshop.</p><button class="btn btn-coral" id="resolve-reports">Mark resolved</button> <button class="btn btn-outline" id="dismiss-reports">Dismiss</button></div>`;
      $("#resolve-reports").onclick = () => { toast("Reports resolved"); $("#resolve-reports").closest(".panel").innerHTML = "<b>Open reports · 0</b><p>No open reports.</p>"; };
      $("#dismiss-reports").onclick = () => { toast("Reports dismissed"); $("#dismiss-reports").closest(".panel").innerHTML = "<b>Open reports · 0</b><p>No open reports.</p>"; };
    } else if (tab === "activity") {
      main.innerHTML = `<h1>Activity log</h1><table class="table"><thead><tr><th>USER</th><th>ACTION</th><th>WHEN</th></tr></thead><tbody>${D.activity.map((a) => `<tr><td>${a.who}</td><td>${a.action} · ${a.text}</td><td>${a.time}</td></tr>`).join("")}</tbody></table>`;
    } else if (tab === "notifications") {
      main.innerHTML = `<h1>Notifications</h1><div class="org-card">3 items need attention: 2 pending events and 1 organizer application.</div>`;
    } else {
      main.innerHTML = `<h1>Settings</h1><div class="panel"><div class="field"><label>Platform name</label><input value="Ticketist" /></div><div class="field"><label>Support email</label><input value="hello@ticketist.com" /></div><div class="field"><label>Service fee</label><input value="5%" /></div><button class="btn btn-coral">Save settings</button></div>`;
    }
  }

  function botInit() {
    const msgs = $("#bot-msgs");
    const add = (html, me) => { msgs.insertAdjacentHTML("beforeend", `<div class="bubble ${me ? "me" : ""}">${html}</div>`); msgs.scrollTop = msgs.scrollHeight; };
    add("Hi! I'm TicketistBot. I can find events, explain tickets and walk you through Ticketist. What are you looking for?");
    const prompts = ["What events are happening in Prishtina?", "Find me a tech event", "How do refunds work?"];
    $("#bot-quick").innerHTML = prompts.map((p) => `<button type="button">${p}</button>`).join("");
    const answer = (q) => {
      add(q, true);
      const text = q.toLowerCase();
      if (text.includes("refund") || text.includes("cancel")) add("Bookings can be cancelled up to 48 hours before the event for a full refund, as long as no ticket has been checked in.");
      else if (text.includes("tech") || text.includes("summit")) {
        const e = eventById("tech-summit");
        add(`Try this one:<div class="mini-event"><img src="${e.image}" alt=""><div><b>${e.title}</b><div class="meta">${fmtShort(e.date)} · from €15</div><a href="#event/${e.id}">View event</a></div></div>`);
      } else {
        const hits = publishedEvents().filter((e) => e.city === "Prishtina").slice(0, 2);
        add("Here are a few events in Prishtina:" + hits.map((e) => `<div class="mini-event"><img src="${e.image}" alt=""><div><b>${e.title}</b><div class="meta">${fmtShort(e.date)} · ${e.venue}</div><a href="#event/${e.id}">View</a></div></div>`).join(""));
      }
    };
    $$("#bot-quick button").forEach((b) => b.onclick = () => answer(b.textContent));
    $("#bot-form").onsubmit = (e) => { e.preventDefault(); const v = $("#bot-input").value.trim(); if (v) answer(v); $("#bot-input").value = ""; };
    $("#bot-launch").onclick = () => $("#bot").classList.toggle("open");
    $("#bot-close").onclick = () => $("#bot").classList.remove("open");
  }

  function parseHash() {
    const h = (location.hash || "#home").slice(1);
    const [a, b] = h.split("/");
    return { a: a || "home", b };
  }

  let revealObserver;

  function markReveal(el, extra, delay) {
    if (!el || el.classList.contains("reveal") || el.closest(".leaflet-container") || el.closest(".map-box")) return;
    el.classList.add("reveal");
    if (extra) el.classList.add(extra);
    if (delay) el.style.setProperty("--reveal-delay", delay + "ms");
  }

  function animatePage() {
    if (revealObserver) revealObserver.disconnect();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.toggle("motion-ready", !reduce);
    if (reduce) return;

    $$("#app section, #app .hero, #app .auth-page, #app .dash, #app .confirm").forEach((el, i) => {
      markReveal(el, "", Math.min(i, 4) * 40);
    });
    $$("#app .kicker, #app h1, #app h2, #app h3, #app .lead, #app .section-head p, #app .hero .lead, #site-footer h4, #site-footer p").forEach((el, i) => {
      markReveal(el, "", (i % 6) * 50);
    });
    $$("#app p, #app .meta, #app .stats > div, #app .org-stats > div").forEach((el, i) => {
      markReveal(el, "", (i % 5) * 40);
    });
    $$("#app img, #app .hero-photo, #app .hero-photo-2, #app .admit-card, #app .check-pill, #app .auth-visual img, #app .event-hero img").forEach((el, i) => {
      markReveal(el, el.classList.contains("hero-photo-2") || el.closest(".hero-visual") ? "reveal-right" : "reveal-scale", (i % 6) * 60);
    });
    $$(".featured-grid, .event-grid, .cat-grid, .review-grid, .how-grid, .info-row, .stat-grid, .footer-grid").forEach((grid) => {
      [...grid.children].forEach((child, i) => markReveal(child, "reveal-up", i * 70));
    });
    $$("#app .panel, #app .org-card, #app .ticket-row, #app .booking-row, #app .info-card, #app .review-item, #app .ticket-panel, #app .search-card, #app .newsletter, #app .how, #app .org-promo, #site-footer .trust button").forEach((el, i) => {
      markReveal(el, "reveal-scale", (i % 6) * 55);
    });
    markReveal($("#site-header .header-inner"), "reveal-left", 0);
    markReveal($(".newsletter form"), "reveal-right", 80);

    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    $$(".reveal").forEach((el) => revealObserver.observe(el));
    requestAnimationFrame(() => {
      $$(".reveal").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) el.classList.add("is-visible");
      });
    });
  }

  function render() {
    header();
    footer();
    const { a, b } = parseHash();
    if (map && a !== "event") { clearTimeout(mapTimer); map.remove(); map = null; }
    const section = { categories: "categories", how: "how", organizers: "organizers" }[a];
    if (a === "home" || section) home();
    else if (a === "explore") explore();
    else if (a === "event") eventPage(b);
    else if (a === "checkout") checkout(b);
    else if (a === "confirmation") confirmation(b);
    else if (a === "login") login("login");
    else if (a === "signup") login("signup");
    else if (a === "attendee") attendee(b || "overview");
    else if (a === "organizer") organizer(b || "overview");
    else if (a === "admin") admin(b || "overview");
    else home();
    animatePage();
    if (section) {
      requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } else {
      window.scrollTo(0, 0);
    }
  }

  $("#qr-close").onclick = () => $("#qr-modal").classList.remove("open");
  $("#qr-modal").onclick = (e) => { if (e.target.id === "qr-modal") $("#qr-modal").classList.remove("open"); };
  window.addEventListener("hashchange", render);
  botInit();
  render();
})();
