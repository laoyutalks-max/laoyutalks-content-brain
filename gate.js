/* =========================================================
   LAOYU optional sign-up ("Get new free tools by email")
   LAOYUTALKS 5.0: tool first. The tool is open as soon as the page
   loads; the sign-up is an optional card placed after the tool.
   Details go to the same Google Sheet recorder as the chatbot
   (Leads tab), only when the visitor presses Subscribe.

   Usage on a page:
     <div class="gate" data-resource="Checklist name"></div>
     <div class="gated" hidden> ...content... </div>
   ========================================================= */

(function () {

  var KEY = "laoyuResources";

  function zh() { return document.documentElement.getAttribute("data-lang") === "zh"; }

  var T = {
    title: ["Get new free tools by email", "订阅新的免费工具"],
    sub: ["Optional. This tool is free and already open. Leave your name and email to hear when LAOYU publishes a new one.", "选填。本工具免费且已打开。留下姓名和邮箱，老鱼发布新工具时通知你。"],
    name: ["Your name", "你的名字"],
    email: ["Work or personal email", "工作或个人邮箱"],
    role: ["Your role (optional)", "你的职位（选填）"],
    roles: [["Supervisor / Team lead", "主管 / 组长"], ["Engineer", "工程师"], ["Manager", "经理"], ["Planner / QA / other", "计划 / 质量 / 其他"]],
    btn: ["Subscribe", "订阅"],
    privacy: ["Your details are only used for LAOYU resources and updates. No spam, unsubscribe any time. ", "你的信息只用于老鱼的资源与更新。不发垃圾邮件，可随时退订。"],
    privacyLink: ["Privacy policy", "隐私政策"],
    badEmail: ["Please enter a valid email address.", "请输入有效的邮箱地址。"],
    typo: ["Did you mean {s}?", "你是不是要输入 {s}？"],
    useIt: ["Yes, use it", "是，使用这个"],
    disposable: ["Temporary or test email addresses can't be used. Please use your work or personal email.", "不能使用临时或测试邮箱。请使用你的工作或个人邮箱。"],
    noMail: ["This email domain can't receive mail. Please check the spelling.", "这个邮箱域名无法收信，请检查拼写。"],
    checking: ["Checking…", "正在检查…"],
    sending: ["Sending…", "正在发送…"],
    notSent: ["We couldn't confirm your sign-up. Please try again, or email laoyutalks@gmail.com.", "无法确认订阅是否成功。请再试一次，或发邮件至 laoyutalks@gmail.com。"],
    badName: ["Please enter your name.", "请输入你的名字。"],
    done: ["Thanks, {name}! You are on the list.", "谢谢你，{name}！订阅成功。"],
    back: ["You are subscribed, {name}", "你已订阅，{name}"],
    backSub: ["LAOYU will email {email} when a new free tool is published.", "老鱼发布新的免费工具时会发邮件到 {email}。"],
    notMe: ["Use a different email", "使用其他邮箱"]
  };
  function t(k) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(T[k][0], T[k][1]) : T[k][zh() ? 1 : 0]; } /* EN+中: both, see i18n.js */

  function unlocked() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function remember(res, name) {
    try { var u = unlocked(); u[res] = { at: Date.now(), name: name }; localStorage.setItem(KEY, JSON.stringify(u)); } catch (e) {}
  }

  var PKEY = "laoyuProfile";
  function profile() { try { return JSON.parse(localStorage.getItem(PKEY) || "null"); } catch (e) { return null; } }
  function keepProfile(p) { try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch (e) {} }
  var full = false;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }

  /* Sends a sign-up to the recorder (see LAOYU_SEND in core.js). */
  var QKEY = "laoyuPendingLeads";
  function queue() { try { return JSON.parse(localStorage.getItem(QKEY) || "[]"); } catch (e) { return []; } }
  function saveQueue(q) { try { if (q.length) localStorage.setItem(QKEY, JSON.stringify(q.slice(-10))); else localStorage.removeItem(QKEY); } catch (e) {} }
  /* Text starting with = + - @ would run as a formula in Google Sheets; a leading ' keeps it plain text. */
  function cell(v) { return typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }
  function post(data) {
    Object.keys(data).forEach(function (k) { data[k] = cell(data[k]); });
    return window.LAOYU_SEND(data).then(function (r) { return r === "ok"; });
  }
  /* Promise of true only when the recorder confirmed it; the caller tells the visitor otherwise. */
  function send(data) { return post(data); }
  /* Sign-ups left waiting by the chat (chatbot.js): try again, three times at most so a
     sign-up that was saved but not confirmed is not repeated for ever. */
  function flushQueue() {
    var q = queue(); if (!q.length) return;
    saveQueue([]);
    q.forEach(function (d) {
      var tries = (d.tries || 0) + 1; delete d.tries;
      post(d).then(function (ok) { if (ok || tries >= 3) return; d.tries = tries; var w = queue(); w.push(d); saveQueue(w); });
    });
  }

  /* 5.0: the tool is always open. Shows every .gated part and marks the page unlocked
     (other scripts read html.isUnlocked). */
  function openTool() {
    document.querySelectorAll(".gated").forEach(function (el) { el.hidden = false; });
    document.documentElement.classList.add("isUnlocked");
  }

  /* Moves the sign-up card after the last part of the tool, so the tool comes first. */
  function placeAfterTool(gate) {
    var all = document.querySelectorAll(".gated"), last = all[all.length - 1];
    if (!last) return;
    var host = last.parentNode, ref = last.nextSibling;
    if (host.tagName === "MAIN") {   /* full-width sections (Training Matrix): give the card its own section */
      var sec = document.createElement("section");
      sec.className = "section gateSection";
      sec.innerHTML = '<div class="wrap"></div>';
      host.insertBefore(sec, ref);
      host = sec.firstChild; ref = null;
    }
    host.insertBefore(gate, ref);
    var note = document.querySelector(".gateDone");
    if (note) gate.parentNode.insertBefore(note, gate.nextSibling);
  }

  function subscribe(gate, res, p) {
    return send({
      type: "lead",
      name: p.name,
      email: p.email,
      message: "Subscribed from: " + res + " · Role: " + (p.role || "not given") + " · New resources by email: yes",
      page: location.pathname.split("/").pop() || "index.html",
      lang: zh() ? "zh" : "en",
      session: "res-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      hp: ""
    }).then(function (ok) {
    if (!ok) return false;
    if (window.LAOYU_TRACK) window.LAOYU_TRACK("signup", { from: "tool" });
    keepProfile(p);
    remember(res, p.name);
    full = false;
    render(gate);
    var note = document.querySelector(".gateDone");
    if (note) { note.dataset.name = p.name; note.textContent = t("done").split("{name}").join(p.name); note.hidden = false; }
    var h = gate.querySelector("h2"); if (h) { h.tabIndex = -1; h.focus(); }
    return true;
    });
  }

  function render(gate) {
    var res = gate.getAttribute("data-resource");
    var p = profile();
    if (p && p.email && !full) {
      gate.innerHTML =
        '<div class="gateForm gateBack">' +
          "<h2>" + esc(t("back").split("{name}").join(p.name)) + "</h2>" +
          "<p>" + esc(t("backSub")).split("{email}").join("<b>" + esc(p.email) + "</b>") + "</p>" +
          '<button type="button" class="gateSwap" data-swap>' + t("notMe") + "</button>" +
          '<p class="gatePriv">' + t("privacy") + '<a href="privacy.html">' + t("privacyLink") + "</a></p>" +
        "</div>";
      gate.querySelector("[data-swap]").addEventListener("click", function () { full = true; render(gate); var n = gate.querySelector("#gName"); if (n) n.focus(); });
      return;
    }
    gate.innerHTML =
      '<form class="gateForm" novalidate>' +
        "<h2>" + t("title") + "</h2>" +
        "<p>" + t("sub") + "</p>" +
        '<div class="gateFields">' +
          '<label for="gName">' + t("name") + '</label><input id="gName" name="name" autocomplete="name" maxlength="80" required>' +
          '<label for="gEmail">' + t("email") + '</label><input id="gEmail" name="email" type="email" autocomplete="email" maxlength="120" required>' +
          '<label for="gRole">' + t("role") + '</label><select id="gRole" name="role"><option value=""></option>' +
            T.roles.map(function (r) { return '<option value="' + esc(r[0]) + '">' + esc(window.LAOYU_I18N && LAOYU_I18N.pick ? LAOYU_I18N.pick(r[0], r[1]) : r[zh() ? 1 : 0]) + "</option>"; }).join("") +
          "</select>" +
          '<input class="gateHp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        "</div>" +
        '<p class="gateErr" role="alert" hidden></p>' +
        '<button type="submit" class="btn orange">' + t("btn") + "</button>" +
        '<p class="gatePriv">' + t("privacy") + '<a href="privacy.html">' + t("privacyLink") + "</a></p>" +
      "</form>";
    gate.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target, err = f.querySelector(".gateErr");
      var name = f.name.value.trim(), email = f.email.value.trim().toLowerCase();
      var btn = f.querySelector("button[type=submit]");
      function fail(msg) { err.textContent = msg; err.hidden = false; f.email.focus(); btn.disabled = false; btn.innerHTML = t("btn"); }
      if (f.website.value) return;
      if (!name) { err.textContent = t("badName"); err.hidden = false; f.name.focus(); return; }
      var EC = window.LAOYU_EMAIL;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail(t("badEmail"));
      var fix = EC ? EC.typoFix(email) : null;
      if (fix && f.dataset.keptTypo !== email) {
        err.hidden = false;
        err.innerHTML = esc(t("typo")).split("{s}").join("<b>" + esc(fix) + "</b>") + ' <button type="button" class="gateSwap" data-fix>' + t("useIt") + "</button>";
        err.querySelector("[data-fix]").addEventListener("click", function () { f.email.value = fix; err.hidden = true; f.dataset.keptTypo = ""; });
        f.dataset.keptTypo = email; // pressing UNLOCK again keeps what they typed
        return;
      }
      err.hidden = true;
      btn.disabled = true; btn.textContent = t("checking");
      (EC ? EC.check(email) : Promise.resolve({ ok: true })).then(function (r) {
        if (!r.ok) return fail(t(r.reason === "format" ? "badEmail" : r.reason === "disposable" ? "disposable" : "noMail"));
        var p = { name: name, email: email, role: f.role.value, updates: true };
        btn.textContent = t("sending");
        subscribe(gate, res, p).then(function (ok) { if (!ok) { fail(t("notSent")); btn.focus(); } });
      });
    });
  }

  /* Lets other page scripts (training-matrix.js) record a request through the same recorder. */
  window.LAOYU_GATE = { send: send };

  document.addEventListener("DOMContentLoaded", function () {
    flushQueue();
    var gate = document.querySelector(".gate");
    if (!gate) return;
    openTool();
    placeAfterTool(gate);
    gate.id = gate.id || "signup";
    gate.classList.add("gateCard");
    gate.setAttribute("aria-label", t("title"));
    render(gate);
    document.addEventListener("laoyu:lang", function () {
      render(gate);
      var note = document.querySelector(".gateDone");
      if (note && note.dataset.name) note.textContent = t("done").split("{name}").join(note.dataset.name);
    });
  });

})();
