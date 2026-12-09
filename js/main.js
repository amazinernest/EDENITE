(function () {
  "use strict";
  var D = window.EDEN;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return "₦" + n.toLocaleString("en-NG") + ".00"; };
  var money0 = function (n) { return "₦" + n.toLocaleString("en-NG"); };
  /* a piece with a priceTo is sold in a range, so show "From ... to ..." */
  var priceText = function (p) { return p.priceTo ? money0(p.price) + " – " + money0(p.priceTo) : money(p.price); };
  var ranged = function (p) { return !!p.priceTo; };
  var wa = function (text) { return "https://wa.me/" + D.phone + "?text=" + encodeURIComponent(text); };
  var byId = function (id) { return D.products.filter(function (p) { return p.id === id; })[0]; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  /* ---------- cart + customer name (saved in the browser) ---------- */
  var cart = [];
  var customerName = "";
  try { cart = JSON.parse(localStorage.getItem("eden-cart") || "[]"); } catch (e) { cart = []; }
  try { customerName = (localStorage.getItem("eden-name") || "").trim(); } catch (e) { customerName = ""; }
  function save() { try { localStorage.setItem("eden-cart", JSON.stringify(cart)); } catch (e) {} }
  function saveName(name) {
    customerName = String(name || "").trim();
    try { localStorage.setItem("eden-name", customerName); } catch (e) {}
    var cn = $("#cname");
    if (cn && cn.value.trim() !== customerName) cn.value = customerName;
  }
  function withCustomerName(text, name) {
    var n = String(name || "").trim();
    if (!n) return text;
    if (/my name is /i.test(text)) return text;
    if (text.indexOf("Hello Eden, ") === 0) {
      return "Hello Eden, my name is " + n + ". " + text.slice("Hello Eden, ".length);
    }
    return "Hello Eden, my name is " + n + ".\n" + text;
  }
  function total() { return cart.reduce(function (a, c) { return a + c.price * c.qty; }, 0); }
  function anyRanged() { return cart.some(function (c) { return !!c.priceTo; }); }

  /* ---------- WhatsApp name prompt & links ---------- */
  var pendingWaMsg = null;
  var pendingOrderPayload = null;
  function sendOrderEmail(payload) {
    if (!D.orderEndpoint || !payload || !payload.policyAgreed) return;
    try {
      fetch(D.orderEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }
  var waOv = document.createElement("div");
  waOv.className = "wa-ov";
  waOv.id = "wa-ov";
  waOv.innerHTML = '<div class="wa-modal" role="dialog" aria-modal="true" aria-labelledby="wa-title">' +
    '<button class="x" id="wa-close" type="button" aria-label="Close">×</button>' +
    '<h3 id="wa-title">What’s your name?</h3>' +
    '<p>Please share your name so we can address you personally on WhatsApp.</p>' +
    '<form id="wa-form"><label>Your name<input id="wa-name-input" type="text" required autocomplete="name" placeholder="Your full name"></label>' +
    '<button class="btn" type="submit">Continue to WhatsApp</button></form></div>';
  document.body.appendChild(waOv);

  function closeWaModal() { waOv.classList.remove("open"); document.body.classList.remove("lock"); pendingWaMsg = null; pendingOrderPayload = null; }
  function openWhatsAppWithName(msg, orderPayload) {
    if (customerName) {
      var fullMsg = withCustomerName(msg, customerName);
      if (orderPayload) {
        orderPayload.customerName = customerName;
        orderPayload.summary = fullMsg;
        sendOrderEmail(orderPayload);
      }
      window.open(wa(fullMsg), "_blank", "noopener");
      return;
    }
    pendingWaMsg = msg;
    pendingOrderPayload = orderPayload || null;
    var inp = $("#wa-name-input");
    inp.value = "";
    waOv.classList.add("open");
    document.body.classList.add("lock");
    setTimeout(function () { inp.focus(); }, 20);
  }
  $("#wa-close").addEventListener("click", closeWaModal);
  waOv.addEventListener("click", function (e) { if (e.target === waOv) closeWaModal(); });
  $("#wa-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#wa-name-input").value.trim();
    if (!name) return;
    saveName(name);
    var msg = pendingWaMsg || "Hello Eden, I would like to make an enquiry.";
    var fullMsg = withCustomerName(msg, name);
    if (pendingOrderPayload) {
      pendingOrderPayload.customerName = name;
      pendingOrderPayload.summary = fullMsg;
      sendOrderEmail(pendingOrderPayload);
    }
    closeWaModal();
    window.open(wa(fullMsg), "_blank", "noopener");
  });

  $$("[data-wa]").forEach(function (a) { a.href = wa(a.getAttribute("data-wa")); a.target = "_blank"; a.rel = "noopener"; });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-wa]");
    if (!a) return;
    e.preventDefault();
    openWhatsAppWithName(a.getAttribute("data-wa"));
  });
  $$("[data-phone]").forEach(function (el) { el.textContent = D.phoneDisplay; el.href = "tel:+" + D.phone; });
  $$("[data-email]").forEach(function (el) { el.textContent = D.email; el.href = "mailto:" + D.email; });
  $$("[data-tagline]").forEach(function (el) { el.textContent = D.tagline; });

  /* ---------- product card ---------- */
  function card(p) {
    var hover = p.images[1] ? '<img class="alt" src="' + p.images[1] + '" alt="" loading="lazy">' : "";
    return '<article class="card" data-id="' + p.id + '" tabindex="0" role="button" aria-label="View ' + esc(p.name) + '">' +
      '<div class="ph"><img src="' + p.images[0] + '" alt="' + esc(p.name) + '" loading="lazy">' + hover +
      '<span class="tagc">' + esc(p.category) + '</span><span class="view">Click to view</span></div>' +
      '<div class="row"><div><h3>' + esc(p.name) + '</h3><div class="pr">' + (ranged(p) ? '<small>From</small> ' : '') + priceText(p) + '</div></div>' +
      '<button class="add" data-id="' + p.id + '" type="button">Cart</button></div></article>';
  }

  /* ---------- tabs + grid ---------- */
  function setupGrid(gridEl, tabsEl, searchEl) {
    if (!gridEl) return;
    var cat = "All", q = "";
    if (tabsEl) {
      tabsEl.innerHTML = D.categories.map(function (c, i) { return '<button type="button" class="tab' + (i ? "" : " on") + '">' + c + "</button>"; }).join("");
      $$(".tab", tabsEl).forEach(function (t) {
        t.addEventListener("click", function () {
          $$(".tab", tabsEl).forEach(function (x) { x.classList.remove("on"); });
          t.classList.add("on"); cat = t.textContent; draw();
        });
      });
    }
    if (searchEl) searchEl.addEventListener("input", function () { q = searchEl.value.toLowerCase().trim(); draw(); });
    function draw() {
      var list = D.products.filter(function (p) {
        return (cat === "All" || p.category === cat) && (!q || (p.name + " " + p.category).toLowerCase().indexOf(q) > -1);
      });
      gridEl.innerHTML = list.length ? list.map(card).join("") : '<p class="empty">Nothing matches your search. <a href="#contact" data-wa="Hello Eden, I am looking for a piece I could not find on your site.">Ask us on WhatsApp</a>.</p>';
      $$("[data-wa]", gridEl).forEach(function (a) { a.href = wa(a.getAttribute("data-wa")); a.target = "_blank"; });
    }
    draw();
  }
  setupGrid($("#top"), $("#tabs"), null);
  setupGrid($("#shopGrid"), $("#shopTabs"), $("#search"));

  var ar = $("#arrivals");
  if (ar) ar.innerHTML = D.newArrivalIds.map(function (id) {
    var p = byId(id);
    return '<div class="ph" data-id="' + p.id + '" tabindex="0" role="button" aria-label="View ' + esc(p.name) + '"><img src="' + p.images[0] + '" alt="' + esc(p.name) + '" loading="lazy"><span class="l">' + esc(p.name) + "</span></div>";
  }).join("");

  var fp = $("#featured");
  if (fp) { var f = byId(D.featuredId);
    fp.innerHTML = '<div class="ph"><img src="' + f.images[0] + '" alt="' + esc(f.name) + '" loading="lazy"></div><div class="t"><h3>' + esc(f.name) + "</h3><p>" + esc(f.desc) + '</p><div class="pr">' + (ranged(f) ? '<small>From</small> ' : '') + priceText(f) + '</div><div><button class="btn" type="button" data-id="' + f.id + '">Shop now</button></div></div>';
  }

  /* ---------- size chart (inline + modal) ---------- */
  var scRows = (D.sizeChart || []).map(function (r) {
    return "<tr><td>" + esc(r.size) + "</td><td>" + esc(r.uk) + "</td><td>" + esc(r.bust) + "</td><td>" + esc(r.waist) + "</td><td>" + esc(r.hips) + "</td></tr>";
  }).join("");
  var scHtml = '<div class="sc-scroll"><table class="sc-table" aria-label="Size chart"><thead><tr><th>Size</th><th>UK Equivalent</th><th>Bust</th><th>Waist</th><th>Hips</th></tr></thead><tbody>' + scRows + '</tbody></table></div>' +
    '<div class="sc-tips">' +
    '<div><b>Bust</b><span>Measure around the fullest part of your chest, keeping the tape level.</span></div>' +
    '<div><b>Waist</b><span>Measure around your natural waistline, the narrowest part of your torso.</span></div>' +
    '<div><b>Hips</b><span>Stand with feet together and measure around the widest part of your hips.</span></div>' +
    '<div><b>Nigerian fit</b><span>Graded with extra hip room. Between sizes? Pick Custom and enter your exact inches.</span></div>' +
    '</div>';
  var scBox = $("#sizeChartBox");
  if (scBox) scBox.innerHTML = scHtml;

  var scOv = document.createElement("div");
  scOv.className = "sc-ov";
  scOv.id = "sc-ov";
  scOv.innerHTML = '<div class="sc-modal" role="dialog" aria-modal="true" aria-labelledby="sc-title">' +
    '<button class="x" id="sc-close" type="button" aria-label="Close">×</button>' +
    '<h3 id="sc-title">Size Chart</h3>' +
    '<p class="sc-sub">All measurements are in inches and apply across our ready-to-wear, corporate, bridal, and cultural pieces.</p>' +
    scHtml + '</div>';
  document.body.appendChild(scOv);
  function closeScModal() {
    scOv.classList.remove("open");
    if (!ov || !ov.classList.contains("open")) document.body.classList.remove("lock");
  }
  $("#sc-close").addEventListener("click", closeScModal);
  scOv.addEventListener("click", function (e) { if (e.target === scOv) closeScModal(); });
  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-size-guide]")) return;
    e.preventDefault();
    scOv.classList.add("open");
    document.body.classList.add("lock");
    $("#sc-close").focus();
  });

  /* ---------- quick view ---------- */
  var cur = null, qty = 1, size = D.sizes[0];
  var ov = $("#ov");
  var customMeas = null;
  if (ov && $("#ms")) {
    customMeas = document.createElement("div");
    customMeas.className = "custom-meas";
    customMeas.id = "customMeas";
    customMeas.hidden = true;
    customMeas.innerHTML = '<div class="custom-meas-title">Your measurements in inches (optional)</div>' +
      '<div class="meas-grid">' +
      '<label>Bust<input type="text" data-m="Bust" placeholder="e.g. 36"></label>' +
      '<label>Waist<input type="text" data-m="Waist" placeholder="e.g. 29"></label>' +
      '<label>Hips<input type="text" data-m="Hips" placeholder="e.g. 42"></label>' +
      '<label>Shoulder<input type="text" data-m="Shoulder" placeholder="e.g. 15"></label>' +
      '<label>Length<input type="text" data-m="Length" placeholder="e.g. 58"></label>' +
      '</div>';
    $("#ms").insertAdjacentElement("afterend", customMeas);
  }
  function updateMeasVisibility() {
    if (customMeas) customMeas.hidden = (size !== "Custom");
  }
  function openQ(id) {
    cur = byId(id); if (!cur || !ov) return;
    qty = 1; size = D.sizes[0];
    $("#mimg").innerHTML = '<img src="' + cur.images[0] + '" alt="' + esc(cur.name) + '">' +
      (cur.images.length > 1 ? '<div class="thumbs">' + cur.images.map(function (src, i) {
        return '<button type="button" class="tb' + (i ? '' : ' on') + '" data-src="' + src + '" aria-label="Photo ' + (i + 1) + '"><img src="' + src + '" alt=""></button>';
      }).join("") + '</div>' : "");
    $$(".tb", $("#mimg")).forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        $$(".tb", $("#mimg")).forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        $("#mimg img").src = b.getAttribute("data-src");
      });
    });
    $("#mn").textContent = cur.name;
    $("#mp").innerHTML = (ranged(cur) ? '<small>From</small> ' : '') + priceText(cur);
    $("#md").textContent = cur.desc;
    $("#q").textContent = 1; $("#note").value = "";
    if (customMeas) $$("input", customMeas).forEach(function (i) { i.value = ""; });
    $("#ms").innerHTML = D.sizes.map(function (s, i) { return '<button type="button" class="cp2' + (i ? "" : " on") + '">' + s + "</button>"; }).join("");
    $$(".cp2", $("#ms")).forEach(function (b) { b.addEventListener("click", function () { $$(".cp2", $("#ms")).forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); size = b.textContent; updateMeasVisibility(); }); });
    updateMeasVisibility();
    ov.classList.add("open"); document.body.classList.add("lock"); $("#close").focus();
  }
  function closeQ() { if (ov) { ov.classList.remove("open"); document.body.classList.remove("lock"); } }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-id]");
    if (t && !e.target.closest("#ov") && !e.target.closest("#dr")) openQ(+t.getAttribute("data-id"));
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (scOv.classList.contains("open")) { closeScModal(); return; }
      closeQ(); closeDrawer(); closeWaModal();
    }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".card,.ph[data-id]")) { e.preventDefault(); openQ(+e.target.getAttribute("data-id")); }
  });
  if (ov) {
    $("#close").addEventListener("click", closeQ);
    ov.addEventListener("click", function (e) { if (e.target === ov) closeQ(); });
    $("#qp").addEventListener("click", function () { qty++; $("#q").textContent = qty; });
    $("#qm").addEventListener("click", function () { if (qty > 1) { qty--; $("#q").textContent = qty; } });
    $("#addc").addEventListener("click", function () { addToCart(); openDrawer(); });
    $("#buy").addEventListener("click", function () { addToCart(); checkout(); });
  }
  function addToCart() {
    var note = $("#note").value.trim();
    if (size === "Custom" && customMeas) {
      var parts = $$("input", customMeas).map(function (inp) {
        var v = inp.value.trim();
        return v ? inp.getAttribute("data-m") + " " + v + "\"" : "";
      }).filter(Boolean);
      if (parts.length) {
        var mText = "Measurements: " + parts.join(", ");
        note = note ? mText + " | " + note : mText;
      }
    }
    var hit = cart.filter(function (c) { return c.id === cur.id && c.size === size && c.note === note; })[0];
    if (hit) hit.qty += qty; else cart.push({ id: cur.id, name: cur.name, price: cur.price, priceTo: cur.priceTo || 0, size: size, qty: qty, note: note });
    save(); drawCart(); closeQ();
  }

  /* ---------- cart drawer ---------- */
  var dr = $("#dr");
  function openDrawer() { if (dr) { dr.classList.add("open"); $("#shade").classList.add("open"); } }
  function closeDrawer() { if (dr) { dr.classList.remove("open"); $("#shade").classList.remove("open"); } }
  function drawCart() {
    $$("[data-count]").forEach(function (el) { el.textContent = cart.reduce(function (a, c) { return a + c.qty; }, 0); });
    if (!dr) return;
    $("#cl").innerHTML = cart.length ? cart.map(function (c, i) {
      return "<li><div><strong>" + esc(c.name) + "</strong><br><small>Size " + esc(c.size) + (c.note ? " · " + esc(c.note) : "") + "</small>" +
        '<div class="qr"><button type="button" data-dec="' + i + '" aria-label="Less">−</button><span>' + c.qty + '</span><button type="button" data-inc="' + i + '" aria-label="More">+</button><button type="button" class="rm" data-rm="' + i + '">Remove</button></div></div><span>' + (c.priceTo ? "From " : "") + money(c.price * c.qty) + "</span></li>";
    }).join("") : '<li class="none">Your cart is empty. Pick a piece you love.</li>';
    $("#sub").textContent = (anyRanged() ? "From " : "") + money(total());
  }
  if (dr) {
    dr.addEventListener("click", function (e) {
      var b = e.target;
      if (b.hasAttribute("data-inc")) cart[+b.getAttribute("data-inc")].qty++;
      else if (b.hasAttribute("data-dec")) { var c = cart[+b.getAttribute("data-dec")]; if (c.qty > 1) c.qty--; }
      else if (b.hasAttribute("data-rm")) cart.splice(+b.getAttribute("data-rm"), 1);
      else return;
      save(); drawCart();
    });
    $("#dx").addEventListener("click", closeDrawer);
    $("#shade").addEventListener("click", closeDrawer);
    $("#co").addEventListener("click", checkout);
  }
  $$("[data-cart]").forEach(function (b) { b.addEventListener("click", openDrawer); });
  var cn = $("#cname");
  if (cn) {
    if (customerName) cn.value = customerName;
    cn.addEventListener("input", function () { saveName(cn.value); });
  }
  var agreeBox = $("#agreePolicies"), agreeErr = $("#agreeErr");
  if (agreeBox) {
    agreeBox.addEventListener("change", function () {
      if (agreeBox.checked && agreeErr) agreeErr.hidden = true;
    });
  }
  function checkout() {
    if (!cart.length) return;
    if (agreeBox && !agreeBox.checked) {
      if (dr && !dr.classList.contains("open")) openDrawer();
      if (agreeErr) agreeErr.hidden = false;
      agreeBox.focus();
      return;
    }
    var lines = cart.map(function (c) { return "- " + c.name + " | Size " + c.size + " | Qty " + c.qty + (c.note ? " | Note: " + c.note : "") + " | " + (c.priceTo ? "from " : "") + money(c.price * c.qty); }).join("\n");
    var tail = anyRanged()
      ? "\n\nTotal: from " + money(total()) + "\n\nSome pieces are priced in a range, so please confirm the final price, availability and delivery."
      : "\n\nTotal: " + money(total()) + "\n\nPlease confirm availability and delivery.";
    var orderMsg = "I would like to order:\n" + lines + tail;
    var orderPayload = {
      source: "Cart Order",
      policyAgreed: true,
      items: cart.map(function (c) { return { name: c.name, size: c.size, qty: c.qty, note: c.note }; }),
      total: (anyRanged() ? "From " : "") + money(total())
    };
    var name = (cn && cn.value.trim()) || customerName;
    if (name) {
      saveName(name);
      var fullMsg = withCustomerName(orderMsg, name);
      orderPayload.customerName = name;
      orderPayload.summary = fullMsg;
      sendOrderEmail(orderPayload);
      window.open(wa(fullMsg), "_blank", "noopener");
    } else {
      openWhatsAppWithName(orderMsg, orderPayload);
    }
  }
  drawCart();

  /* ---------- slider arrows ---------- */
  var sl = $("#sl");
  if (sl) { $("#pv").addEventListener("click", function () { sl.scrollBy({ left: -420, behavior: "smooth" }); });
            $("#nx").addEventListener("click", function () { sl.scrollBy({ left: 420, behavior: "smooth" }); }); }

  /* ---------- ticker ---------- */
  var tk = $("#tk");
  if (tk) tk.innerHTML = Array(8).fill('<span>' + esc(D.tagline) + '</span><span>✦</span>').join("");

  /* ---------- contact form -> WhatsApp ---------- */
  var cf = $("#cf");
  if (cf) cf.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = new FormData(cf);
    var name = String(f.get("name") || "").trim();
    if (name) saveName(name);
    var meas = ["bust", "waist", "hips", "shoulder", "length"].map(function (k) {
      var v = String(f.get(k) || "").trim();
      return v ? k.charAt(0).toUpperCase() + k.slice(1) + " " + v + "\"" : "";
    }).filter(Boolean);
    var msg = "Hello Eden, my name is " + name + ".\nI am interested in: " + f.get("type") + ".\n" +
      (f.get("date") ? "Occasion date: " + f.get("date") + ".\n" : "") +
      (meas.length ? "Measurements: " + meas.join(", ") + ".\n" : "") +
      (f.get("msg") ? "Details: " + f.get("msg") : "");
    sendOrderEmail({
      customerName: name,
      source: "Custom Booking",
      policyAgreed: true,
      type: String(f.get("type") || ""),
      occasionDate: String(f.get("date") || ""),
      measurements: meas.join(", "),
      notes: String(f.get("msg") || ""),
      summary: msg
    });
    window.open(wa(msg), "_blank", "noopener");
  });

  /* ---------- mobile menu ---------- */
  var mb = $("#mb"), mn = $("#mobnav");
  if (mb) mb.addEventListener("click", function () { var o = mn.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
  if (mn) mn.addEventListener("click", function (e) { if (e.target.tagName === "A") mn.classList.remove("open"); });

  /* ---------- hero image: use her photo if online, else drawing ---------- */
  var hi = $("#heroimg");
  if (hi) hi.addEventListener("error", function () { hi.onerror = null; hi.src = "images/hero.svg"; });

  /* ---------- policies filter & search ---------- */
  var polGrid = $("#polGrid");
  if (polGrid) {
    var polCat = "All", polQ = "";
    var polCards = $$(".pol-card", polGrid);
    var polEmpty = $("#polEmpty");
    var polSearch = $("#polSearch");
    function filterPolicies() {
      var shown = 0;
      polCards.forEach(function (card) {
        var catOk = polCat === "All" || card.getAttribute("data-cat") === polCat;
        var qOk = !polQ || card.textContent.toLowerCase().indexOf(polQ) > -1;
        var match = catOk && qOk;
        card.hidden = !match;
        if (match) shown++;
      });
      if (polEmpty) polEmpty.hidden = shown > 0;
    }
    $$(".tab", $("#polTabs")).forEach(function (t) {
      t.addEventListener("click", function () {
        $$(".tab", $("#polTabs")).forEach(function (x) { x.classList.remove("on"); });
        t.classList.add("on");
        polCat = t.getAttribute("data-cat") || "All";
        filterPolicies();
      });
    });
    if (polSearch) polSearch.addEventListener("input", function () {
      polQ = polSearch.value.toLowerCase().trim();
      filterPolicies();
    });
  }

  /* ---------- gentle reveal on scroll ---------- */
  var rv = $$(".sh,.tabs,.grid,.ar,.cl,.fp,.sl,.dc,.formbox,.tr,.tools,.pol-grid,.pol-stats,.pol-flow,.sc-box,.reviews");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    rv.forEach(function (el) { el.classList.add("rv"); io.observe(el); });
  }

  /* ---------- year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
