/* ============================================================
   ЦРК · кликабельный прототип — логика и иконки
   ============================================================ */
(function () {
  "use strict";

  var device = document.getElementById("device");
  var screens = Array.prototype.slice.call(device.querySelectorAll("[data-ac-screen]"));
  var byId = {};
  screens.forEach(function (s) { byId[s.dataset.acScreen] = s; });

  var logEl = document.getElementById("proto-log");
  var listEl = document.getElementById("proto-screens");
  var netBtn = document.getElementById("proto-net");
  var start = performance.now();
  var events = [];
  var current = "menu";
  var history = [];
  var offline = false;
  var crcOrigin = "home";

  /* ---------- иконки (inline SVG, без внешних шрифтов) ---------- */
  var ICONS = {
    home: '<path d="M4 11.2 12 4l8 7.2"/><path d="M6.5 10v9h11v-9"/><path d="M10 19v-5h4v5"/>',
    school: '<path d="m3 9 9-5 9 5-9 5-9-5Z"/><path d="M6.5 11.4V17c0 1.7 2.7 3.5 5.5 3.5s5.5-1.8 5.5-3.5v-5.6"/><path d="M21 9v6"/>',
    shopping_bag: '<path d="M5.5 8.5h13l-1 12h-11l-1-12Z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
    video_library: '<rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 11 5-3v8l-5-3Z"/>',
    more_horiz: '<circle cx="6" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    arrow_back: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    chevron_right: '<path d="m9 6 6 6-6 6"/>',
    chevron_left: '<path d="m15 6-6 6 6 6"/>',
    expand_more: '<path d="m6 9 6 6 6-6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="2.5"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>',
    notifications: '<path d="M12 4a6 6 0 0 1 6 6c0 4.2 2.2 6 2.2 6H3.8S6 14.2 6 10a6 6 0 0 1 6-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
    bookmark: '<path d="M6 4h12v17l-6-4-6 4V4Z"/>',
    smart_display: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="m10.5 10.5 4 2.5-4 2.5v-5Z"/><path d="M9 20h6"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v6"/><path d="M12 8h.01"/>',
    person: '<circle cx="12" cy="8.5" r="3.6"/><path d="M5.5 20c.6-3.6 3.4-5.7 6.5-5.7s5.9 2.1 6.5 5.7"/>',
    description: '<path d="M6 3.5h7l4 4v13H6v-17Z"/><path d="M13 3.5v4h4"/><path d="M9.5 12h5M9.5 16h5"/>',
    work: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5"/><path d="M3.5 13h17"/>',
    support_agent: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.6-3.6 3.4-5.8 7-5.8 3.6 0 6.4 2.2 7 5.8"/><path d="M16 5.6a3.2 3.2 0 0 1 3.2 3.2v1.6"/><path d="M19.2 10.4a3.2 3.2 0 0 1 0 6"/>',
    star: '<path d="m12 3.8 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 10l5.9-.9L12 3.8Z"/>',
    schedule: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    psychology: '<path d="M8 4.5a4 4 0 0 0-4 4 4 4 0 0 0 1.5 7.6V19h5v-4h2v4h4v-6a4.5 4.5 0 0 0-1.2-8.9A4 4 0 0 0 8 4.5Z"/>',
    calendar_month: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    business_center: '<path d="M4 20V9.5L12 5l8 4.5V20"/><path d="M9 20v-6h6v6M8 12h.01M12 12h.01M16 12h.01M10 16h.01M14 16h.01"/>',
    wifi_off: '<path d="M3 8.5S6.5 6 12 6s9 2.5 9 5.5"/><path d="M6 12.2S8.8 10 12 10s6 2.2 6 5.2"/><path d="M9.5 16a5 5 0 0 0 5 0"/><path d="m4 4 16 16"/>',
    task_alt: '<circle cx="12" cy="12" r="8.5"/><path d="m8 12.3 2.7 2.7L16 9.5"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    event_available: '<rect x="3.5" y="5.5" width="17" height="16" rx="2.5"/><path d="M3.5 10.5h17M8 3.5v4M16 3.5v4"/><path d="m8.5 16 2.5 2.5 4.5-5"/>',
    account_balance_wallet: '<path d="M3.5 7.5h14v10h-14a3 3 0 0 1 0-6Z"/><path d="M3.5 10.5h14a2.5 2.5 0 0 1 0 5h-14"/><circle cx="16.5" cy="13" r="1" fill="currentColor" stroke="none"/>',
    wifi: '<path d="M3 9.5S6.5 6.5 12 6.5s9 3 9 5.5"/><path d="M6 12.5S9 10.3 12 10.3s6 2.2 6 5"/><path d="M9 16a3.5 3.5 0 0 0 6 0"/><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none"/>',
    verified: '<circle cx="12" cy="12" r="9"/><path d="m7.8 12.2 2.6 2.6 5.8-6"/>',
    signal_cellular_alt: '<path d="M5 19V11M9.5 19V6M14 19v-4M18.5 19V9"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.2 5.2l2.1 2.1M16.7 16.7l2.1 2.1M18.8 5.2l-2.1 2.1M7.3 16.7l-2.1 2.1"/>',
    search_off: '<circle cx="10.5" cy="10.5" r="6"/><path d="m20 20-5-5M8.5 8.5l4 4M12.5 8.5l4 4"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.5-4.5"/>',
    record_voice_over: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.6 0 2.2-1 2.2-2.1 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8h1.7c3 0 5.2-2.2 5.2-5.1A8.2 8.2 0 0 0 12 3.5Z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor" stroke="none"/><circle cx="10.5" cy="7" r="1.2" fill="currentColor" stroke="none"/><circle cx="16" cy="9.5" r="1.2" fill="currentColor" stroke="none"/>',
    newspaper: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 12.5h8M8 16h5"/>',
    library_books: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20"/>',
    gavel: '<path d="m13.5 3.5 7 7-4 4-7-7 4-4Z"/><path d="m10.5 6.5-7 7 3 3 7-7"/><path d="M2 21h20"/>',
    forum: '<path d="M4 5.5h16v10H9l-5 4v-4H4v-10Z"/><path d="M8 9h8M8 12h5"/>',
    fact_check: '<rect x="5" y="4.5" width="14" height="17" rx="2.5"/><path d="M9 4.5V2.5h6v2M8.5 13l2.2 2.2L15.5 10.5"/>',
    explore: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2Z"/>',
    event_busy: '<rect x="3.5" y="5.5" width="17" height="16" rx="2.5"/><path d="M3.5 10.5h17M8 3.5v4M16 3.5v4"/><path d="m10 15 4 4M14 15l-4 4"/>',
    error: '<path d="M12 4 2.8 20h18.4L12 4Z"/><path d="M12 9.5V14M12 17v.5"/>',
    download: '<path d="M12 4v10M8 10.5 12 14.5 16 10.5M5 19h14"/>',
    calculate: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M16 16h.01M8.5 19.5h7"/>',
    battery_full: '<rect x="3" y="7" width="15" height="10" rx="2.5"/><path d="M18 10.5h2v3h-2"/><path d="M6 10.5V13h4v-2.5h-2z"/>',
    architecture: '<path d="M3 21V9.5L12 4l9 5.5V21"/><path d="M9 21v-6h6v6M8 12h.01M12 12h.01M16 12h.01M10 16h.01M14 16h.01"/>'
  };

  function iconSVG(name) {
    var body = ICONS[name];
    if (!body) return "";
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }

  function renderIcons(root) {
    root.querySelectorAll(".ac-icon").forEach(function (el) {
      if (el.querySelector("svg")) return;
      var name = el.textContent.trim();
      if (/^\d$/.test(name)) return;
      var html = iconSVG(name);
      if (html) el.innerHTML = html;
    });
  }
  renderIcons(document);

  /* ---------- иллюстрация «карьерный путь» ---------- */
  var ILLUSTRATION_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 190">' +
    '<rect width="360" height="190" rx="20" fill="#EAF1F9"/>' +
    '<line x1="40" y1="150" x2="320" y2="150" stroke="#C9D8E8" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M296 104C286 76 270 48 244 26" fill="none" stroke="#7FA8C9" stroke-width="3.5" stroke-dasharray="6 8" stroke-linecap="round"/>' +
    '<rect x="54" y="110" width="34" height="40" rx="6" fill="#B9CFE6"/>' +
    '<rect x="104" y="88" width="38" height="62" rx="6" fill="#A9C8E2"/>' +
    '<rect x="158" y="66" width="42" height="84" rx="6" fill="#6F9ECB"/>' +
    '<rect x="216" y="38" width="46" height="112" rx="6" fill="#2B73BB"/>' +
    '<path d="M239 38V16" stroke="#1D5180" stroke-width="3.5" stroke-linecap="round"/>' +
    '<path d="M242 20h31l-16 14 16 14H242z" fill="#2E7D4F"/>' +
    '<circle cx="298" cy="110" r="9" fill="#33415C"/>' +
    '<path d="M298 121v19" stroke="#33415C" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M298 132l-9 16M298 132l9 16" stroke="#33415C" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M294 127l-11 6" stroke="#33415C" stroke-width="3.5" stroke-linecap="round"/>' +
    '</svg>';
  document.querySelectorAll(".ac-illo").forEach(function (el) {
    el.style.backgroundImage = "url('data:image/svg+xml," + encodeURIComponent(ILLUSTRATION_SVG) + "')";
  });

  /* ---------- события ---------- */
  function format(ev) {
    var sec = Math.floor(ev.t);
    var dec = Math.floor((ev.t - sec) * 10);
    return String(sec).padStart(3, "0") + "." + dec + "s  " + String(ev.screen || "-").padEnd(18, " ") + ev.name + (ev.goal ? " → " + ev.goal : "");
  }
  function track(name, data) {
    var ev = Object.assign({ t: (performance.now() - start) / 1000, screen: current, name: name }, data || {});
    events.push(ev);
    if (logEl) {
      logEl.textContent = events.map(format).join("\n");
      logEl.scrollTop = logEl.scrollHeight;
    }
    window.dispatchEvent(new CustomEvent("ac:event", { detail: ev }));
    return ev;
  }

  /* ---------- навигация ---------- */
  function renderList() {
    if (!listEl) return;
    listEl.innerHTML = "";
    screens.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = s.dataset.title || s.dataset.acScreen;
      b.dataset.target = s.dataset.acScreen;
      b.addEventListener("click", function () { go(s.dataset.acScreen); });
      listEl.appendChild(b);
    });
  }

  function go(id, opts) {
    opts = opts || {};
    if (!byId[id]) return;
    if (id === current) return;
    if (opts.replace) {
      if (history.length && history[history.length - 1] === current) history.pop();
    } else {
      history.push(current);
    }
    current = id;
    screens.forEach(function (s) {
      s.hidden = s.dataset.acScreen !== id;
      if (!s.hidden) {
        var c = s.querySelector(".ac-content");
        if (c) c.scrollTop = 0;
      }
    });
    if (listEl) {
      Array.prototype.forEach.call(listEl.children, function (b) {
        b.classList.toggle("is-current", b.dataset.target === id);
      });
    }
    track("screen_view", { screen: id });
    if (opts.goal) track("goal", { goal: opts.goal, screen: id });
  }

  function back() {
    var prev = history.pop();
    if (!prev || !byId[prev]) prev = "menu";
    if (prev === "quiz-sending" || prev === "crc-sending" || prev === "psy-sending") {
      prev = history.pop() || "menu";
    }
    go(prev);
  }

  function openOverlay(id) {
    var scrim = device.querySelector("#" + CSS.escape(id));
    if (!scrim) return;
    closeOverlays();
    /* небольшая задержка, чтобы шторка открывалась поверх схлопывающейся */
    scrim.classList.add("is-open");
    if (scrim.id === "sheet-enroll") {
      var trig = device.querySelector('[data-ac-open-dialog="sheet-enroll"]');
      if (trig && trig.dataset.acGoal) {
        var acts = scrim.querySelectorAll(".ac-sheet__actions .ac-btn");
        acts.forEach(function (b) { if (!b.hasAttribute("data-ac-goal")) b.setAttribute("data-ac-goal", trig.dataset.acGoal); });
      }
    }
  }

  function closeOverlays() {
    device.querySelectorAll(".ac-dialog-scrim.is-open,.ac-sheet-scrim.is-open").forEach(function (s) {
      s.classList.remove("is-open");
    });
  }

  /* ---------- тосты ---------- */
  function toast(title, text, icon) {
    var old = device.querySelector(".ac-toast");
    if (old) old.remove();
    var t = document.createElement("div");
    t.className = "ac-toast";
    t.innerHTML = '<span class="ac-icon">' + (icon || "check") + "</span><div><div class=\"ac-toast__title\"></div><div class=\"ac-toast__text\"></div></div>";
    t.querySelector(".ac-toast__title").textContent = title;
    t.querySelector(".ac-toast__text").textContent = text || "";
    device.appendChild(t);
    /* иконка */
    var ic = t.querySelector(".ac-icon");
    if (ic && icon) ic.innerHTML = iconSVG(icon);
    requestAnimationFrame(function () { t.classList.add("is-show"); });
    setTimeout(function () {
      t.classList.remove("is-show");
      setTimeout(function () { t.remove(); }, 250);
    }, 3600);
  }

  /* ---------- анкета ---------- */
  function selectedIn(group) {
    if (!group) return 0;
    return group.querySelectorAll(".ac-option.is-selected,.ac-tile.is-selected").length;
  }

  function syncQuiz(screen) {
    if (!screen) return;
    var q3 = screen.querySelector("[data-q3-input]");
    screen.querySelectorAll("[data-quiz-next]").forEach(function (btn) {
      var ok;
      if (q3) ok = !!q3.value.trim();
      else {
        var group = screen.querySelector(".ac-option-group, .ac-tiles");
        ok = selectedIn(group) > 0;
      }
      btn.disabled = !ok;
    });
  }

  function syncPsy(screen) {
    if (!screen) return;
    var btn = screen.querySelector("[data-psy-next]");
    if (!btn) return;
    var id = screen.dataset.acScreen;
    var ok = true;
    if (id === "psy-1") {
      ok = screen.querySelectorAll(".ac-option--multi").length > 0 &&
        Array.prototype.every.call(screen.querySelectorAll(".ac-option--multi"), function (o) {
          return o.classList.contains("is-selected");
        });
    } else if (id === "psy-3" || id === "psy-4" || id === "psy-6") {
      var ta = screen.querySelector("textarea");
      ok = !!ta && !!ta.value.trim();
    } else if (id === "psy-5") {
      ok = Array.prototype.every.call(screen.querySelectorAll('[role="radiogroup"]'), function (g) {
        return !!g.querySelector(".is-selected");
      });
    } else if (id === "psy-7") {
      ok = selectedIn(screen.querySelector(".ac-option-group")) > 0;
    }
    btn.disabled = !ok;
  }

  /* ---------- формы ---------- */
  function validateForm(form) {
    if (!form) return true;
    var ok = true;
    var firstBad = null;
    form.querySelectorAll("[data-ac-required]").forEach(function (el) {
      var box = el.closest(".ac-field__box");
      var stack = el.closest(".ac-stack") || el.closest(".ac-field");
      var val = (el.value || "").trim();
      var bad = !val;
      if (box) box.classList.toggle("is-invalid", bad);
      if (stack) {
        var err = stack.querySelector(".ac-field__error");
        if (bad) {
          if (!err) {
            err = document.createElement("div");
            err.className = "ac-field__error";
            stack.appendChild(err);
          }
          err.textContent = el.getAttribute("data-ac-required");
          ok = false;
          if (!firstBad) firstBad = el;
        } else if (err) {
          err.remove();
        }
      }
    });
    if (firstBad) firstBad.focus({ preventScroll: true });
    return ok;
  }

  function finishQuiz() {
    go("quiz-sending");
    setTimeout(function () {
      if (offline) {
        go("quiz-error");
      } else {
        go("member", { replace: true });
        history = history.filter(function (s) { return s.indexOf("q") !== 0 && s !== "quiz-sending" && s !== "quiz-error"; });
        track("goal", { goal: "quiz_complete" });
      }
    }, 1500);
  }

  function doSend(btn) {
    var kind = btn.getAttribute("data-send");
    if (!kind) return;
    var target = kind === "crc" ? "crc-sending" : "psy-sending";
    var loading = btn;
    go(target);
    if (loading && loading.classList) loading.classList.add("is-loading");
    setTimeout(function () {
      if (offline) {
        go(kind === "crc" ? "crc-error" : "psy-error");
      } else if (kind === "crc") {
        var origin = crcOrigin && byId[crcOrigin] ? crcOrigin : "home";
        go(origin, { replace: true });
        toast("Обращение отправлено", "Ваше обращение отправлено в Центр развития карьеры", "check");
        track("goal", { goal: "crc_request_sent" });
      } else {
        go("psy-done", { replace: true });
        toast("Заявка отправлена", "Специалисты свяжутся с вами по контактам из профиля", "check");
        track("goal", { goal: "psy_booked" });
      }
    }, 1500);
  }

  /* ---------- календарь ---------- */
  function initCalendar() {
    var cal = byId.calendar;
    if (!cal) return;
    var days = Array.prototype.slice.call(cal.querySelectorAll(".ac-cal__day"));
    var title = cal.querySelector(".ac-cal__month");
    var card = null;
    cal.querySelectorAll(".ac-card").forEach(function (c) {
      if (c.querySelector(".ac-cal")) return;
      if (!card && c.querySelector(".ac-card__heading")) card = c;
    });
    if (!card || !title) return;
    var backup = card.innerHTML;

    function select(day) {
      days.forEach(function (d) { d.classList.remove("is-selected"); });
      day.classList.add("is-selected");
      var num = day.querySelector(".ac-cal__num");
      if (!num) return;
      var n = parseInt(num.textContent, 10);
      if (!n) return;
      title.textContent = n + " ноября 2026";
      if (day.classList.contains("is-visited")) {
        card.innerHTML = backup;
      } else {
        card.innerHTML = '<div class="ac-state" style="padding:10px 0 6px"><span class="ac-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="16" rx="2.5"/><path d="M3.5 10.5h17M8 3.5v4M16 3.5v4"/></svg></span><div class="ac-state__title">В этот день вебинаров нет</div><div class="ac-state__text">Выберите другой день в календаре</div></div>';
      }
    }

    days.forEach(function (d) {
      if (d.classList.contains("is-other")) return;
      d.style.cursor = "pointer";
      d.setAttribute("role", "button");
      d.setAttribute("tabindex", "0");
      d.addEventListener("click", function () { select(d); });
      d.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(d); }
      });
    });
  }

  /* ---------- поиск записей ---------- */
  function initRecords() {
    var screen = byId.records;
    if (!screen) return;
    var input = screen.querySelector("[data-records-search]");
    var count = screen.querySelector("[data-records-count]");
    var empty = screen.querySelector("[data-records-empty]");
    if (!input) return;
    function run() {
      var q = input.value.trim().toLowerCase();
      var cards = Array.prototype.slice.call(screen.querySelectorAll(".ac-course-card"));
      var n = 0;
      cards.forEach(function (c) {
        var hit = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
        c.hidden = !hit;
        if (hit) n++;
      });
      if (count) {
        count.textContent = n + (n === 1 ? " запись" : (n >= 2 && n <= 4 ? " записи" : " записей"));
      }
      if (empty) empty.hidden = n > 0;
    }
    input.addEventListener("input", run);
    input.addEventListener("change", function () { track("records_search", { q: input.value }); });
    run();
  }

  /* ---------- события клика ---------- */
  device.addEventListener("click", function (e) {
    var t = e.target;
    if (!(t instanceof Element)) return;

    /* 1. открытие диалога/шторки */
    var open = t.closest("[data-ac-open-dialog]");
    if (open) {
      e.preventDefault();
      openOverlay(open.getAttribute("data-ac-open-dialog"));
      return;
    }

    /* 1b. завершение анкеты */
    var finish = t.closest("[data-quiz-finish]");
    if (finish) {
      e.preventDefault();
      finishQuiz();
      return;
    }

    /* 2. навигация */
    var goto = t.closest("[data-ac-goto]");
    if (goto) {
      e.preventDefault();
      closeOverlays();
      var id = goto.getAttribute("data-ac-goto");
      if (id === "crc-request") crcOrigin = current;
      if (/^q3$/.test(current)) {
        var inp = device.querySelector("[data-q3-input]");
        if (inp) track("quiz_q3_custom", { value: inp.value.trim() });
      }
      var goal = goto.getAttribute("data-ac-goal");
      go(id, { goal: goal });
      var snack = goto.getAttribute("data-snack");
      if (snack) {
        setTimeout(function () {
          if (snack === "webinar") toast("Вы записаны на вебинар", "Напомним за час до начала", "check");
          else toast("Вы записаны на консультацию", "20 ноября, 15:00 · ссылка придёт на почту", "check");
        }, 300);
      }
      return;
    }

    /* 3. назад */
    if (t.closest("[data-ac-back]")) {
      e.preventDefault();
      back();
      return;
    }

    /* 4. закрытие диалога */
    if (t.closest("[data-ac-close]")) {
      e.preventDefault();
      closeOverlays();
      return;
    }

    /* 5. подписка на «скоро» */
    var sub = t.closest("[data-subscribe]");
    if (sub) {
      e.preventDefault();
      var label = sub.getAttribute("data-ac-track") || "section";
      track("fake_door_subscribe:" + label.replace("fake_door_subscribe", "").toLowerCase());
      sub.disabled = true;
      sub.innerHTML = '<span class="ac-icon"></span>Подписаны';
      var ic = sub.querySelector(".ac-icon");
      if (ic) ic.innerHTML = iconSVG("check");
      toast("Подписка включена", "Сообщим, когда раздел заработает", "check");
      return;
    }

    /* 6. отправка форм */
    var submit = t.closest("[data-ac-submit]");
    if (submit) {
      e.preventDefault();
      var form = submit.closest("[data-ac-form]");
      if (!validateForm(form)) { track("form_error", { screen: current }); return; }
      doSend(submit);
      return;
    }
    if (t.closest("[data-send]")) {
      e.preventDefault();
      doSend(t.closest("[data-send]"));
      return;
    }

    /* 7. выбор варианта */
    var opt = t.closest(".ac-option, .ac-tile");
    if (opt) {
      var group = opt.closest("[data-ac-option-group]");
      if (group) {
        var multi = group.getAttribute("data-ac-option-group") === "multi" || group.getAttribute("role") === "group" || !!group.querySelector('[role="checkbox"]');
        if (multi) {
          opt.classList.toggle("is-selected");
          opt.setAttribute("aria-checked", opt.classList.contains("is-selected") ? "true" : "false");
        } else {
          group.querySelectorAll(".ac-option,.ac-tile").forEach(function (o) {
            o.classList.remove("is-selected");
            o.setAttribute("aria-checked", "false");
          });
          opt.classList.add("is-selected");
          opt.setAttribute("aria-checked", "true");
        }
        var scr = opt.closest("[data-ac-screen]");
        syncQuiz(scr);
        syncPsy(scr);
        if (scr && scr.dataset.acScreen === "psy-5") {
          var more = scr.querySelector("[data-psy-more]");
          var first = scr.querySelector('[role="radiogroup"] .is-selected');
          if (more) more.hidden = !(first && first.textContent.trim().indexOf("Да") === 0);
        }
        track("quiz_answer", { screen: current, value: opt.textContent.replace(/\s+/g, " ").trim().slice(0, 80) });
      }
      return;
    }

    /* 8. чипсы-фильтры */
    var chip = t.closest(".ac-chip");
    if (chip) {
      e.preventDefault();
      var wrap = chip.closest(".ac-chips");
      if (wrap) wrap.querySelectorAll(".ac-chip").forEach(function (c) { c.classList.remove("is-selected"); c.removeAttribute("aria-pressed"); });
      chip.classList.add("is-selected");
      chip.setAttribute("aria-pressed", "true");
      track("consult_filter", { value: chip.textContent.trim() });
      return;
    }

    /* 9. чипсы/кнопка «Записаться» в календаре */
    var calDay = t.closest(".ac-cal__day");
    if (calDay && calDay.closest("#calendar")) {
      e.preventDefault();
      Array.prototype.forEach.call(device.querySelectorAll(".ac-cal__day"), function (d) { d.classList.remove("is-selected"); });
      calDay.classList.add("is-selected");
      return;
    }

    /* 10. поиск */
    var search = t.closest("[data-records-search]");
    if (search) { /* обрабатывается на input */ }

    /* 11. кнопки «Записаться» на сервисе консультаций без перехода */
    var book = t.closest('button[data-ac-track="consult_book"]');
    if (book && !book.hasAttribute("data-ac-goto")) {
      e.preventDefault();
      go("consult-booked");
      setTimeout(function () { toast("Вы записаны на консультацию", "20 ноября, 15:00 · ссылка придёт на почту", "check"); }, 250);
      return;
    }

    /* 12. панель навигации приложения */
    var nav = t.closest(".ac-navbar__item");
    if (nav && !nav.hasAttribute("data-ac-goto")) {
      e.preventDefault();
      var label = (nav.textContent || "").trim();
      if (label === "Главная") go("home");
      else if (label === "Обучение") go("learning");
      else if (label === "Вебинары") go("calendar");
      else if (label === "Меню") go("menu");
      else toast("Этот раздел в демо не открыт", "Доступен только Центр развития карьеры", "info");
      return;
    }

    /* 13. пункты бокового меню */
    var item = t.closest(".ac-drawer__item");
    if (item) {
      var hasGoto = item.hasAttribute("data-ac-goto");
      var txt = item.textContent || "";
      if (!hasGoto) {
        e.preventDefault();
        if (txt.indexOf("Сервис консультаций") !== -1) go("consult");
        else if (txt.indexOf("Календарь вебинаров") !== -1) go("calendar");
        else if (txt.indexOf("Учебный план") !== -1) go("learning");
        else toast("Этот экран в демо не открыт", "Доступен только Центр развития карьеры", "info");
      }
    }
  });

  /* ввод в поле 3 и психологический шаг */
  device.addEventListener("input", function (e) {
    var t = e.target;
    if (t.matches("[data-q3-input]")) {
      var scr = t.closest("[data-ac-screen]");
      syncQuiz(scr);
    }
    if (t.matches("textarea") || t.matches("select") || t.matches('input[type="text"]')) {
      var scr2 = t.closest("[data-ac-screen]");
      if (scr2 && (scr2.dataset.acScreen === "psy-3" || scr2.dataset.acScreen === "psy-4" || scr2.dataset.acScreen === "psy-6" || scr2.dataset.acScreen === "psy-5")) {
        syncPsy(scr2);
      }
    }
  });

  /* клавиша Escape закрывает оверлеи */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeOverlays();
  });

  /* ---------- кнопки панели ---------- */
  var resetBtn = document.getElementById("proto-reset");
  var exportBtn = document.getElementById("proto-export");
  if (resetBtn) resetBtn.addEventListener("click", function () { location.reload(); });
  if (exportBtn) exportBtn.addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(events, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "crc-events.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  if (netBtn) {
    netBtn.addEventListener("click", function () {
      offline = !offline;
      netBtn.textContent = offline ? "Сеть: нет" : "Сеть: есть";
      netBtn.classList.toggle("is-off", offline);
      track(offline ? "sim_offline" : "sim_online");
    });
  }

  /* ---------- старт ---------- */
  renderList();
  initCalendar();
  initRecords();

  /* вопрос 3: «Далее» включается только после ввода */
  var q3next = byId.q3 && byId.q3.querySelector('[data-ac-goto="q4"]');
  if (q3next) {
    q3next.setAttribute("data-quiz-next", "");
    q3next.disabled = true;
  }
  ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8", "q9", "q10", "q11"].forEach(function (id) {
    syncQuiz(byId[id]);
  });
  ["psy-1", "psy-2", "psy-3", "psy-4", "psy-5", "psy-6", "psy-7"].forEach(function (id) {
    syncPsy(byId[id]);
  });

  screens.forEach(function (s) { s.hidden = s.dataset.acScreen !== "menu"; });
  current = "menu";
  if (listEl) {
    Array.prototype.forEach.call(listEl.children, function (b) {
      b.classList.toggle("is-current", b.dataset.target === "menu");
    });
  }
  track("screen_view", { screen: "menu" });
  track("app_start");
})();
