/* =========================================================
   LAOYUTALKS - tools built from LAOYU's TikTok videos
   Report Audit (report-audit.html)
   Material Loss Calculator (material-loss-calculator.html)
   Fixed rules only. Nothing leaves the visitor's browser.
   ========================================================= */
(function () {
  "use strict";
  function zh() { return document.documentElement.getAttribute("data-lang") === "zh"; }
  function L(en, cn) { return zh() ? cn : en; }
  function $(id) { return document.getElementById(id); }
  function v(id) { var e = $(id); return e ? e.value.trim() : ""; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(n, d) { return n.toLocaleString("en-US", { maximumFractionDigits: d == null ? 0 : d }); }
  function fine(n) { return n !== 0 && Math.abs(n) < 0.01 ? n.toLocaleString("en-US", { maximumSignificantDigits: 2 }) : fmt(n, 3); } /* a small amount never shows as 0 */
  function kpi(label, val, cls) { return '<div class="' + (cls || "") + '"><span>' + label + "</span><b>" + val + "</b></div>"; }
  function warn(t) { return '<p class="oeWarn" role="alert">⚠ ' + t + "</p>"; }
  function note(t) { return '<p class="resNote">' + t + "</p>"; }
  function list(a) { return "<ul>" + a.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; }
  function table(cls, heads, rows) {
    return '<div class="tblWrapR"><table class="tracker dtbl ' + cls + '"><thead><tr>' + heads.map(function (h) { return '<th scope="col">' + h + "</th>"; }).join("") + "</tr></thead><tbody>" + rows + "</tbody></table></div>";
  }
  function textOf(el) {
    var out = [];
    el.querySelectorAll("h3, li, p, tr, .dKpis > div").forEach(function (n) {
      if (n.tagName === "H3") out.push("\n" + n.textContent.trim().toUpperCase());
      else if (n.tagName === "LI") out.push("• " + n.textContent.trim());
      else if (n.tagName === "DIV") out.push(n.children[0].textContent + ": " + n.children[1].textContent);
      else if (n.tagName === "TR") out.push(Array.prototype.map.call(n.children, function (c) { return c.textContent.trim(); }).join(" | "));
      else out.push(n.textContent.trim());
    });
    return out.join("\n").trim();
  }
  function buttons(out, file) {
    /* nothing to copy or download until there is a result */
    function ready() { $("tCopy").disabled = $("tDl").disabled = !out.querySelector("h3"); }
    new MutationObserver(ready).observe(out, { childList: true });
    ready();
    $("tCopy").addEventListener("click", function () { window.LAOYU_UX.copy(textOf(out), $("tCopy")); });
    $("tDl").addEventListener("click", function () {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["﻿" + textOf(out)], { type: "text/plain;charset=utf-8" }));
      a.download = file; document.body.appendChild(a); a.click(); a.remove();
    });
  }

  /* =======================================================
     1. REPORT AUDIT: who uses it, what does it decide, is there a simpler way?
     ======================================================= */
  var FREQ = { shift: [480, "Every shift (2 a day)", "每班（每天 2 次）"], day: [240, "Daily", "每天"], week: [48, "Weekly", "每周"], month: [12, "Monthly", "每月"], quarter: [4, "Quarterly", "每季"] };
  var YES = { yes: ["Yes", "有"], unsure: ["Not sure", "不确定"], no: ["No", "没有"] };
  var SIMPLE = { no: ["No, it's fine as it is", "没有，现在就很好"], short: ["Yes, shorten or merge it", "有，可缩短或合并"], auto: ["Yes, automate it", "有，可自动化"] };
  var VERDICT = {
    stop:  ["STOP", "停止", "Agree with the report's owner, then stop it.", "与报告负责人确认后停止。"],
    test:  ["CHALLENGE", "质疑", "Ask each reader what they do with it. No clear answer? Pause it for 2 weeks.", "逐一询问读者用它做什么。说不清楚，就试停 2 周。"],
    short: ["SIMPLIFY", "简化", "Cut it to the numbers that drive a decision, or merge it.", "只保留影响决策的数字，或与其他报告合并。"],
    auto:  ["AUTOMATE", "自动化", "It is worth keeping, so let a sheet or workflow fill it in.", "值得保留，让表格或流程自动生成。"],
    keep:  ["KEEP", "保留", "It is used and drives a decision. Leave it alone.", "有人用，也支持决策，保持不变。"]
  };
  var ORDER = ["stop", "test", "short", "auto", "keep"];

  function verdict(r) {
    if (!r.req) {
      if (r.use === "no" && r.dec === "no") return "stop";
      if (r.use !== "yes" || r.dec !== "yes") return "test";
    }
    return r.sim === "short" ? "short" : r.sim === "auto" ? "auto" : "keep";
  }
  function hours(r) { var m = parseFloat(r.min); return m > 0 && isFinite(m) ? m * FREQ[r.freq][0] / 60 : 0; }

  function reportAudit() {
    var box = $("raRows"), out = $("raOut");
    if (!box) return;
    var KEY = "laoyuRA", rows;
    function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
    function blank() { return { name: "", min: "", freq: "week", use: "yes", dec: "yes", sim: "no", req: false }; }
    function clean(r) { /* saved data may be old or edited: keep only valid values */
      var b = blank(); r = r || {};
      b.name = String(r.name || "").slice(0, 120); b.min = String(r.min || ""); b.req = !!r.req;
      if (has(FREQ, r.freq)) b.freq = r.freq;
      ["use", "dec"].forEach(function (k) { if (has(YES, r[k])) b[k] = r[k]; });
      if (has(SIMPLE, r.sim)) b.sim = r.sim;
      return b;
    }
    try { rows = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    rows = Array.isArray(rows) && rows.length ? rows.map(clean) : [blank()];
    function save() { try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch (e) {} }

    function opts(map, cur, at) {
      return Object.keys(map).map(function (k) { return '<option value="' + k + '"' + (k === cur ? " selected" : "") + ">" + L(map[k][at], map[k][at + 1]) + "</option>"; }).join("");
    }
    function field(i, k, label, inner, wide) { return '<div class="fld' + (wide ? " wide" : "") + '"><label for="ra-' + k + "-" + i + '">' + label + "</label>" + inner + "</div>"; }
    function sel(i, k, label, map, cur, at) { return field(i, k, label, '<select id="ra-' + k + "-" + i + '" data-k="' + k + '">' + opts(map, cur, at) + "</select>"); }
    function draw() {
      box.innerHTML = rows.map(function (r, i) {
        return '<fieldset class="raRow" data-i="' + i + '"><legend>' + L("Report ", "报告 ") + (i + 1) + "</legend>" +
          (rows.length > 1 ? '<button type="button" class="raDel" aria-label="' + L("Remove report ", "删除报告 ") + (i + 1) + '">×</button>' : "") + '<div class="fldGrid">' +
          field(i, "name", L("Report name", "报告名称"), '<input id="ra-name-' + i + '" data-k="name" type="text" maxlength="120" value="' + esc(r.name) + '">', true) +
          field(i, "min", L("Minutes each time", "每次分钟数"), '<input id="ra-min-' + i + '" data-k="min" type="number" min="0" step="any" inputmode="decimal" value="' + esc(r.min) + '">') +
          sel(i, "freq", L("How often?", "多久一次？"), FREQ, r.freq, 1) +
          sel(i, "use", L("Does anyone use it?", "有人在用吗？"), YES, r.use, 0) +
          sel(i, "dec", L("Does it support a decision?", "它支持某个决策吗？"), YES, r.dec, 0) +
          sel(i, "sim", L("Is there a simpler way?", "有更简单的方法吗？"), SIMPLE, r.sim, 0) +
          '</div><label class="raReq"><input type="checkbox" data-k="req"' + (r.req ? " checked" : "") + "> <span>" + L("Required by safety, quality, law or a customer", "安全、质量、法规或客户要求") + "</span></label></fieldset>";
      }).join("");
    }
    function run() {
      var used = rows.filter(function (r) { return r.name.trim() || r.min !== ""; });
      if (!used.length) { out.innerHTML = note(L("Add a report or press EXAMPLE.", "添加一份报告或点击“示例”。")); return; }
      var html = "", bad = used.filter(function (r) { return !hours(r); });
      if (bad.length) html += warn(L("Enter minutes above 0 to count: ", "请输入大于 0 的分钟数才能计算：") + bad.map(function (r) { return esc(r.name.trim() || L("unnamed report", "未命名报告")); }).join(L(", ", "、")));
      var over = used.filter(function (r) { return hours(r) > 1920; });
      if (over.length) html += warn(L("More hours than one person works in a year. Check the minutes: ", "超过一个人一年的工时，请检查分钟数：") + over.map(function (r) { return esc(r.name.trim() || L("unnamed report", "未命名报告")); }).join(L(", ", "、")));
      var res = used.map(function (r) { return { r: r, x: verdict(r), h: hours(r) }; }).sort(function (a, b) { return ORDER.indexOf(a.x) - ORDER.indexOf(b.x) || b.h - a.h; });
      function sum(keys) { return res.reduce(function (s, o) { return s + (keys.indexOf(o.x) > -1 ? o.h : 0); }, 0); }
      function hrs(n) { return fmt(n, n < 10 ? 1 : 0) + L(" h", " 小时"); }
      var stop = sum(["stop"]), test = sum(["test"]), cut = sum(["short", "auto"]);
      html += '<div class="dKpis">' + kpi(L("Hours a year on reports", "每年报告工时"), hrs(sum(ORDER))) + kpi(L("Free by stopping", "停止可省"), hrs(stop), stop ? "ok" : "") +
        kpi(L("To challenge", "待质疑"), hrs(test), test ? "warn" : "") + kpi(L("To simplify or automate", "待简化或自动化"), hrs(cut)) + "</div>" +
        "<h3>" + L("Your verdict", "结论") + "</h3>" +
        table("raTbl", [L("Report", "报告"), L("Verdict", "结论"), L("Hours / year", "小时 / 年"), L("Next step", "下一步")], res.map(function (o) {
          var V = VERDICT[o.x];
          return "<tr><td>" + esc(o.r.name.trim() || L("Unnamed report", "未命名报告")) + '</td><td><b class="raTag ' + o.x + '">' + L(V[0], V[1]) + "</b></td><td>" + (o.h ? fmt(o.h, 1) : "–") + "</td><td>" +
            (o.r.req ? (o.x === "keep" ? L("Required record, so keep it.", "强制记录，必须保留。") : L(V[2], V[3]) + " " + L("Required record: get the owner's approval first.", "强制记录：须先经负责人批准。")) : L(V[2], V[3])) + "</td></tr>";
        }).join("")) +
        note(L("Based on 240 working days and 48 weeks a year, with one person preparing each report. Only the STOP hours count as saved.", "按每年 240 个工作日、48 周、每份报告由一人制作计算。只有“停止”的工时算作节省。"));
      out.innerHTML = html;
    }
    function refresh() { save(); run(); }
    function onEdit(e) {
      var k = e.target.getAttribute("data-k"), f = e.target.closest(".raRow");
      if (!k || !f) return;
      rows[+f.dataset.i][k] = k === "req" ? e.target.checked : e.target.value;
      refresh();
    }
    box.addEventListener("input", onEdit);
    box.addEventListener("change", onEdit);
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".raDel"); if (!b) return;
      var i = +b.closest(".raRow").dataset.i;
      rows.splice(i, 1); draw(); refresh();
      $("ra-name-" + Math.min(i, rows.length - 1)).focus();
    });
    $("raAdd").addEventListener("click", function () { rows.push(blank()); draw(); refresh(); $("ra-name-" + (rows.length - 1)).focus(); });
    $("tEx").addEventListener("click", function () {
      rows = [
        { name: L("Daily output email", "每日产量邮件"), min: "30", freq: "day", use: "yes", dec: "yes", sim: "auto" },
        { name: L("Old downtime spreadsheet", "旧停机表格"), min: "20", freq: "day", use: "no", dec: "no", sim: "no" },
        { name: L("Weekly slide pack", "每周汇报简报"), min: "120", freq: "week", use: "yes", dec: "unsure", sim: "short" },
        { name: L("Batch record review log", "批记录审核日志"), min: "45", freq: "week", use: "unsure", dec: "yes", sim: "no", req: true },
        { name: L("Monthly KPI summary", "每月 KPI 总结"), min: "90", freq: "month", use: "yes", dec: "yes", sim: "no" }
      ].map(clean);
      draw(); refresh();
    });
    $("tReset").addEventListener("click", function () { rows = [blank()]; draw(); run(); try { localStorage.removeItem(KEY); } catch (e) {} });
    document.addEventListener("laoyu:lang", function () { draw(); run(); });
    buttons(out, "report-audit.txt");
    draw(); run();
  }

  /* =======================================================
     2. MATERIAL LOSS CALCULATOR: BOM standard vs actual use
     ======================================================= */
  function materialLoss() {
    var out = $("mlOut");
    if (!out) return;
    function num(id) { var s = v(id), n = parseFloat(s); return s === "" || !isFinite(n) ? null : n; }
    /* "cause, 4" · "cause: 4 L" · "cause = 4" · "cause - 4" · "cause 1,500". Unclear lines return null. */
    function parseCause(l) {
      var m = l.match(/^\s*(.+?)(?:\s*[,\t;:=，：；]\s*|\s+-\s+|\s+)(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d*\.?\d+)\s*[^\d\s.,-]*\s*$/);
      if (!m) return null;
      var n = m[1].trim(), q = parseFloat(m[2].replace(/,/g, ""));
      if (!(q > 0) || !/[^\d\s.,;:=\-，：；]/.test(n) || /[,;:=\-，：；]$/.test(n) || /[,，]\s*\d+$/.test(n)) return null;
      return { n: n, q: q };
    }
    function run() {
      var std = num("mlStd"), act = num("mlAct"), ord = num("mlOrd"), cost = num("mlCost"), tgt = num("mlTgt");
      var u = v("mlUnit"), c = v("mlCur"), U = u ? " " + esc(u) : "", html = "";
      function money(n) { return esc(c) + (/[A-Za-z]$/.test(c) ? " " : "") + (Math.abs(n) >= 1000 ? fmt(n) : Math.abs(n) >= 0.01 ? fmt(n, 2) : fine(n)); }
      var need = [std, act, ord, cost];
      if (need.every(function (n) { return n === null; })) { out.innerHTML = note(L("Fill in the form or press EXAMPLE.", "填写表单或点击“示例”。")); return; }
      if (need.some(function (n) { return n === null; })) { out.innerHTML = note(L("Enter the BOM quantity, actual quantity, orders a year and unit cost.", "请输入 BOM 数量、实际用量、每年工单数和单位成本。")); return; }
      if (!(std > 0 && act > 0 && ord > 0 && cost > 0)) { out.innerHTML = warn(L("All four numbers must be above 0.", "四个数字都必须大于 0。")); return; }
      var ex = act - std;
      if (Math.abs(ex) < std * 1e-9) ex = 0; /* decimal rounding */
      if (!(act * cost * ord < 1e15 && std < 1e15 && ex / std < 1e6)) { out.innerHTML = warn(L("These numbers are too large. Check the quantities, orders and cost.", "数字过大，请检查数量、工单数和成本。")); return; }
      if (ex <= 0) {
        out.innerHTML = ex === 0 ? "<h3>" + L("No excess use", "没有超耗") + "</h3><p>" + L("Actual use matches the BOM.", "实际用量与 BOM 一致。") + "</p>"
          : warn(L("Actual use is below the BOM, so there is no loss to cost. Check for unrecorded use, a wrong unit or an outdated BOM.", "实际用量低于 BOM，因此没有损失可计算。请检查是否漏记用量、单位错误或 BOM 过时。"));
        return;
      }
      var perYear = cost * ord, save = null;
      if (tgt !== null) {
        if (tgt <= 0 || tgt >= act) html += warn(L("The target should be above 0 and below actual use. Saving not shown.", "目标应大于 0 且低于实际用量，因此未显示节省金额。"));
        else { save = (act - tgt) * perYear; if (tgt < std) html += warn(L("The target is below the BOM. Engineering and QA must validate that first.", "目标低于 BOM，须先由工程和质量部门验证。")); }
      }
      html += '<div class="dKpis">' + kpi(L("Excess per order", "每单超耗"), fine(ex) + U, "bad") + kpi(L("Over the BOM", "超出 BOM"), (ex / std < 0.0005 ? "<0.1" : fmt(ex / std * 100, 1)) + "%") +
        kpi(L("Cost of the loss / year", "每年损失"), money(ex * perYear), "bad") + kpi(L("Saving at target / year", "达标每年可省"), save === null ? "–" : money(save), save === null ? "" : "ok") + "</div>";

      /* where the excess goes: one "cause, quantity" per line */
      var causes = [], skipped = [];
      v("mlLoss").split(/\n/).forEach(function (l) {
        if (!l.trim()) return;
        var c = parseCause(l);
        if (!c) { skipped.push(l.trim()); return; }
        var same = causes.filter(function (x) { return x.n.toLowerCase() === c.n.toLowerCase(); })[0];
        if (same) same.q += c.q; else causes.push(c);
      });
      if (skipped.length) html += warn(L("Not counted: ", "未计入：") + esc(skipped.slice(0, 3).join(" / ")) + (skipped.length > 3 ? " …" : "") + " " + L("Use: cause, quantity.", "格式：原因, 数量。"));
      var known = causes.reduce(function (s, x) { return s + x.q; }, 0), gap = ex - known;
      if (Math.abs(gap) < ex * 1e-6) gap = 0; /* decimal rounding, e.g. 0.1 + 0.2 */
      if (gap < 0) html += warn(L("The causes add up to more than the excess. Check the quantities.", "各原因合计超过总超耗，请检查数量。"));
      causes.sort(function (a, b) { return b.q - a.q; });
      var all = causes.slice();
      if (gap > 0) all.push({ n: L("Not yet explained", "尚未找到原因"), q: gap });
      var top = Math.max.apply(null, all.map(function (x) { return x.q; }));
      html += "<h3>" + L("Where it goes", "损失去向") + "</h3>" + table("pareto", [L("Cause", "原因"), L("Per order", "每单"), L("Share", "占比"), L("Cost / year", "每年成本")], all.map(function (x) {
        return "<tr" + (x.q === top ? ' class="vital"' : "") + "><td>" + esc(x.n) + "</td><td>" + fine(x.q) + U + '</td><td><span class="bar"><i style="width:' + (x.q / top * 100) + '%"></i></span> ' + fmt(x.q / Math.max(known, ex) * 100) + "%</td><td>" + money(x.q * perYear) + "</td></tr>";
      }).join(""));
      var next = [];
      if (gap > ex * 0.3) next.push(L("Measure first: " + fmt(gap / ex * 100) + "% of the excess has no known cause. Weigh or meter each step on the next 5 orders.", "先测量：" + fmt(gap / ex * 100) + "% 的超耗原因不明。在接下来 5 个工单中逐步称重或计量。"));
      if (causes.length && gap >= 0) next.push(L("Attack the biggest known cause: ", "先处理最大的已知原因：") + "<b>" + esc(causes[0].n) + "</b>" + L(" (", "（每年 ") + money(causes[0].q * perYear) + L(" a year).", "）。"));
      next.push(L("Do not raise the BOM to hide the loss. Fix the process to meet the standard.", "不要提高 BOM 来掩盖损失，要改善工艺来达到标准。"));
      next.push(L("Get Engineering and QA to validate any change before using it.", "任何改动在使用前须由工程和质量部门验证。"));
      out.innerHTML = html + "<h3>" + L("Next steps", "下一步") + "</h3>" + list(next) +
        note(L("An estimate from the numbers you entered, not a verified saving.", "根据你输入的数字估算，并非经验证的节省。"));
    }
    document.querySelector(".toolForm").addEventListener("input", run);
    function fill(d) {
      Object.keys(d).forEach(function (id) { $(id).value = d[id]; $(id).dispatchEvent(new Event("input", { bubbles: true })); });
      run();
    }
    $("tEx").addEventListener("click", function () {
      fill({ mlStd: "100", mlAct: "110", mlUnit: "L", mlOrd: "2000", mlCost: "10", mlCur: "S$", mlTgt: "103",
        mlLoss: L("Left in pipes and filters, 4\nOverfilling, 2\nSampling, 1", "管路与过滤器残留, 4\n过量灌装, 2\n取样, 1") });
    });
    $("tReset").addEventListener("click", function () { fill({ mlStd: "", mlAct: "", mlUnit: "", mlOrd: "", mlCost: "", mlCur: "", mlTgt: "", mlLoss: "" }); });
    document.addEventListener("laoyu:lang", run);
    buttons(out, "material-loss.txt");
    setTimeout(run, 80); /* after res.js has restored saved fields */
  }

  document.addEventListener("DOMContentLoaded", function () { reportAudit(); materialLoss(); });
})();
