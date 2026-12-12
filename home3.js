/* =========================================================
   LAOYUTALKS 4.0 — homepage sections built from data
   Popular tools · Manufacturing × AI · cases · learning · subscribe.
   Reads resources-data.js so titles and links stay in one place.
   ========================================================= */
(function () {
  "use strict";
  var D = window.LAOYU_DATA;
  if (!D) return;
  function zh() { return document.documentElement.getAttribute("data-lang") === "zh"; }
  function biPick(en, cn) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(en, cn) : (zh() ? cn : en); } /* EN+中: both, see i18n.js */
  function L(a) { return a ? biPick(a[0], a[1]) : ""; }
  function T(en, cn) { return biPick(en, cn); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function res(id) { return D.resources.filter(function (x) { return x.id === id; })[0]; }
  function profile() { try { return JSON.parse(localStorage.getItem("laoyuProfile") || "null"); } catch (e) { return null; } }

  /* ---------- LAOYUTALKS 4.0 homepage blocks ---------- */
  var POPULAR = ["oee-loss-calculator", "8d-report", "manpower-gap-calculator", "shift-handover", "tool-excel-formula", "training-matrix"];
  var CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.500v13l11-6.500z"/></svg>';
  var DOC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7M9 8h4"/></svg>';

  function cat3(r) { return D.cats3 && D.cats3[r.cat3] ? L(D.cats3[r.cat3].t) : ""; }
  function launch(r) { return r.type === "workflow" ? T("View workflow →", "查看工作流程 →") : r.type === "demo" ? T("Try demo →", "试用演示 →") : T("Launch →", "打开 →"); }
  function toolCard(r) {
    return '<a class="card tCard" href="' + r.url + '"><span class="chips"><span class="chip">' + esc(cat3(r)) + '</span><span class="chip lv">' + esc(L(D.levels[r.level])) + "</span></span>" +
      "<h3>" + esc(L(r.title)) + "</h3><p>" + esc(L(r.desc)) + "</p>" +
      '<span class="tMeta"><span>' + CLOCK + esc(L(r.setup)) + '</span><span class="chip free">' + T("Free", "免费") + "</span></span>" +
      '<span class="tFoot"><span class="kicker">' + esc(L(D.types[r.type])) + '</span><span class="go">' + launch(r) + "</span></span></a>";
  }
  function popular() {
    var box = $("hPopular"); if (!box) return;
    box.innerHTML = POPULAR.map(res).filter(Boolean).map(toolCard).join("");
  }

  /* Manufacturing × AI: six areas, each linked to an assistant and a library category */
  var AREAS = [
    { ico: '<path d="M3 21V9l6 4V9l6 4V4h5v17z"/><path d="M8 17h2M14 17h2"/>', a: "manufacturing", c: "production",
      t: ["Production management", "生产管理"], d: ["Plan the shift, track output and react to gaps early.", "规划班次、跟踪产量，及早应对差距。"],
      u: [["Turn shift numbers into a daily report", "把班次数据变成日报"], ["Spot lines falling behind plan", "发现落后于计划的产线"]] },
    { ico: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', a: "quality", c: "quality",
      t: ["Quality management", "质量管理"], d: ["Structure investigations and keep corrective actions moving.", "让调查有条理，让纠正措施持续推进。"],
      u: [["Draft a problem statement and 5 Why", "起草问题描述和 5 个为什么"], ["Plan 8D and CAPA steps", "规划 8D 和 CAPA 步骤"]] },
    { ico: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>', a: "manufacturing", c: "production",
      t: ["Manufacturing engineering", "制造工程"], d: ["Find losses, shorten changeovers and standardise work.", "找出损失、缩短换线时间、标准化作业。"],
      u: [["Break OEE into its losses", "把 OEE 拆成各项损失"], ["Review a procedure for missing steps", "检查作业程序是否漏步骤"]] },
    { ico: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18.5 15c1.7.9 2.7 2.6 3 5"/>', a: "management", c: "manpower",
      t: ["Workforce management", "人员管理"], d: ["Cover absences with qualified people and grow skills.", "用合格人员补位缺勤，培养团队技能。"],
      u: [["Balance manpower across lines", "平衡各产线人力"], ["Track certifications and expiries", "跟踪资格认证和到期"]] },
    { ico: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>', a: "data", c: "analytics",
      t: ["Data analytics", "数据分析"], d: ["Get the formula, the KPI and the right chart for your data.", "为你的数据找到合适的公式、KPI 和图表。"],
      u: [["Write SUMIFS and XLOOKUP formulas", "编写 SUMIFS 和 XLOOKUP 公式"], ["Design a KPI dashboard", "设计 KPI 看板"]] },
    { ico: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4h-4"/>', a: "quality", c: "automation",
      t: ["Continuous improvement", "持续改善"], d: ["Make improvements stick and automate the repetitive parts.", "让改善成果持续，把重复部分自动化。"],
      u: [["Stop repeat mistakes with stronger controls", "用更强的控制防止重复错误"], ["Automate follow-up reminders", "自动发送跟进提醒"]] }
  ];
  function areas() {
    var box = $("hAreas"); if (!box) return;
    box.innerHTML = AREAS.map(function (x) {
      return '<div class="card area"><span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + x.ico + "</svg></span><h3>" + esc(L(x.t)) + "</h3><p>" + esc(L(x.d)) + "</p>" +
        '<ul class="uses">' + x.u.map(function (u) { return "<li>" + esc(L(u)) + "</li>"; }).join("") + "</ul>" +
        '<span class="links4"><a class="lk" href="ai-lab.html?a=' + x.a + '">' + T("Ask the assistant →", "问助手 →") + '</a><a class="lk" href="resources.html#c-' + x.c + '">' + T("Tools →", "工具 →") + "</a></span></div>";
    }).join("");
  }

  /* Problems we solve (3.0 section, restored in 4.1): each tile runs the Smart Resource Finder on that problem */
  var PROBLEMS = [
    { ico: AREAS[0].ico, t: ["Manufacturing & Production", "制造与生产"], p: ["Downtime keeps eating into output", "停机不断吞掉产量"], q: ["Our downtime is too high", "我们的停机太多"] },
    { ico: AREAS[1].ico, t: ["Quality & Problem Solving", "质量与问题解决"], p: ["The same defect keeps coming back", "同样的缺陷反复出现"], q: ["The same defect keeps coming back", "同样的缺陷反复出现"] },
    { ico: AREAS[3].ico, t: ["Management & Leadership", "管理与领导力"], p: ["Not enough people for the plan", "人手跟不上计划"], q: ["I want to improve manpower utilization", "我想提高人力利用率"] },
    { ico: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', t: ["Workplace Productivity", "职场效率"], p: ["Information gets lost at shift handover", "交接班时信息丢失"], q: ["Shift handover loses information", "交接班信息丢失"] },
    { ico: AREAS[4].ico, t: ["Data & Reporting", "数据与报表"], p: ["Daily reports take too long", "写日报太花时间"], q: ["Daily reports take too long", "写日报太花时间"] },
    { ico: '<rect x="3" y="4" width="6" height="5" rx="1"/><rect x="15" y="15" width="6" height="5" rx="1"/><path d="M9 6.5h4a3 3 0 0 1 3 3V15"/>', t: ["AI & Automation", "AI 与自动化"], p: ["A manual task eats hours every week", "一个手工任务每周耗掉好几个小时"], q: ["I want to automate a manual task", "我想把一个手工任务自动化"] }
  ];
  function problems() {
    var box = $("hProblems"); if (!box) return;
    /* 12.0: the eight Finder 2.0 problem areas; each tile opens the finder on that area */
    var F = window.LAOYU_FINDER;
    if (F && F.problems) {
      box.innerHTML = F.problems.map(function (x) {
        return '<a class="card tile prob" href="resources.html?problem=' + x.id + '#finder"><span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + x.ico + "</svg></span>" +
          "<div><h3>" + esc(L(x.t)) + "</h3><p>" + esc(L(x.d)) + '</p><span class="go">' + T("Find tools →", "查找工具 →") + "</span></div></a>";
      }).join("");
      return;
    }
    box.innerHTML = PROBLEMS.map(function (x) {
      var q = zh() ? x.q[1] : x.q[0];
      return '<a class="card tile prob" href="resources.html?find=' + encodeURIComponent(q) + '"><span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + x.ico + "</svg></span>" +
        "<div><h3>" + esc(L(x.t)) + "</h3><p>" + esc(L(x.p)) + '</p><span class="go">' + T("Find tools →", "查找工具 →") + "</span></div></a>";
    }).join("");
  }

  /* ASK LAOYU: example questions (fixed text, safe in the address) and the quick-ask form */
  var ASK_EX = [
    { a: "manufacturing", n: ["Manufacturing AI", "制造 AI"], q: ["Line 3 output is 15% below target this week. Where do I start?", "3 号线这周产量比目标低 15%，我该从哪里入手？"] },
    { a: "quality", n: ["Quality AI", "质量 AI"], q: ["A customer complained about a wrong label. What do I do in the first 24 hours?", "客户投诉标签贴错了，前 24 小时我该做什么？"] },
    { a: "management", n: ["Management AI", "管理 AI"], q: ["I'm short of three operators tonight. How do I cover the line?", "今晚少了三个操作员，产线怎么安排？"] },
    { a: "data", n: ["Data AI", "数据 AI"], q: ["Which formula totals yesterday's output for one line?", "哪个公式能汇总某条产线昨天的产量？"] }
  ];
  function askEx() {
    var box = $("hAskEx"); if (!box) return;
    box.setAttribute("aria-label", T("Example questions", "示例问题"));
    box.innerHTML = ASK_EX.map(function (x) {
      var q = zh() ? x.q[1] : x.q[0];
      return '<li><a class="card" href="ai-lab.html?a=' + x.a + "&amp;q=" + encodeURIComponent(q) + '"><span class="kicker">' + esc(L(x.n)) + "</span><b>“" + esc(q) + "”</b>" +
        '<span class="go">' + T("Ask this →", "问这个 →") + "</span></a></li>";
    }).join("");
    var inp = $("hAskIn"); if (inp) inp.placeholder = T("e.g. Our changeover takes 90 minutes. How do I cut it?", "例如：我们换线要 90 分钟，怎么缩短？");
  }
  /* A typed question goes to the AI Lab through sessionStorage, not the address, so it never reaches a server log */
  function askSubmit(e) {
    e.preventDefault();
    var inp = $("hAskIn"), err = $("hAskErr"), v = (inp.value || "").trim();
    var pick = document.querySelector('input[name="hAsst"]:checked'), a = pick ? pick.value : "manufacturing";
    if (!v) { err.textContent = T("Type your question first.", "请先输入你的问题。"); err.hidden = false; inp.focus(); return; }
    err.hidden = true;
    try { sessionStorage.setItem("laoyuAskDraft", v.slice(0, 1000)); } catch (x) { /* storage blocked: the AI Lab opens with an empty box */ }
    location.href = "ai-lab.html?a=" + a;
  }

  function cases() {
    var box = $("hCases"), C = window.LAOYU_CASES; if (!box || !C) return;
    box.innerHTML = C.items.slice(0, 6).map(function (c) {
      return '<a class="card caseCard" href="case-studies.html#' + c.id + '"><span class="chips"><span class="chip">' + esc(L(C.areas[c.area])) + '</span><span class="chip a">' + T("Illustrative", "示例") + "</span></span>" +
        "<h3>" + esc(L(c.title)) + "</h3><p>" + esc(L(c.summary)) + '</p><span class="go">' + T("Read the case →", "阅读案例 →") + "</span></a>";
    }).join("");
  }

  function learnCard(x, Lr) {
    var vid = x.kind === "video";
    return '<a class="card learnCard" href="' + x.url + '"' + (vid ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" +
      '<span class="kind' + (vid ? "" : " g") + '">' + (vid ? PLAY + T("Video", "视频") : DOC + T("Guide", "指南")) + " · " + esc(L(Lr.cats[x.cat].t)) + "</span>" +
      "<h3>" + esc(L(x.title)) + "</h3>" + (x.desc ? "<p>" + esc(L(x.desc)) + "</p>" : "") +
      '<span class="tMeta"><span>' + CLOCK + esc(L(x.time)) + "</span><span>" + esc(L(D.levels[x.level])) + "</span></span>" +
      '<span class="go">' + (vid ? T("Watch on TikTok ↗", "在 TikTok 观看 ↗") : T("Read the guide →", "阅读指南 →")) + "</span></a>";
  }
  function learn() {
    var box = $("hLearn"), Lr = window.LAOYU_LEARN; if (!box || !Lr) return;
    /* newest two guides and the newest video */
    var g = Lr.items.filter(function (x) { return x.kind === "guide"; }).slice(0, 2);
    var v = Lr.items.filter(function (x) { return x.kind === "video"; }).slice(0, 1);
    box.innerHTML = g.concat(v).map(function (x) { return learnCard(x, Lr); }).join("");
  }
  function counts() {
    document.querySelectorAll("[data-n-tools]").forEach(function (el) { el.textContent = D.resources.length; });
  }
  window.LAOYU_HOME = { toolCard: toolCard, learnCard: learnCard };

  /* ---------- Subscribe: email me when a new free resource is released ---------- */
  var SUB_KEY = "laoyuCommunityNotify";
  var sending = false, subError = "", subDraft = "";

  function subscribed() { try { return localStorage.getItem(SUB_KEY) === "1"; } catch (e) { return false; } }

  function subscribe() {
    var box = $("hSubscribe"); if (!box) return;
    var p = profile(), html;
    if (subscribed()) {
      html = '<p class="subMsg ok" role="status">✓ ' + T("You're on the list. We'll email you when a new free resource is released.", "已登记。有新的免费资源时会邮件通知你。") + "</p>";
    } else if (p && p.email) {
      html = '<div class="subForm"><button type="button" class="btn pri" data-sub-known' + (sending ? " disabled" : "") + ">" + (sending ? T("Sending…", "正在发送…") : T("Notify me", "通知我")) + "</button></div>" +
        '<p class="fine">' + T("We'll email ", "我们会发到 ") + "<b>" + esc(p.email) + "</b></p>";
    } else {
      html = '<form class="subForm" novalidate><label class="sr" for="subEmail">' + T("Email address", "邮箱地址") + "</label>" +
        '<input id="subEmail" type="email" autocomplete="email" maxlength="120" placeholder="' + T("Your email", "你的邮箱") + '" value="' + esc(subDraft) + '"' + (sending ? " disabled" : "") + ">" +
        '<button type="submit" class="btn pri"' + (sending ? " disabled" : "") + ">" + (sending ? T("Sending…", "正在发送…") : T("Notify me", "通知我")) + "</button></form>";
    }
    if (subError && !subscribed()) html += '<p class="subMsg err" role="alert">' + esc(subError) + "</p>";
    if (!subscribed()) html += '<p class="fine">' + T("Only used for LAOYU resource updates. Unsubscribe any time. ", "只用于老鱼的资源更新通知，可随时退订。") +
      '<a href="privacy.html">' + T("Privacy policy", "隐私政策") + "</a></p>";
    box.innerHTML = html;
  }

  function send(email, name) {
    if (sending) return;
    sending = true; subError = ""; subDraft = email; subscribe();
    window.LAOYU_SEND({ type: "lead", name: name || "(Community)", email: email, message: "Community: notify me of new free resources", page: (location.pathname.split("/").pop() || "index.html"), lang: zh() ? "zh" : "en", session: "community-" + Date.now().toString(36), hp: "" }).then(function (res) {
      var ok = res === "ok";
      sending = false;
      if (ok) { try { localStorage.setItem(SUB_KEY, "1"); } catch (e) {} subDraft = ""; if (window.LAOYU_TRACK) window.LAOYU_TRACK("signup", { from: "community" }); }
      else subError = T("We couldn't confirm your sign-up. Please try again, or email laoyutalks@gmail.com.", "无法确认订阅是否成功。请再试一次，或发邮件至 laoyutalks@gmail.com。");
      subscribe();
      if (!ok) { var i = $("subEmail"); if (i) i.focus(); }
    });
  }

  function fail(msg, email) { subError = msg; subDraft = email; subscribe(); var i = $("subEmail"); if (i) i.focus(); }

  function all() { popular(); askEx(); problems(); areas(); cases(); learn(); counts(); subscribe(); }

  document.addEventListener("DOMContentLoaded", function () {
    var af = $("hAskForm");
    if (af) {
      af.addEventListener("submit", askSubmit);
      $("hAskIn").addEventListener("input", function () { $("hAskErr").hidden = true; });
    }
    var box = $("hSubscribe");
    if (box) {
      var kept = "";
      box.addEventListener("click", function (e) {
        if (e.target.closest("[data-sub-known]")) { var p = profile(); if (p && p.email) send(p.email, p.name); }
      });
      box.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = ($("subEmail").value || "").trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return fail(T("Please enter a valid email address.", "请输入有效的邮箱地址。"), v);
        var EC = window.LAOYU_EMAIL, fix = EC ? EC.typoFix(v) : null;
        if (fix && kept !== v) { kept = v; return fail(T("Did you mean " + fix + "? Press Notify me again to keep what you typed.", "你是不是想输入 " + fix + "？再点一次“通知我”可保留原输入。"), v); }
        if (!EC) return send(v);
        if (sending) return;
        /* show progress and clear any old error while the address is checked */
        sending = true; subError = ""; subDraft = v; subscribe();
        var go = function (ok) {
          sending = false;
          if (ok) send(v); else fail(T("Please use a work or personal email that can receive mail.", "请使用能正常收信的工作或个人邮箱。"), v);
        };
        EC.check(v).then(function (r) { go(r.ok); }, function () { go(true); }); /* check unavailable: the recorder repeats it */
      });
    }
    document.addEventListener("laoyu:lang", function () { var i = $("subEmail"); if (i) subDraft = i.value; subError = ""; all(); });
    all();
  });
})();
