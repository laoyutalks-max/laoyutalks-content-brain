/* =========================================================
   LAOYUTALKS RESOURCES 6.0 — Resource & Solution Centre
   Builds the Resources page from resources-data.js,
   workflows-data.js and smart-finder.js:
     hero statistics and resource map, Smart Resource Finder
     results, featured cards, the library (search, nine filters,
     sorting, active-filter chips, empty state), the preview
     dialog, solution paths and templates & workflows.
   Nothing here is typed in by hand: every count comes from
   the data. Favourites and recently opened live in me.js.
   Shareable links (kept from 3.0–5.0): #c-quality, #cat-solve,
   #type-demo, #level-beginner, #lang-zh, #access-open,
   #q-downtime, #problem-*, #path-solve; new: #ind-mfg,
   #price-free, #signup-none. ?find=… runs the finder.
   ========================================================= */
(function () {
  "use strict";
  var D = window.LAOYU_DATA;
  if (!D) return;

  /* ---------- helpers ---------- */
  function zh() { return document.documentElement.getAttribute("data-lang") === "zh"; }
  function T(en, cn) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(en, cn) : (zh() ? cn : en); }
  function L(a) { return a ? T(a[0], a[1]) : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s) { return document.querySelector(s); }
  var BY = {};
  D.resources.forEach(function (r) { BY[r.id] = r; });
  function byId(id) { return BY[id]; }
  function date(s) {
    if (!s) return "";
    var d = new Date(s + "T00:00:00");
    if (isNaN(d)) return "";
    if (zh()) return d.getFullYear() + " 年 " + (d.getMonth() + 1) + " 月 " + d.getDate() + " 日";
    return d.getDate() + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()] + " " + d.getFullYear();
  }
  function ico(r, cls) { var c = D.cats3[r.cat3]; return '<span class="' + (cls || "r3Ico") + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + (c ? c.ico : "") + "</svg></span>"; }
  /* first published, from git history (resources-data.js); older copies fall back to the record's own date */
  function added(r) { return (D.added && D.added[r.id]) || r.updated || ""; }
  function catName(r) { return D.cats3[r.cat3] ? L(D.cats3[r.cat3].t) : ""; }
  /* minutes to get going, read from the English setup text: "3 min", "About 1 hour", "Half a day", "1 to 2 days" */
  function mins(r) {
    var t = (r.setup && r.setup[0] || "").toLowerCase(), n = parseFloat((t.match(/[\d.]+/) || [])[0]);
    if (/half a day/.test(t)) return 240;
    if (/day/.test(t) && !/a day$/.test(t)) return (n || 1) * 480;
    if (/hour/.test(t)) return (n || 1) * 60;
    return n || 30;
  }
  function dur(m) {
    if (m < 60) return T("about " + m + " min", "约 " + m + " 分钟");
    var h = Math.round(m / 30) / 2;
    return T("about " + h + (h === 1 ? " hour" : " hours"), "约 " + h + " 小时");
  }
  /* how a resource is used: a file you keep, a browser tool, an AI assistant or a step-by-step guide */
  function kind(r) {
    if (r.type === "workflow") return "guide";
    if (r.type === "aitool" || r.type === "demo" || r.type === "prompts") return "assistant";
    if (r.formats.some(function (f) { return f === "xlsx" || f === "csv" || f === "pdf"; })) return "download";
    return "browser";
  }
  var KINDS = {
    download: { t: ["Downloadable templates", "可下载模板"], d: ["Files you keep: Excel, CSV or print-to-PDF.", "可保存的文件：Excel、CSV 或打印为 PDF。"], ico: '<path d="M12 4v11m0 0-4-4m4 4 4-4"/><path d="M5 19h14"/>' },
    browser: { t: ["Browser-based tools", "浏览器工具"], d: ["Calculators and worksheets that run in the page.", "在网页中运行的计算器和工作表。"], ico: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><circle cx="6.5" cy="6.5" r=".6"/>' },
    assistant: { t: ["AI assistants", "AI 助手"], d: ["Simulated AI and ready prompts for real AI.", "模拟 AI，以及可用于真实 AI 的提示词。"], ico: '<path d="M12 3v3M5 9h14v10H5z"/><circle cx="9" cy="14" r="1.2"/><circle cx="15" cy="14" r="1.2"/>' },
    guide: { t: ["Automation workflows", "自动化工作流程"], d: ["Workflows you build in your own software.", "在你自己的软件中搭建的工作流程。"], ico: '<path d="M6 4h9l3 3v13H6z"/><path d="M9 10h6M9 14h6M9 18h4"/>' }
  };
  /* the brief's own examples come first in each group (all real resources) */
  var PIN = ["production-kpi-dashboard", "manpower-gap-calculator", "training-matrix", "wf-appsheet-6s", "supervisor-daily-planner", "fishbone-5why", "ai-prompt-pack"];
  function accessLine(r) {
    return [L(D.prices[r.price] || D.prices.free), L(D.signups[r.signup] || D.signups.none), L(D.access[r.access])].join(" · ");
  }
  function openLabel(r) { return r.type === "demo" ? T("Try demo", "试用演示") : r.type === "aitool" ? T("Open tool", "打开工具") : r.type === "workflow" ? T("View workflow", "查看工作流程") : T("Open resource", "打开资源"); }
  function aiBadge(r) {
    if (!r.ai) return "";
    var t = r.type === "demo" || r.sim ? T("Simulated AI", "模拟 AI") : r.type === "workflow" ? T("Uses AI", "使用 AI") : T("AI prompt included", "含 AI 提示词");
    return '<span class="r3Chip ai">' + t + "</span>";
  }
  function saveBtn(r) { return r.url.indexOf("#") > -1 ? "" : '<button type="button" class="meSave sm" data-save="' + esc(r.url) + '" data-save-title="' + esc(L(r.title)) + '"></button>'; }
  function prevBtn(r, cls) { return '<button type="button" class="btn ' + (cls || "ghost") + '" data-prev="' + r.id + '" aria-haspopup="dialog">' + T("Preview", "预览") + '<span class="sr"> ' + esc(L(r.title)) + "</span></button>"; }
  function openBtn(r) { return '<a class="btn pri" href="' + r.url + '">' + openLabel(r) + '<span class="sr"> ' + esc(L(r.title)) + "</span></a>"; }
  function chips(r) {
    return '<span class="r3Chip">' + esc(catName(r)) + '</span><span class="r3Chip lv-' + r.level + '">' + esc(L(D.levels[r.level])) + "</span>" + aiBadge(r);
  }

  /* ---------- search text: name, description, problem, use case ---------- */
  var F = window.LAOYU_FINDER;
  var USE = {}; /* words people use for a need → resources the finder recommends for it */
  if (F && F.intents) F.intents.forEach(function (it) { it.rec.forEach(function (id) { USE[id] = (USE[id] || []).concat(it.w, it.label || []); }); });
  function both(a) { return a ? a.join(" ") : ""; }
  var HAY = {};
  D.resources.forEach(function (r) {
    var k = r.kit || {};
    HAY[r.id] = {
      title: both(r.title).toLowerCase() + " " + r.id.replace(/-/g, " "),
      prob: both(r.problem).toLowerCase(),
      body: [both(r.desc), both(k.who), (k.inc || []).map(both).join(" "), both(r.software), D.cats3[r.cat3] ? both(D.cats3[r.cat3].t) : "", both(D.types[r.type]),
        (r.cats || []).map(function (c) { return D.cats[c] ? both(D.cats[c].t) : ""; }).join(" ")].join(" ").toLowerCase(),
      use: (USE[r.id] || []).join(" ").toLowerCase()
    };
  });
  /* tidy spacing and typos only when the words as typed find nothing (core.js) */
  var fixedFor = null, fixedQ = "";
  function typed(q) {
    if (fixedFor !== q) {
      fixedFor = q; var P = window.LAOYU_SPELL;
      fixedQ = P ? P.query(q, D.resources.map(function (r) { var h = HAY[r.id]; return h.title + " " + h.prob + " " + h.body + " " + h.use; })) : q;
    }
    return fixedQ;
  }
  function words(q) { return typed(q).toLowerCase().split(/[\s,，、]+/).filter(Boolean); }
  /* score: title 6, problem 4, description and contents 2, use case 1 per word; 0 = a word is missing */
  function score(r, q) {
    var h = HAY[r.id], s = 0, ok = true;
    words(q).forEach(function (w) {
      var x = (h.title.indexOf(w) > -1 ? 6 : 0) + (h.prob.indexOf(w) > -1 ? 4 : 0) + (h.body.indexOf(w) > -1 ? 2 : 0) + (h.use.indexOf(w) > -1 ? 1 : 0);
      if (!x) ok = false;
      s += x;
    });
    return ok ? s : 0;
  }

  /* ---------- state ---------- */
  var FILTERS = [ /* key, data map, label */
    ["type", function () { return D.types; }, ["Type", "类型"]],
    ["level", function () { return D.levels; }, ["Difficulty", "难度"]],
    ["ind", function () { return D.inds; }, ["Industry", "行业"]],
    ["lang", function () { return D.langs; }, ["Language", "语言"]],
    ["price", function () { return D.prices; }, ["Free / paid", "免费 / 付费"]],
    ["signup", function () { return D.signups; }, ["Sign-up", "注册"]],
    ["access", function () { return D.access; }, ["What you need", "所需条件"]]
  ];
  var sortPick = "rec", sortUser = false;
  function blank() { return { q: "", c3: "all", goal: "all", type: "all", level: "all", ind: "all", lang: "all", price: "all", signup: "all", access: "all", kind: "all", ai: false, saved: false }; }
  var state = blank();
  function field(r, k) { return k === "ind" || k === "lang" ? r[k] : [r[k]]; }
  function match(r, skip) {
    if (skip !== "c3" && state.c3 !== "all" && r.cat3 !== state.c3) return false;
    if (state.goal !== "all" && (r.cats || []).indexOf(state.goal) < 0) return false;
    for (var i = 0; i < FILTERS.length; i++) {
      var k = FILTERS[i][0];
      if (k !== skip && state[k] !== "all" && field(r, k).indexOf(state[k]) < 0) return false;
    }
    if (skip !== "kindSkip" && state.kind !== "all" && kind(r) !== state.kind) return false;
    if (state.ai && !r.ai) return false;
    if (state.saved && !(window.LAOYU_ME && window.LAOYU_ME.isSaved(r.url))) return false;
    if (state.q && !score(r, state.q)) return false;
    return true;
  }
  function active() { return !!(state.q || state.ai || state.saved || state.kind !== "all" || state.c3 !== "all" || state.goal !== "all" || FILTERS.some(function (f) { return state[f[0]] !== "all"; })); }

  /* ---------- sorting ---------- */
  var ORDER = {};
  D.resources.forEach(function (r, i) { ORDER[r.id] = i; });
  function rank(r) { var f = (D.featured || []).indexOf(r.id), p = (D.starters || []).indexOf(r.id); return f > -1 ? f : p > -1 ? 10 + p : 100 + ORDER[r.id]; }
  function sortKey() { return !sortUser && state.q ? "rel" : sortPick; }
  function sorted(list) {
    var lv = { beginner: 0, intermediate: 1, advanced: 2 };
    var by = {
      rec: function (a, b) { return rank(a) - rank(b); },
      rel: function (a, b) { return state.q ? score(b, state.q) - score(a, state.q) || rank(a) - rank(b) : rank(a) - rank(b); },
      new: function (a, b) { var x = added(a), y = added(b); return x < y ? 1 : x > y ? -1 : rank(a) - rank(b); },
      az: function (a, b) { return L(a.title).localeCompare(L(b.title), zh() ? "zh-CN" : "en"); },
      quick: function (a, b) { return mins(a) - mins(b) || rank(a) - rank(b); },
      level: function (a, b) { return lv[a.level] - lv[b.level] || rank(a) - rank(b); }
    }[sortKey()] || function () { return 0; };
    return list.slice().sort(by);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!$("#rlGrid")) return;
    var grid = $("#rlGrid"), search = $("#rlSearch"), sortSel = $("#rlSort"), fBox = $("#rlFilters"), fBtn = $("#rlFiltersBtn");

    /* ---------- statistics (always from the data) ---------- */
    function stats() {
      var n = D.resources.length;
      /* the same groups as the "By kind" shortcuts; free and no sign-up are said once, in the line below */
      function nk(k) { return D.resources.filter(function (r) { return kind(r) === k; }).length; }
      function put(sel, v) { document.querySelectorAll(sel).forEach(function (el) { el.textContent = v; }); }
      put("[data-n-all]", n); put("[data-n-browser]", nk("browser")); put("[data-n-assistant]", nk("assistant")); put("[data-n-paths]", D.paths.length);
    }

    /* ---------- hero resource map ---------- */
    function count3(k) { return D.resources.filter(function (r) { return r.cat3 === k; }).length; }
    function heroMap() {
      if (!$("#r3Map")) return; /* the hero map was removed in the distill pass; kept for older copies */
      var keys = Object.keys(D.cats3).filter(count3), max = Math.max.apply(null, keys.map(count3));
      $("#r3Map").innerHTML = keys.map(function (k) {
        var n = count3(k);
        return '<li><button type="button" data-c3="' + k + '" data-jump><span class="r3MapIco" aria-hidden="true"><svg viewBox="0 0 24 24">' + D.cats3[k].ico + "</svg></span>" +
          '<span class="r3MapT">' + esc(L(D.cats3[k].t)) + '</span><span class="r3MapBar" aria-hidden="true"><i style="width:' + Math.round(n / max * 100) + '%"></i></span><b>' + n + "</b></button></li>";
      }).join("");
    }

    /* ---------- featured ---------- */
    function featCard(r, pick) {
      return '<article class="r3Card r3Feat">' +
        '<div class="r3Top">' + ico(r) + '<span class="r3Type">' + esc(L(D.types[r.type])) + "</span>" + (pick ? '<span class="r3Pick">' + T("LAOYU pick", "老鱼推荐") + "</span>" : "") + "</div>" +
        '<h3><a href="' + r.url + '">' + esc(L(r.title)) + "</a></h3>" +
        '<p class="r3Desc">' + esc(L(r.desc)) + "</p>" +
        '<p class="r3Solves"><b>' + T("Solves", "解决") + "</b>" + esc(L(r.problem)) + "</p>" +
        '<div class="r3Chips">' + chips(r) + "</div>" +
        '<p class="r3Access">' + esc(accessLine(r)) + " · ⏱ " + esc(L(r.setup)) + "</p>" +
        '<div class="r3Act">' + prevBtn(r) + openBtn(r) + saveBtn(r) + "</div></article>";
    }
    function featured() {
      if (!$("#rlFeatured")) return; /* Featured block removed: featured tools lead the Library's default order */
      var ids = (D.featured || []).concat((D.starters || []).filter(function (id) { return (D.featured || []).indexOf(id) < 0; })).slice(0, 9);
      $("#rlFeatured").innerHTML = ids.map(byId).filter(Boolean).map(function (r, i) { return featCard(r, i < (D.featured || []).length); }).join("");
    }

    /* ---------- library card ---------- */
    function card(r) {
      return '<article class="r3Card rCard">' +
        '<div class="r3Top">' + ico(r) + '<span class="r3Type">' + esc(L(D.types[r.type])) + "</span>" + saveBtn(r) + "</div>" +
        '<h3><a href="' + r.url + '">' + esc(L(r.title)) + "</a></h3>" +
        '<p class="r3Desc">' + esc(L(r.desc)) + "</p>" +
        '<div class="r3Chips">' + chips(r) + "</div>" +
        '<dl class="r3Meta"><div><dt>' + T("Access", "获取方式") + "</dt><dd>" + esc(accessLine(r)) + "</dd></div>" +
          "<div><dt>" + T("Added", "上线") + "</dt><dd>" + date(added(r)) + "</dd></div></dl>" +
        '<div class="r3Act">' + prevBtn(r) + openBtn(r) + "</div></article>";
    }

    /* ---------- filters ---------- */
    function catsUI() {
      var keys = Object.keys(D.cats3).filter(count3);
      var n = function (k) { return D.resources.filter(function (r) { return (k === "all" || r.cat3 === k) && match(r, "c3"); }).length; };
      $("#rlCat").innerHTML = [["all", ["All categories", "全部分类"]]].concat(keys.map(function (k) { return [k, D.cats3[k].t]; })).map(function (x) {
        var on = state.c3 === x[0], c = n(x[0]);
        return '<button type="button" data-c3="' + x[0] + '" aria-pressed="' + on + '"' + (c || on ? "" : " disabled") + ">" +
          (x[0] !== "all" ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + D.cats3[x[0]].ico + "</svg>" : "") + esc(L(x[1])) + " <small>" + c + "</small></button>";
      }).join("");
    }
    function filtersUI() {
      var html = FILTERS.map(function (f) {
        var k = f[0], map = f[1](), opts = Object.keys(map);
        var cnt = function (v) { return D.resources.filter(function (r) { return field(r, k).indexOf(v) > -1 && match(r, k); }).length; };
        return '<label class="r3Sel"><span>' + esc(L(f[2])) + '</span><select data-f="' + k + '"><option value="all">' + T("All", "全部") + "</option>" +
          opts.map(function (v) { var c = cnt(v); return '<option value="' + v + '"' + (state[k] === v ? " selected" : "") + (c || state[k] === v ? "" : " disabled") + ">" + esc(L(map[v])) + " (" + c + ")</option>"; }).join("") +
          "</select></label>";
      }).join("");
      var savedN = window.LAOYU_ME ? window.LAOYU_ME.load().saved.length : 0;
      html += '<div class="r3Toggles"><button type="button" class="r3Tog" data-tog="ai" aria-pressed="' + state.ai + '">' + T("AI-powered only", "仅看 AI 资源") + "</button>" +
        '<button type="button" class="r3Tog" data-tog="saved" aria-pressed="' + state.saved + '">★ ' + T("Saved only", "仅看已收藏") + " (" + savedN + ")</button></div>";
      fBox.innerHTML = html;
    }
    /* resource-kind shortcuts (replace the old Templates block): toggle one kind on or off */
    function kindsUI() {
      var box = $("#rlKinds"); if (!box) return;
      var n = function (k) { return D.resources.filter(function (r) { return kind(r) === k && match(r, "kindSkip"); }).length; };
      box.innerHTML = '<span class="r3KindsL">' + T("By kind", "按形式") + "</span>" + Object.keys(KINDS).map(function (k) {
        var on = state.kind === k, c = n(k);
        return '<button type="button" data-kind-tog="' + k + '" aria-pressed="' + on + '"' + (c || on ? "" : " disabled") + '><svg viewBox="0 0 24 24" aria-hidden="true">' + KINDS[k].ico + "</svg>" + esc(L(KINDS[k].t)) + " <small>" + c + "</small></button>";
      }).join("");
    }
    function sortUI() {
      var opts = [["rec", T("Recommended", "推荐")], ["rel", T("Most relevant", "最相关")], ["new", T("Recently added", "最近添加")], ["az", T("Alphabetical", "按名称")], ["quick", T("Quickest to use", "最快上手")], ["level", T("Easiest first", "由易到难")]];
      var k = sortKey();
      sortSel.innerHTML = opts.map(function (o) { return '<option value="' + o[0] + '"' + (k === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("");
      $("#rlSortLbl").textContent = T("Sort", "排序");
    }
    function activeUI() {
      var a = [];
      if (state.q) a.push(["q", T("Search: ", "搜索：") + "“" + state.q + "”"]);
      if (state.c3 !== "all") a.push(["c3", L(D.cats3[state.c3].t)]);
      if (state.goal !== "all" && D.cats[state.goal]) a.push(["goal", L(D.cats[state.goal].t)]);
      FILTERS.forEach(function (f) { if (state[f[0]] !== "all") a.push([f[0], L(f[2]) + ": " + L(f[1]()[state[f[0]]])]); });
      if (state.kind !== "all") a.push(["kind", L(KINDS[state.kind].t)]);
      if (state.ai) a.push(["ai", T("AI-powered only", "仅看 AI 资源")]);
      if (state.saved) a.push(["saved", T("Saved only", "仅看已收藏")]);
      $("#rlActive").innerHTML = a.map(function (x) { return '<button type="button" class="r3Rm" data-rm="' + x[0] + '">' + esc(x[1]) + ' <span aria-hidden="true">✕</span><span class="sr"> ' + T("remove this filter", "移除此筛选") + "</span></button>"; }).join("") +
        (a.length ? '<button type="button" class="r3Clear" id="rlClear">' + T("Clear all", "全部清除") + "</button>" : "");
      var nf = a.filter(function (x) { return x[0] !== "q" && x[0] !== "c3"; }).length, fn = $("#rlFN");
      fn.hidden = !nf; fn.textContent = nf;
    }
    function emptyUI(n) {
      var box = $("#rlEmpty");
      box.hidden = n > 0;
      if (n) { box.innerHTML = ""; return; }
      /* suggest removing each active filter, with how many results that would give */
      var tips = [];
      function tryWithout(key, label) {
        var keep = state[key]; state[key] = key === "q" ? "" : key === "ai" || key === "saved" ? false : "all";
        var c = D.resources.filter(function (r) { return match(r); }).length; state[key] = keep;
        if (c) tips.push('<button type="button" class="btn ghost" data-rm="' + key + '">' + esc(label) + " (" + c + ")</button>");
      }
      if (state.q) tryWithout("q", T("Remove the search", "去掉搜索词"));
      if (state.c3 !== "all") tryWithout("c3", T("All categories", "全部分类"));
      FILTERS.forEach(function (f) { if (state[f[0]] !== "all") tryWithout(f[0], T("Any ", "不限") + L(f[2]).toLowerCase()); });
      if (state.kind !== "all") tryWithout("kind", T("All resource kinds", "全部资源形式"));
      if (state.ai) tryWithout("ai", T("Include non-AI resources", "包含非 AI 资源"));
      if (state.saved) tryWithout("saved", T("Include unsaved resources", "包含未收藏资源"));
      box.innerHTML = "<h3>" + T("No resource matches all of that", "没有同时满足这些条件的资源") + "</h3><p>" +
        T("Broaden the search with one of these, or describe the problem in the Smart Finder.", "试试下面的选项放宽条件，或在智能查找中描述你的问题。") + "</p>" +
        '<div class="r3EmptyAct">' + tips.join("") + '<button type="button" class="btn ghost" data-rm="all">' + T("Clear everything", "全部清除") + "</button>" +
        (state.q ? '<button type="button" class="btn pri" data-sf-from-lib>' + T("Ask the Smart Finder", "用智能查找") + "</button>" : "") + "</div>" +
        '<p class="r3Small">' + T("Still missing? ", "还是没有？") + '<a href="mailto:laoyutalks@gmail.com?subject=Resource%20request">' + T("Request this resource", "申请这个资源") + "</a></p>";
    }

    var FIRST = 12, showAll = false;
    function render(fromUser) {
      var list = sorted(D.resources.filter(function (r) { return match(r); }));
      if (fromUser) showAll = false; /* a new search or filter starts short again */
      var cut = !showAll && list.length > FIRST + 3; /* never hide just one to three cards */
      grid.innerHTML = (cut ? list.slice(0, FIRST) : list).map(card).join("");
      var more = $("#rlMore");
      if (more) {
        more.hidden = !cut;
        more.innerHTML = cut ? '<button type="button" class="btn ghost" data-show-all>' + T("Show all " + list.length + " resources", "显示全部 " + list.length + " 个资源") + '</button><span class="r3Small">' + T("Showing " + FIRST + " of " + list.length, "已显示 " + FIRST + " / " + list.length) + "</span>" : "";
      }
      $("#rlCount").innerHTML = "<b>" + list.length + "</b> " + T(list.length === 1 ? "resource" : "resources", "个资源") +
        (active() ? " " + T("of " + D.resources.length, "（共 " + D.resources.length + " 个）") : "");
      emptyUI(list.length);
      catsUI(); kindsUI(); filtersUI(); sortUI(); activeUI();
      if (fromUser) {
        var h = state.c3 !== "all" ? "c-" + state.c3 : state.goal !== "all" ? "cat-" + state.goal : "";
        if (!h) FILTERS.some(function (f) { if (state[f[0]] !== "all") { h = f[0] + "-" + state[f[0]]; return true; } return false; });
        try { history.replaceState(null, "", h ? "#" + h : location.pathname + location.search); } catch (e) {}
      }
    }
    function toLibrary() { var t = document.getElementById("library"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }

    /* ---------- preview dialog ---------- */
    var dlg = $("#rlPrev"), lastTrigger = null, shown = null;
    function pathOf(r) { return D.paths.filter(function (p) { return p.steps.some(function (s) { return s[0] === r.id; }); })[0]; }
    function previewHTML(r) {
      var demo = r.demo ? byId(r.demo) : null, k = r.kit || {}, p = pathOf(r);
      var inc = k.inc ? "<h3>" + T("What you get", "包含内容") + '</h3><ul class="pvInc">' + k.inc.map(function (x) { return "<li>" + esc(L(x)) + "</li>"; }).join("") + "</ul>" : "";
      var who = k.who ? '<p class="pvWho"><b>' + T("For:", "适合：") + "</b> " + esc(L(k.who)) + "</p>" : "";
      var sim = r.sim || r.type === "demo" ? '<p class="pvNote">' + T("Simulated AI: fixed rules in your browser, not a live AI. Nothing you type is sent anywhere.", "模拟 AI：在你的浏览器中按固定规则运行，不是真正的 AI。你输入的内容不会被发送到任何地方。") + "</p>" : "";
      var rel = (r.related || []).map(byId).filter(Boolean);
      var shot = r.noShot ? "" : '<img class="pvShot" src="assets/previews/' + r.id + "-" + (zh() ? "zh" : "en") + '.jpg" alt="' + esc(T("Screenshot of ", "截图：") + L(r.title)) + '" width="680" height="427" loading="lazy">';
      return '<div class="pvHead"><div><div class="r3Chips"><span class="r3Chip">' + esc(L(D.types[r.type])) + "</span>" + chips(r) + "</div>" +
          '<h2 id="rlPrevTitle" tabindex="-1">' + esc(L(r.title)) + "</h2></div>" +
          '<button type="button" class="pvClose" data-prev-close aria-label="' + T("Close preview", "关闭预览") + '">✕</button></div>' +
        '<div class="pvBody">' + shot +
          '<p class="rProb"><b>' + T("Solves:", "解决：") + "</b> " + esc(L(r.problem)) + "</p>" +
          "<p>" + esc(L(r.desc)) + "</p>" + who + inc +
          '<dl class="rMeta">' +
            "<div><dt>" + T("Category", "分类") + "</dt><dd>" + esc(catName(r)) + "</dd></div>" +
            "<div><dt>" + T("Difficulty", "难度") + "</dt><dd>" + esc(L(D.levels[r.level])) + "</dd></div>" +
            "<div><dt>" + T("Industry", "行业") + "</dt><dd>" + r.ind.map(function (x) { return esc(L(D.inds[x])); }).join(" · ") + "</dd></div>" +
            "<div><dt>" + T("Language", "语言") + "</dt><dd>" + r.lang.map(function (x) { return esc(L(D.langs[x])); }).join(" · ") + "</dd></div>" +
            "<div><dt>" + T("Access", "获取方式") + "</dt><dd>" + esc(accessLine(r)) + "</dd></div>" +
            "<div><dt>" + T("Needs", "所需软件") + "</dt><dd>" + esc(L(r.software)) + "</dd></div>" +
            "<div><dt>" + T("Setup time", "上手时间") + "</dt><dd>" + esc(L(r.setup)) + "</dd></div>" +
            "<div><dt>" + T("Added", "上线") + "</dt><dd>" + date(added(r)) + " · v" + esc(r.version) + "</dd></div>" +
          "</dl>" + sim +
          (p ? '<p class="pvPath">' + T("Part of the solution path ", "属于解决路径 ") + '<a href="#path-' + p.id + '" data-prev-close>' + esc(p.n + " " + L(p.t)) + "</a></p>" : "") +
          (rel.length ? "<h3>" + T("Related resources", "相关资源") + '</h3><div class="pvRel">' + rel.map(function (x) {
            return '<button type="button" data-prev="' + x.id + '"><b>' + esc(L(x.title)) + "</b><span>" + esc(L(x.problem)) + "</span></button>";
          }).join("") + "</div>" : "") +
        "</div>" +
        '<div class="pvFoot">' + saveBtn(r) + (demo ? '<a class="btn ghost" href="' + demo.url + '">' + T("Try the demo", "试用演示") + "</a>" : "") +
          '<a class="btn pri" href="' + r.url + '">' + openLabel(r) + " →</a></div>";
    }
    function preview(id, trigger) {
      var r = byId(id);
      if (!r) return;
      if (!dlg || !dlg.showModal) { location.href = r.url; return; }
      if (trigger && !dlg.contains(trigger)) lastTrigger = trigger;
      shown = id;
      dlg.innerHTML = previewHTML(r);
      if (!dlg.open) dlg.showModal();
      var body = dlg.querySelector(".pvBody"); if (body) body.scrollTop = 0;
      var h = dlg.querySelector("#rlPrevTitle"); if (h) h.focus();
    }
    if (dlg) {
      dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest("[data-prev-close]")) dlg.close(); });
      dlg.addEventListener("close", function () {
        shown = null;
        var t = lastTrigger && document.contains(lastTrigger) ? lastTrigger : null;
        if (t && !/^#path-/.test(location.hash)) t.focus();
      });
    }

    /* ---------- solution paths ---------- */
    function paths() {
      $("#rlPaths").innerHTML = D.paths.map(function (p, pi) {
        var steps = p.steps.filter(function (s) { return byId(s[0]); });
        var total = steps.reduce(function (a, s) { return a + mins(byId(s[0])); }, 0), first = mins(byId(steps[0][0]));
        return '<details class="r3Path" id="path-' + p.id + '"' + "><summary>" +
            '<span class="r3PN" aria-hidden="true">' + esc(p.n || String(pi + 1).padStart(2, "0")) + "</span>" +
            '<span class="r3PT"><b>' + esc(L(p.t)) + "</b><small>" + esc(L(p.d)) + "</small></span>" +
            '<span class="r3PM"><span>' + steps.length + " " + T("steps", "步") + "</span><span>⏱ " + T("first result ", "首个成果") + dur(first) + "</span></span>" +
          "</summary>" +
          '<div class="r3PBody">' +
            '<div class="r3PInfo">' +
              (p.aud ? "<h4>" + T("Intended for", "适合人群") + "</h4><p>" + esc(L(p.aud)) + "</p>" : "") +
              (p.ch ? "<h4>" + T("Workplace challenges", "工作难题") + "</h4><ul>" + p.ch.map(function (c) { return "<li>" + esc(L(c)) + "</li>"; }).join("") + "</ul>" : "") +
              (p.out ? "<h4>" + T("Expected outcome", "预期成果") + '</h4><p class="r3POut">' + esc(L(p.out)) + "</p>" : "") +
              '<p class="r3PTime">' + T("Step 1 takes ", "第 1 步需要") + "<b>" + dur(first) + "</b>" + T(". The full path takes ", "。完成整条路径需要") + "<b>" + dur(total) + "</b>" + T(", worked out from each resource's setup time. Do it one step at a time.", "，按每个资源的上手时间计算。可以一步一步来。") + "</p>" +
            "</div>" +
            "<div><h4>" + T("Learning sequence", "学习顺序") + '</h4><ol class="r3PSteps">' + steps.map(function (s, i) {
              var r = byId(s[0]);
              return '<li class="pathStep"><a href="' + r.url + '"><span class="pN">' + (i + 1) + '</span><span class="pT"><b>' + esc(L(r.title)) + "</b><small>" + esc(T(s[1], s[2])) + '</small></span><span class="r3Chip">' + esc(L(D.types[r.type])) + "</span></a></li>";
            }).join("") + "</ol>" +
            '<a class="btn pri r3PGo" href="' + byId(steps[0][0]).url + '">' + T("Start with step 1", "从第 1 步开始") + " →</a></div>" +
          "</div></details>";
      }).join("");
    }
    function openPath(id) {
      if (id === "losses") id = "solve"; /* 4.x path, now part of Manufacturing Problem Solving */
      var el = document.getElementById("path-" + id);
      if (!el) return;
      el.open = true;
      setTimeout(function () { el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 200);
    }

    /* ---------- templates & workflows ---------- */
    function templates() {
      if (!$("#rTpl")) return; /* Templates block removed: the Library's kind shortcuts replace it */
      var groups = {};
      Object.keys(KINDS).forEach(function (k) { groups[k] = []; });
      D.resources.forEach(function (r) { groups[kind(r)].push(r); });
      Object.keys(groups).forEach(function (k) {
        groups[k].sort(function (a, b) {
          var pa = PIN.indexOf(a.id), pb = PIN.indexOf(b.id);
          return (pa < 0 ? 99 : pa) - (pb < 0 ? 99 : pb) || rank(a) - rank(b);
        });
      });
      $("#rTpl").innerHTML = Object.keys(KINDS).map(function (k) {
        var K = KINDS[k], list = groups[k];
        return '<article class="r3TplCol"><header><span class="r3Ico" aria-hidden="true"><svg viewBox="0 0 24 24">' + K.ico + "</svg></span><div><h3>" + esc(L(K.t)) + " <small>" + list.length + "</small></h3><p>" + esc(L(K.d)) + "</p></div></header>" +
          "<ul>" + list.slice(0, 6).map(function (r) {
            var dl = D.files && D.files[r.id]
              ? '<a class="r3Dl" href="' + D.files[r.id][zh() ? 1 : 0] + '" download>' + T("Download .xlsx", "下载 .xlsx") + "</a>" : "";
            var fm = k === "download" ? r.formats.filter(function (f) { return f !== "web"; }).map(function (f) { return L(D.formats[f]); }).join(" · ") : L(r.setup);
            return '<li><a href="' + r.url + '"><b>' + esc(L(r.title)) + "</b><small>" + esc(fm) + "</small></a>" + dl + "</li>";
          }).join("") + "</ul>" +
          (list.length > 6 ? '<button type="button" class="lk" data-kind="' + k + '">' + T("See all " + list.length + " in the library →", "在资源库中查看全部 " + list.length + " 个 →") + "</button>" : "") +
          "</article>";
      }).join("");
    }

    /* ---------- Smart Resource Finder ---------- */
    var fForm = $("#sfForm"), fIn = $("#sfIn"), fOut = $("#sfOut"), lastQ = "";
    var ASKN = { manufacturing: ["Manufacturing AI", "制造 AI"], quality: ["Quality AI", "质量 AI"], management: ["Management AI", "管理 AI"], data: ["Data AI", "数据 AI"] };
    function why(x) {
      var rs = F.reason ? F.reason(x) : null;
      if (rs) {
        var heard = (x.why || []).map(function (w) { return "“" + w + "”"; }).join(T(", ", "、"));
        return L(rs) + (heard ? T(" You mentioned ", " 你提到了 ") + heard + T(".", "。") : "");
      }
      var labs = (x.via || []).map(function (id) { return F.label(id); }).filter(Boolean).map(L);
      var said = (x.why || []).map(function (w) { return "“" + w + "”"; }).join(T(", ", "、"));
      if (labs.length) return T("Recommended for ", "推荐理由：") + labs.slice(0, 2).join(T(" and ", "和")) + (said ? T(". You mentioned ", "。你提到了 ") + said + T(".", "。") : T(".", "。"));
      return said ? T("Its description matches ", "它的描述匹配 ") + said + T(".", "。") : "";
    }
    function finderShow(r) {
      fOut.hidden = false;
      var reset = '<button type="button" class="r3Reset" data-sf-reset>' + T("Reset", "重置") + "</button>";
      if (!r.items.length) {
        fOut.innerHTML = '<div class="r3SfHead"><b>' + T("No close match yet", "暂时没有找到匹配项") + "</b>" + reset + "</div><p class=\"r3SfMsg\">" +
          T("Try describing the problem you see (\"downtime\", \"late reports\") or the result you want, pick an example above, or browse the library.", "换个说法试试，比如你遇到的问题（“停机”“报告太慢”）或想要的结果，也可以点上面的示例或浏览资源库。") +
          '</p><a class="btn ghost" href="#library">' + T("Browse the library", "浏览资源库") + "</a>";
        return;
      }
      var G = window.LAOYU_LEARN, g = r.guide && G ? G.guides.filter(function (x) { return x.id === r.guide; })[0] : null;
      var pa = r.problem && F.problem ? F.problem(r.problem) : null, inList = r.items.map(function (x) { return x.id; });
      fOut.innerHTML = '<div class="r3SfHead"><div><b>' + (pa ? T(pa.t[0] + ": " + r.items.length + " recommended resources", pa.t[1] + "：推荐 " + r.items.length + " 项资源") : T(r.items.length + " recommendations, best match first", r.items.length + " 个推荐，最匹配的排在前面")) + "</b><p>" +
          (r.source === "ai" ? T("Suggested by AI. Check that each one fits.", "由 AI 推荐，请确认每一项是否合适。") : pa ? T("Rule-based: LAOYU's picks for this problem area, best first. Times are estimates.", "规则匹配：老鱼为这个问题领域挑选的资源，最合适的排在前面。时间为估计值。") : T("Rule-based: ranked by how strongly your words match each resource's purpose. Matched in your browser; nothing was sent.", "规则匹配：按你的描述与资源用途的匹配程度排序。在浏览器中完成，没有发送任何内容。")) + "</p></div>" + reset + "</div>" +
        '<ol class="r3SfList">' + r.items.map(function (x, i) {
          var it = byId(x.id);
          return '<li class="r3SfItem sfItem"><span class="r3SfN" aria-hidden="true">' + (i + 1) + "</span><div>" +
            '<div class="r3Top">' + ico(it) + '<span class="r3Type">' + esc(L(D.types[it.type])) + "</span></div>" +
            '<h3><a href="' + it.url + '">' + esc(L(it.title)) + "</a></h3><p class=\"r3Desc\">" + esc(L(it.desc)) + "</p>" +
            '<div class="r3Chips">' + chips(it) + '<span class="r3Chip r3Time" title="' + esc(T("Estimated time", "预计用时")) + '">' + "⏱ " + esc(L(it.setup)) + '<span class="sr"> ' + esc(T("(estimate)", "（估计）")) + "</span>" + '</span><span class="r3Chip">' + esc(accessLine(it)) + "</span></div>" +
            (why(x) ? '<p class="r3Why"><b>' + T("Why this:", "推荐原因：") + "</b> " + esc(why(x)) + "</p>" : "") +
            relLine(x.id, inList) +
            '<div class="r3Act">' + prevBtn(it) + openBtn(it) + "</div></div></li>";
        }).join("") + "</ol>" +
        (pa && F.workflows && F.workflows(pa.id).length ? '<div class="r3SfMore"><a class="lk" href="automation.html?problem=' + pa.id + '#library">' + T("All " + F.workflows(pa.id).length + " automations for this area →", "这个领域的全部 " + F.workflows(pa.id).length + " 个自动化方案 →") + "</a></div>" : "") +
        ((r.assistant || g) ? '<div class="r3SfMore">' + (r.assistant ? '<a class="lk" href="ai-lab.html?a=' + r.assistant + '">' + T("Ask the ", "问") + esc(L(ASKN[r.assistant])) + T(" assistant →", " 助手 →") + "</a>" : "") +
          (g ? '<a class="lk" href="learn.html#guide-' + g.id + '">' + T("Read the guide: ", "阅读指南：") + esc(L(g.title)) + " →</a>" : "") + "</div>" : "");
    }
    function relLine(id, skip) {
      var rel = F.related ? F.related(id, 3, skip) : [];
      if (!rel.length) return "";
      return '<p class="r3Rel"><b>' + T("Related:", "相关：") + "</b> " + rel.map(function (rid) { var o = byId(rid); return '<a href="' + o.url + '">' + esc(L(o.title)) + "</a>"; }).join(T(" · ", " · ")) + "</p>";
    }
    /* Finder 2.0: the eight problem areas */
    var lastP = "";
    function areasUI() {
      var box = $("#sfCats"); if (!box || !F || !F.problems) return;
      box.setAttribute("aria-label", T("Problem areas", "问题领域"));
      box.innerHTML = F.problems.map(function (p) {
        return '<button type="button" data-sfp="' + p.id + '" aria-pressed="' + (p.id === lastP) + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + p.ico + "</svg><span>" + esc(L(p.t)) + "</span></button>";
      }).join("");
    }
    function finderProblem(id, user) {
      if (!F.byProblem || !F.problem(id)) return false;
      lastP = id; lastQ = ""; fIn.value = "";
      areasUI(); finderShow(F.byProblem(id));
      if (user && window.LAOYU_TRACK) window.LAOYU_TRACK("finder-area", { area: id });
      return true;
    }
    function finderRun(text, user) {
      lastQ = text;
      if (lastP) { lastP = ""; areasUI(); }
      if (!text.trim()) {
        fOut.hidden = false;
        fOut.innerHTML = '<p class="r3SfMsg err" role="alert">' + T("Describe what you want to improve first, or pick an example.", "请先描述你想改善什么，或点一个示例。") + "</p>";
        fIn.focus(); return;
      }
      if (!F) {
        fOut.hidden = false;
        fOut.innerHTML = '<p class="r3SfMsg err" role="alert">' + T("The finder didn't load. Refresh the page, or browse the library below.", "查找器没有加载成功。请刷新页面，或浏览下方的资源库。") + "</p>";
        return;
      }
      F.ask(text).then(function (r) {
        if (text === lastQ) finderShow(r);
        if (user && window.LAOYU_TRACK) window.LAOYU_TRACK(r.items.length ? "finder" : "finder-fail", { q: text, n: r.items.length });
      });
    }
    var EX = [
      ["I want to improve manpower utilization.", "我想提高人力利用率。"], ["I want to automate daily production reporting.", "我想把每日生产报告自动化。"],
      ["I want to improve root cause analysis.", "我想改进根本原因分析。"], ["I want to reduce administrative workload.", "我想减少行政事务负担。"],
      ["I want to improve production scheduling.", "我想改进生产排程。"], ["I want to create a manufacturing dashboard.", "我想做一个制造看板。"]
    ];
    function finderText() {
      fIn.placeholder = T("e.g. I want to reduce downtime on line 2", "例如：我想减少 2 号线的停机");
      areasUI();
      $("#sfEx").innerHTML = "<span>" + T("Try:", "试试：") + "</span>" + EX.map(function (x) { return '<button type="button" data-sf>' + esc(zh() ? x[1] : x[0]) + "</button>"; }).join("");
    }

    /* ---------- events ---------- */
    var typing = 0;
    search.addEventListener("input", function () {
      clearTimeout(typing);
      typing = setTimeout(function () { state.q = search.value.trim().slice(0, 80); render(true); }, 120);
    });
    search.addEventListener("keydown", function (e) { if (e.key === "Escape" && search.value) { search.value = ""; state.q = ""; render(true); } });
    sortSel.addEventListener("change", function () { sortPick = sortSel.value; sortUser = true; render(false); });
    fBox.addEventListener("change", function (e) { var s = e.target.closest("[data-f]"); if (s) { state[s.getAttribute("data-f")] = s.value; render(true); } });
    fBtn.addEventListener("click", function () { var on = fBtn.getAttribute("aria-expanded") !== "true"; fBtn.setAttribute("aria-expanded", on); fBox.classList.toggle("open", on); });

    document.addEventListener("click", function (e) {
      var t = e.target;
      var pv = t.closest("[data-prev]");
      if (pv) { preview(pv.getAttribute("data-prev"), pv); return; }
      if (!t.closest(".resLib3")) return;
      var b;
      if ((b = t.closest("[data-c3]"))) {
        var v = b.getAttribute("data-c3");
        state.c3 = b.hasAttribute("data-jump") ? v : (state.c3 === v ? "all" : v);
        render(true);
        if (b.hasAttribute("data-jump")) toLibrary();
        return;
      }
      if ((b = t.closest("[data-tog]"))) { var k = b.getAttribute("data-tog"); state[k] = !state[k]; render(true); return; }
      if ((b = t.closest("[data-rm]"))) {
        var r = b.getAttribute("data-rm");
        if (r === "all") { state = blank(); search.value = ""; }
        else if (r === "q") { state.q = ""; search.value = ""; }
        else if (r === "ai" || r === "saved") state[r] = false;
        else state[r] = "all";
        render(true);
        var first = $("#rlActive button") || search; first.focus();
        return;
      }
      if (t.closest("#rlClear")) { state = blank(); search.value = ""; render(true); search.focus(); return; }
      if (t.closest("[data-show-all]")) {
        var firstNew = grid.children.length;
        showAll = true; render(false);
        var c = grid.children[firstNew]; var a = c && c.querySelector("h3 a"); if (a) a.focus(); /* keep keyboard place: focus the first newly shown card */
        return;
      }
      if ((b = t.closest("[data-kind-tog]"))) { var kk = b.getAttribute("data-kind-tog"); state.kind = state.kind === kk ? "all" : kk; render(true); return; }
      if ((b = t.closest("[data-kind]"))) {
        state = blank(); search.value = ""; state.kind = b.getAttribute("data-kind");
        render(true); toLibrary();
        return;
      }
      if ((b = t.closest("[data-sfp]"))) { var pid = b.getAttribute("data-sfp"); if (pid === lastP) { lastP = ""; areasUI(); fOut.hidden = true; fOut.innerHTML = ""; } else finderProblem(pid, true); return; }
      if ((b = t.closest("[data-sf]"))) { fIn.value = b.textContent; finderRun(fIn.value, true); return; }
      if (t.closest("[data-sf-reset]")) { fIn.value = ""; lastQ = ""; if (lastP) { lastP = ""; areasUI(); } fOut.hidden = true; fOut.innerHTML = ""; fIn.focus(); return; }
      if (t.closest("[data-sf-from-lib]")) {
        fIn.value = state.q; finderRun(state.q, true);
        document.getElementById("finder").scrollIntoView({ behavior: "smooth" }); return;
      }
      var a = t.closest('a[href^="#path-"]');
      if (a) { openPath(a.getAttribute("href").slice(6)); }
    });
    fForm.addEventListener("submit", function (e) { e.preventDefault(); finderRun(fIn.value, true); });

    /* hash links: filters reset the library; plain section anchors (#library, #featured…) do not */
    function fromHash(first) {
      var h = (location.hash || "").slice(1);
      /* sections removed in the distill pass: old links land on the Library (templates → the downloadable kind) */
      if (h === "featured" || h === "templates") {
        state = blank(); search.value = "";
        if (h === "templates") state.kind = "download";
        render(false); setTimeout(toLibrary, first ? 300 : 0); return;
      }
      var m = h.match(/^(c|cat|type|level|lang|access|ind|price|signup|q|problem|path)-(.+)$/);
      if (!m) { if (first) render(false); return; }
      var k = m[1], v;
      try { v = decodeURIComponent(m[2]); } catch (e) { v = m[2]; }
      if (k === "path") { if (first) render(false); openPath(v); return; }
      var OLD = { downtime: ["cat", "solve"], output: ["cat", "perf"], quality: ["cat", "solve"], mistake: ["cat", "solve"], complaint: ["cat", "solve"], handover: ["q", "handover"], manpower: ["q", "manpower"], kpi: ["cat", "perf"], team: ["cat", "people"], talk: ["cat", "people"], skills: ["q", "skills"], decide: ["q", "decision"], escalate: ["q", "escalation"], chaos: ["cat", "time"], actions: ["q", "action"], ai: ["cat", "ai"] };
      if (k === "problem") { if (!OLD[v]) { render(false); return; } k = OLD[v][0]; v = OLD[v][1]; }
      if (k === "c" && v === "ci") v = "quality";
      state = blank();
      var MAP = { c: ["c3", D.cats3], cat: ["goal", D.cats], type: ["type", D.types], level: ["level", D.levels], lang: ["lang", D.langs], access: ["access", D.access], ind: ["ind", D.inds], price: ["price", D.prices], signup: ["signup", D.signups] };
      if (k === "q") state.q = v.slice(0, 80);
      else if (MAP[k] && MAP[k][1][v]) state[MAP[k][0]] = v; /* unknown values are ignored: show everything */
      search.value = state.q;
      render(false);
      setTimeout(toLibrary, first ? 300 : 0);
    }
    window.addEventListener("hashchange", function () { fromHash(false); });

    function texts() { search.placeholder = T("Search by name, problem or use case", "按名称、问题或使用场景搜索"); search.setAttribute("aria-label", T("Search resources", "搜索资源")); finderText(); }
    function all() { stats(); heroMap(); featured(); paths(); templates(); texts(); render(false); }
    document.addEventListener("laoyu:lang", function () { all(); if (!fOut.hidden && lastP) finderShow(F.byProblem(lastP)); else if (!fOut.hidden && lastQ.trim()) finderRun(lastQ); if (shown && dlg && dlg.open) preview(shown); });
    /* the Saved filter counts change when something is saved or removed (me.js) */
    document.addEventListener("click", function (e) { if (e.target.closest("[data-save],[data-me-remove],[data-me-clear]")) setTimeout(function () { filtersUI(); if (state.saved) render(false); }, 0); });

    stats(); heroMap(); featured(); paths(); templates(); texts();
    fromHash(true);

    /* ?find= from the homepage: run the finder on arrival */
    var preFind = (new URLSearchParams(location.search).get("find") || "").trim().slice(0, 200);
    var preArea = (new URLSearchParams(location.search).get("problem") || "").trim().toLowerCase().slice(0, 40);
    /* land on the results when there are some, otherwise on the finder itself */
    function toFinder() { setTimeout(function () { (fOut && !fOut.hidden ? fOut : document.getElementById("finder")).scrollIntoView(); }, 300); }
    if (F && preArea && finderProblem(preArea)) toFinder();
    else if (F && preFind) { fIn.value = preFind; finderRun(preFind); toFinder(); }

    /* "Your tools" link in the in-page navigation follows the shelf */
    var shelf = $("#mine"), mineLink = $("[data-mine-link]");
    function syncMine() { if (mineLink && shelf) mineLink.hidden = shelf.hidden; }
    if (shelf && "MutationObserver" in window) new MutationObserver(syncMine).observe(shelf, { attributes: true, attributeFilter: ["hidden"] });
    setTimeout(syncMine, 0);

    /* light reveal on scroll; content is visible without JavaScript and with reduced motion */
    /* skipped when the page opens at a section (#library), and dropped at once on a jump to a section,
       so a section link never lands on half-faded content */
    if (!location.hash && "IntersectionObserver" in window && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
      document.querySelectorAll(".resLib3 .r3Head, #rlFeatured .r3Card, .r3TplCol").forEach(function (el) {
        if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("r3Reveal"); io.observe(el); }
      });
      var revealNow = function () { document.querySelectorAll(".r3Reveal").forEach(function (el) { io.unobserve(el); el.classList.remove("r3Reveal"); }); };
      window.addEventListener("hashchange", revealNow);
      document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.getAttribute("href").length > 1) revealNow(); });
    }

    /* subscriber note (kept from the 4.x pass banner) */
    try {
      var p = JSON.parse(localStorage.getItem("laoyuProfile") || "null"), pass = $("[data-pass]");
      if (p && p.email && pass) {
        var upd = function () {
          pass.querySelector("[data-pass-msg]").textContent = T("Welcome back, " + p.name + ". You are subscribed to new-tool emails. Every tool opens straight away.", "欢迎回来，" + p.name + "。你已订阅新工具邮件。每个工具都能直接打开。");
          var st = pass.querySelector("[data-pass-state]"); st.hidden = false; st.textContent = T("✓ Subscribed", "✓ 已订阅");
        };
        upd(); document.addEventListener("laoyu:lang", upd);
      }
    } catch (e) {}
  });
})();
