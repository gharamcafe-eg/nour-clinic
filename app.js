/* ============================================================
   app.js — shared behaviour for the demo sites
   ============================================================ */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var AR = "٠١٢٣٤٥٦٧٨٩";
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function norm(s) {
    return String(s || "").toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/[ىي]/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/[٠-٩]/g, function (d) { return String("٠١٢٣٤٥٦٧٨٩".indexOf(d)); })
      .replace(/\s+/g, " ").trim();
  }
  window.AR = ar;

  /* ---------- header ---------- */
  var head = $("#head"), floatCta = document.querySelector(".float-cta");
  function onScroll() {
    if (head) head.classList.toggle("solid", window.scrollY > 8);
    if (floatCta) floatCta.classList.toggle("show", window.scrollY > 420);
  }
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile nav ---------- */
  var navSheet = $("#navSheet");
  function closeNav() { if (navSheet) navSheet.classList.remove("on"); document.body.style.overflow = ""; }
  var mt = $("#menuToggle");
  if (mt && navSheet) mt.addEventListener("click", function () {
    navSheet.classList.add("on"); document.body.style.overflow = "hidden";
  });
  var nc = $("#navClose"); if (nc) nc.addEventListener("click", closeNav);
  $$("#navSheet a").forEach(function (a) { a.addEventListener("click", closeNav); });

  /* ---------- reveal on scroll ---------- */
  var rv = $$(".rv"), ticking = false;
  function reveal() {
    ticking = false;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    for (var i = rv.length - 1; i >= 0; i--) {
      var el = rv[i];
      if (el.getBoundingClientRect().top < vh * 0.94) { el.classList.add("in"); rv.splice(i, 1); }
    }
  }
  function onRevealScroll() { if (!ticking) { ticking = true; requestAnimationFrame(reveal); } }
  reveal();
  window.addEventListener("scroll", onRevealScroll, { passive: true });
  window.addEventListener("resize", onRevealScroll);
  setTimeout(reveal, 400);

  /* ---------- toast ---------- */
  var toastT, toastEl = $("#toast");
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 2200);
  }

  /* ---------- filtering: chips + search over [data-item] ---------- */
  var listEl = $("#list");
  var filter = "all", query = "";
  function applyFilter() {
    if (!listEl) return;
    var items = $$("[data-item]", listEl), shown = 0;
    items.forEach(function (it) {
      var okCat = filter === "all" || (it.getAttribute("data-cat") || "").indexOf(filter) > -1;
      var okQ = !query || norm(it.getAttribute("data-search") || it.textContent).indexOf(norm(query)) > -1;
      var ok = okCat && okQ;
      it.style.display = ok ? "" : "none";
      if (ok) shown++;
    });
    var empty = $("#empty"); if (empty) empty.classList.toggle("on", shown === 0);
    var count = $("#listCount"); if (count) count.textContent = ar(shown);
  }
  $$("[data-filter]").forEach(function (b) {
    b.addEventListener("click", function () {
      filter = b.getAttribute("data-filter");
      $$("[data-filter]").forEach(function (o) { o.classList.toggle("on", o === b); });
      applyFilter();
    });
  });
  var q = $("#q");
  if (q) q.addEventListener("input", function () { query = q.value; applyFilter(); });
  applyFilter();

  /* ---------- modal ---------- */
  var modal = $("#modal"), modalCard = $("#modalCard");
  function openModal(html) {
    if (!modal || !modalCard) return;
    modalCard.innerHTML = html;
    modal.classList.add("on"); document.body.style.overflow = "hidden";
    var x = $("#modalClose"); if (x) x.addEventListener("click", closeModal);
    $$("[data-enq-from-modal]", modalCard).forEach(function (b) {
      b.addEventListener("click", function () { closeModal(); setTimeout(function () { openEnq(b.getAttribute("data-pre")); }, 220); });
    });
  }
  function closeModal() { if (modal) { modal.classList.remove("on"); document.body.style.overflow = ""; } }
  if (modal) modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeModal(); closeEnq(); closeNav(); } });

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open]");
    if (!t || !modalCard) return;
    e.preventDefault();
    var g = function (k) { return t.getAttribute("data-" + k) || ""; };
    var tags = g("tags").split("|").filter(Boolean);
    var price = g("price"), was = g("was"), note = g("note"), unit = g("unit") || "";
    openModal(
      (g("img") ? '<img src="' + g("img") + '" alt="' + g("title") + '">' : "") +
      '<button class="x m-close" id="modalClose" type="button" aria-label="إغلاق">✕</button>' +
      '<div class="modal-body">' +
        '<h3>' + g("title") + '</h3>' +
        '<p class="desc">' + g("desc") + '</p>' +
        (tags.length ? '<ul class="tags">' + tags.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" : "") +
        (price ? '<div class="m-label">' + (unit ? unit : "السعر") + '</div><p class="price" style="font-size:22px">' + price +
          (was ? ' <s style="font-family:var(--font-body);font-size:12px;color:var(--muted)">' + was + '</s>' : "") + '</p>' : "") +
        (note ? '<p class="desc" style="margin-top:12px">' + note + '</p>' : "") +
        '<div class="modal-foot">' +
          '<button class="btn btn-primary btn-block" type="button" data-enq-from-modal data-pre="' + (g("ask") || g("title")) + '">ابعتلنا رسالة على الخاص</button>' +
        '</div>' +
      '</div>'
    );
  });

  /* ---------- enquiry sheet + WhatsApp handoff ---------- */
  var enq = $("#enq"), msg = $("#enqMsg"), name = $("#enqName"), hand = $("#waHand"), handLink = $("#waLink");
  var siteName = document.body.getAttribute("data-site") || "";
  var extra = "";
  function buildWa() {
    var text = msg ? msg.value.trim() : "";
    if (!hand || !handLink) return;
    if (text.length < 3) { hand.classList.remove("on"); handLink.removeAttribute("href"); return; }
    var who = name && name.value.trim() ? name.value.trim() : "";
    var lines = ["رسالة من موقع " + siteName];
    if (extra) lines.push(extra);
    lines.push(text);
    if (who) lines.push("الاسم: " + who);
    handLink.setAttribute("href", "https://wa.me/?text=" + encodeURIComponent(lines.join("\n")));
    hand.classList.add("on");
  }
  function openEnq(pre) {
    if (!enq) return;
    extra = pre ? pre : "";
    if (msg) msg.value = "";
    if (hand) hand.classList.remove("on");
    var preEl = $("#enqPre");
    if (preEl) { preEl.textContent = pre ? pre : ""; preEl.style.display = pre ? "block" : "none"; }
    enq.classList.add("on"); document.body.style.overflow = "hidden";
    setTimeout(function () { if (msg) msg.focus(); }, 260);
  }
  function closeEnq() { if (enq) { enq.classList.remove("on"); document.body.style.overflow = ""; } }
  $$("[data-enq]").forEach(function (b) {
    b.addEventListener("click", function () { openEnq(b.getAttribute("data-pre") || ""); });
  });
  var enqClose = $("#enqClose"); if (enqClose) enqClose.addEventListener("click", closeEnq);
  if (enq) enq.addEventListener("click", function (e) { if (e.target === enq) closeEnq(); });
  if (msg) msg.addEventListener("input", buildWa);
  if (name) name.addEventListener("input", buildWa);
  $$("[data-pre-fill]").forEach(function (b) {
    b.addEventListener("click", function () { openEnq(b.getAttribute("data-pre-fill")); });
  });

  /* ---------- year ---------- */
  var y = $("#year"); if (y) y.textContent = ar(new Date().getFullYear());

  /* ---------- misc ---------- */
  window.siteToast = toast;
})();
