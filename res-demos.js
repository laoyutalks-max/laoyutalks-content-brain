/* =========================================================
   LAOYUTALKS RESOURCES 6.0 — AI demonstrations
   Five small, working demos on the Resources page. Each one:
   what it does, editable sample input, Run, the output, where it
   is used at work, and a privacy note.
   Honest labelling: fixed rules in the browser ("simulated AI"),
   neutral sample data, not connected to any factory system,
   nothing is sent anywhere. The full tools are linked.
   ========================================================= */
(function () {
  "use strict";
  function zh() { return document.documentElement.getAttribute("data-lang") === "zh"; }
  function T(en, cn) { var I = window.LAOYU_I18N; return I && I.pick ? I.pick(en, cn) : (zh() ? cn : en); }
  function Z(en, cn) { return zh() ? cn : en; } /* sample text: one language at a time, also in EN+中 mode */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function num(s) { var x = parseFloat(String(s).replace(/[^\d.\-]/g, "")); return isFinite(x) ? x : NaN; }
  function pct(x) { return (x * 100).toFixed(1) + "%"; }
  function has(s, list) { s = s.toLowerCase(); return list.some(function (w) { return s.indexOf(w) > -1; }); }
  function lines(t) { return String(t).split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function rows(t) { return lines(t).map(function (l) { return l.split(/\s*[,，;；\t|]\s*/); }); }
  function ul(a) { return a.length ? "<ul>" + a.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" : ""; }

  var DEMOS = [
    {
      id: "handover", url: "demo-shift-handover.html", tool: "shift-handover.html",
      t: ["Shift Handover Assistant", "交接班助手"],
      does: ["Sorts rough end-of-shift notes into safety, quality, equipment, production and people, and lists the open actions with owners and deadlines to confirm.", "把零散的下班笔记分成安全、质量、设备、生产和人员，并列出待确认负责人和期限的未完成行动。"],
      use: ["Read it out at the start-of-shift meeting, or paste it into the team chat, so nothing is lost between shifts.", "在开班会上宣读，或贴到团队群里，交接时不再遗漏信息。"],
      kind: "text",
      sample: function () {
        return Z("Line 2 made 1,840 of 2,000 pcs.\nFiller jammed twice, 35 min in total. Maintenance replaced the level sensor.\nScrap 22 pcs, mostly short fill.\nOil leak near Press 3, area taped off. Maintenance must fix it before the next shift.\nTwo operators absent, covered from Line 4.\nNext shift: check fill weight every hour until 10:00.",
          "2 号线完成 1,840 件，目标 2,000 件。\n灌装机卡料两次，共 35 分钟。维修更换了液位传感器。\n报废 22 件，主要是灌装不足。\n3 号冲压机附近漏油，已用胶带隔离。维修必须在下个班前修好。\n两名操作员缺勤，从 4 号线调人补位。\n下个班：10:00 前每小时检查一次灌装重量。");
      },
      run: function (txt) {
        var C = [
          ["safety", ["Safety", "安全"], ["leak", "injur", "hurt", "taped", "slip", "fire", "guard", "ppe", "漏", "受伤", "隔离", "安全", "防护"]],
          ["quality", ["Quality", "质量"], ["scrap", "defect", "reject", "fill weight", "short fill", "complaint", "报废", "缺陷", "不良", "重量", "灌装不足"]],
          ["equip", ["Equipment", "设备"], ["jam", "sensor", "machine", "maintenance", "breakdown", "press", "filler", "卡料", "传感器", "设备", "维修", "冲压", "灌装机"]],
          ["prod", ["Production", "生产"], ["pcs", "output", "target", "units", "made", "件", "产量", "目标", "完成"]],
          ["people", ["People", "人员"], ["absent", "operator", "covered", "overtime", "training", "缺勤", "操作员", "补位", "加班", "培训"]]
        ];
        var out = {}, acts = [];
        C.forEach(function (c) { out[c[0]] = []; });
        lines(txt).forEach(function (l) {
          var hit = C.filter(function (c) { return has(l, c[2]); });
          (hit.length ? hit : [C[3]]).forEach(function (c) { out[c[0]].push(esc(l)); });
          if (has(l, ["must", "need", "check", "fix", "follow", "please", "next shift", "to do", "必须", "需要", "检查", "修好", "跟进", "下个班"])) {
            var due = (l.match(/\b\d{1,2}:\d{2}\b|before the next shift|next shift|下个班前|下个班/) || [])[0];
            var own = has(l, ["maintenance", "维修"]) ? T("Maintenance", "维修") : has(l, ["quality", "qc", "质检"]) ? T("Quality", "质量") : "";
            acts.push("<b>" + esc(l) + "</b><br><small>" + T("Owner: ", "负责人：") + (own ? esc(own) + T(" (suggested)", "（建议）") : '<em class="warn">' + T("confirm", "待确认") + "</em>") +
              " · " + T("Due: ", "期限：") + (due ? esc(due) : '<em class="warn">' + T("set a deadline", "需设定期限") + "</em>") + "</small>");
          }
        });
        var safety = out.safety.length ? '<p class="dmAlert">' + T("Safety first: ", "安全优先：") + out.safety[0] + "</p>" : "";
        return safety + C.filter(function (c) { return out[c[0]].length; }).map(function (c) { return "<h4>" + T(c[1][0], c[1][1]) + "</h4>" + ul(out[c[0]]); }).join("") +
          "<h4>" + T("Open actions", "未完成行动") + " (" + acts.length + ")</h4>" + (acts.length ? ul(acts) : "<p>" + T("No open actions found.", "没有发现未完成行动。") + "</p>");
      }
    },
    {
      id: "rca", url: "demo-root-cause.html", tool: "fishbone-5why.html",
      t: ["Root Cause Analysis Assistant", "根本原因分析助手"],
      does: ["Turns a problem description into a clear problem statement, the facts still missing, the most likely 6M cause areas to check first and a 5-Whys plan.", "把问题描述整理成清晰的问题陈述，列出还缺的事实、最该先查的 6M 原因方向和 5 个为什么计划。"],
      use: ["Use it before the problem-solving meeting so the team starts from facts, not opinions.", "在问题解决会议前使用，让团队从事实出发，而不是从意见出发。"],
      kind: "text",
      sample: function () {
        return Z("Labels are misaligned on bottles from Line 3 since Monday night shift. About 4% of output is affected. It started after the label roll supplier changed.",
          "3 号线的瓶子从周一夜班开始出现标签贴歪。约 4% 的产量受影响。问题出现在更换标签卷供应商之后。");
      },
      run: function (txt) {
        var M = [
          ["Material", "材料", ["supplier", "roll", "material", "batch", "lot", "供应商", "材料", "批次", "标签卷"], ["Compare good and bad rolls: width, core size, adhesive.", "对比良品和不良标签卷：宽度、卷芯尺寸、胶性。"]],
          ["Machine", "机器", ["machine", "sensor", "jam", "wear", "setting", "speed", "设备", "传感器", "磨损", "速度", "参数"], ["Check sensor position and machine settings against the standard.", "按标准检查传感器位置和设备参数。"]],
          ["Method", "方法", ["changeover", "setup", "procedure", "sop", "after", "换型", "调机", "程序", "之后"], ["Watch one changeover and compare it with the SOP.", "现场观察一次换型，并与 SOP 对比。"]],
          ["Man", "人员", ["night", "shift", "new operator", "training", "operator", "夜班", "班次", "新员工", "培训", "操作员"], ["Compare results by shift and by operator.", "按班次和操作员对比结果。"]],
          ["Measurement", "测量", ["gauge", "measure", "inspection", "camera", "量具", "测量", "检验", "相机"], ["Check that the inspection method is calibrated and consistent.", "确认检验方法已校准且一致。"]],
          ["Environment", "环境", ["humid", "temperature", "dust", "weather", "湿", "温度", "灰尘", "天气"], ["Record temperature and humidity at the line.", "记录产线的温度和湿度。"]]
        ];
        var hits = M.map(function (m) { return { m: m, n: m[2].filter(function (w) { return txt.toLowerCase().indexOf(w) > -1; }).length }; })
          .sort(function (a, b) { return b.n - a.n; }).filter(function (x) { return x.n; }).slice(0, 3);
        var have = { what: txt.length > 15, where: /line|machine|station|线|设备|工位/i.test(txt), when: /since|monday|tuesday|wednesday|thursday|friday|shift|week|day|\d{1,2}:\d{2}|周|班|天|日/i.test(txt), much: /\d+\s*%|\d+\s*(pcs|units|件)/i.test(txt) };
        var Q = [["What exactly is wrong?", "具体是什么问题？"], ["Where is it seen?", "在哪里出现？"], ["When did it start?", "什么时候开始？"], ["How much, how often?", "有多少、多频繁？"]];
        var miss = ["what", "where", "when", "much"].map(function (k, i) { return have[k] ? "" : T(Q[i][0], Q[i][1]); }).filter(Boolean);
        return "<h4>" + T("Problem statement", "问题陈述") + '</h4><p class="dmQuote">' + esc(txt.split(/(?<=[.。])\s*/)[0] || txt) + "</p>" +
          "<h4>" + T("Facts still missing", "仍缺的事实") + "</h4>" + (miss.length ? ul(miss.map(esc)) : "<p>" + T("What, where, when and how much are all covered.", "是什么、在哪里、什么时候、多少都已写清。") + "</p>") +
          "<h4>" + T("Check these cause areas first", "优先检查这些原因方向") + "</h4>" +
          (hits.length ? ul(hits.map(function (h) { return "<b>" + T(h.m[0], h.m[1]) + "</b> · " + T(h.m[3][0], h.m[3][1]); })) : "<p>" + T("No clue words found. Walk all six Ms on the fishbone.", "没有找到线索词。请在鱼骨图上逐一检查 6M。") + "</p>") +
          "<h4>" + T("5-Whys plan", "5 个为什么计划") + "</h4>" + ul([
            T("Why 1: why did it happen on this line and not the others?", "为什么 1：为什么只在这条线发生？"),
            T("Why 2: what changed just before it started?", "为什么 2：开始前发生了什么变化？"),
            T("Why 3: why did that change cause the defect?", "为什么 3：这个变化为什么会导致缺陷？"),
            T("Why 4–5: why was it not caught, and why could it happen at all?", "为什么 4–5：为什么没被发现？为什么会有机会发生？")]);
      }
    },
    {
      id: "dash", url: "production-kpi-dashboard.html", tool: "production-kpi-dashboard.html",
      t: ["Production Performance Dashboard", "生产绩效看板"],
      does: ["Turns a small table of line results into KPIs: output against target, yield and downtime, and points to the line that needs attention.", "把各产线结果的小表格变成 KPI：产量对比目标、良率和停机，并指出需要关注的产线。"],
      use: ["Paste yesterday's numbers before the morning meeting to see the gap at a glance.", "早会前贴上昨天的数据，一眼看清差距。"],
      kind: "text", hint: ["One line per row: Line, Target, Actual, Scrap, Downtime minutes", "每行一条：产线、目标、实际、报废、停机分钟"],
      sample: function () { return Z("Line 1, 2000, 1940, 18, 25\nLine 2, 2000, 1840, 22, 35\nLine 3, 1500, 1290, 61, 70\nLine 4, 1200, 1215, 9, 10", "1 号线, 2000, 1940, 18, 25\n2 号线, 2000, 1840, 22, 35\n3 号线, 1500, 1290, 61, 70\n4 号线, 1200, 1215, 9, 10"); },
      run: function (txt) {
        var R = rows(txt).map(function (c) { return { n: c[0], t: num(c[1]), a: num(c[2]), s: num(c[3]) || 0, d: num(c[4]) || 0 }; }).filter(function (r) { return r.n && r.t > 0 && r.a >= 0; });
        if (!R.length) return '<p class="dmErr" role="alert">' + T("Enter at least one row: Line, Target, Actual, Scrap, Downtime.", "请至少输入一行：产线、目标、实际、报废、停机。") + "</p>";
        var T0 = R.reduce(function (a, r) { return a + r.t; }, 0), A0 = R.reduce(function (a, r) { return a + r.a; }, 0), S0 = R.reduce(function (a, r) { return a + r.s; }, 0), D0 = R.reduce(function (a, r) { return a + r.d; }, 0);
        var worst = R.slice().sort(function (x, y) { return x.a / x.t - y.a / y.t; })[0];
        function tile(l, v, ok) { return '<div class="dmTile' + (ok === false ? " bad" : "") + '"><small>' + l + "</small><b>" + v + "</b></div>"; }
        return '<div class="dmTiles">' + tile(T("Output", "产量"), A0.toLocaleString() + " / " + T0.toLocaleString()) + tile(T("Attainment", "达成率"), pct(A0 / T0), A0 / T0 >= .95) +
            tile(T("Yield", "良率"), A0 ? pct((A0 - S0) / A0) : "–", A0 ? (A0 - S0) / A0 >= .98 : null) + tile(T("Downtime", "停机"), D0 + T(" min", " 分钟")) + "</div>" +
          "<h4>" + T("Attainment by line", "各产线达成率") + '</h4><div class="dmBars">' + R.map(function (r) {
            var p = r.a / r.t;
            return '<div class="dmBar"><span>' + esc(r.n) + '</span><span class="dmTrack"><i class="' + (p < .9 ? "bad" : p < .95 ? "mid" : "") + '" style="width:' + Math.min(100, Math.round(p * 100)) + '%"></i></span><b>' + pct(p) + "</b></div>";
          }).join("") + "</div>" +
          '<p class="dmAlert">' + T("Needs attention: ", "需要关注：") + "<b>" + esc(worst.n) + "</b> " + T("at " + pct(worst.a / worst.t) + " of target, " + worst.s + " scrap and " + worst.d + " min downtime.", "达成率 " + pct(worst.a / worst.t) + "，报废 " + worst.s + "，停机 " + worst.d + " 分钟。") + "</p>";
      }
    },
    {
      id: "manpower", url: "manpower-gap-calculator.html", tool: "manpower-gap-calculator.html",
      t: ["Manpower Utilization Planner", "人力利用规划"],
      does: ["Compares the people each area needs with the people present, shows the gap and how many positions are covered, and suggests moves from areas with spare people.", "对比各区域需要的人数和实际在岗人数，显示缺口和岗位覆盖率，并建议从有富余的区域调人。"],
      use: ["Use it at the start of the shift, when absences are known, before the line starts.", "开班时，知道缺勤情况后、产线启动前使用。"],
      kind: "text", hint: ["One area per row: Area, People needed, People present", "每行一个区域：区域、需要人数、在岗人数"],
      sample: function () { return Z("Filling, 8, 6\nPacking, 10, 11\nLabelling, 4, 3\nWarehouse, 5, 6\nQuality check, 3, 3", "灌装, 8, 6\n包装, 10, 11\n贴标, 4, 3\n仓库, 5, 6\n质检, 3, 3"); },
      run: function (txt) {
        var R = rows(txt).map(function (c) { return { n: c[0], need: num(c[1]), have: num(c[2]) }; }).filter(function (r) { return r.n && r.need > 0 && r.have >= 0; });
        if (!R.length) return '<p class="dmErr" role="alert">' + T("Enter at least one row: Area, People needed, People present.", "请至少输入一行：区域、需要人数、在岗人数。") + "</p>";
        var need = R.reduce(function (a, r) { return a + r.need; }, 0), have = R.reduce(function (a, r) { return a + r.have; }, 0);
        var covered = R.reduce(function (a, r) { return a + Math.min(r.have, r.need); }, 0);
        var short = R.filter(function (r) { return r.have < r.need; }).map(function (r) { return { n: r.n, k: r.need - r.have }; });
        var spare = R.filter(function (r) { return r.have > r.need; }).map(function (r) { return { n: r.n, k: r.have - r.need }; });
        var moves = [];
        short.forEach(function (s) { spare.forEach(function (p) { var m = Math.min(s.k, p.k); if (m > 0) { moves.push(T("Move " + m + " from " + p.n + " to " + s.n + " (check they are qualified)", "从" + p.n + "调 " + m + " 人到" + s.n + "（先确认具备资格）")); s.k -= m; p.k -= m; } }); });
        var open = short.filter(function (s) { return s.k > 0; });
        var after = need - open.reduce(function (a, s) { return a + s.k; }, 0);
        return '<div class="dmTiles"><div class="dmTile"><small>' + T("Needed", "需要") + "</small><b>" + need + '</b></div><div class="dmTile"><small>' + T("Present", "在岗") + "</small><b>" + have +
            '</b></div><div class="dmTile' + (have < need ? " bad" : "") + '"><small>' + T("Gap", "缺口") + "</small><b>" + (have - need) + '</b></div><div class="dmTile"><small>' + T("Coverage now", "当前覆盖率") + "</small><b>" + pct(covered / need) + "</b></div></div>" +
          "<h4>" + T("By area", "各区域") + '</h4><div class="dmBars">' + R.map(function (r) {
            var p = r.have / r.need;
            return '<div class="dmBar"><span>' + esc(r.n) + '</span><span class="dmTrack"><i class="' + (p < 1 ? "bad" : "") + '" style="width:' + Math.min(100, Math.round(p * 100)) + '%"></i></span><b>' + r.have + "/" + r.need + "</b></div>";
          }).join("") + "</div>" +
          "<h4>" + T("Suggested moves", "建议调动") + "</h4>" + (moves.length ? ul(moves.map(esc)) + "<p>" + T("Coverage after these moves: ", "调动后覆盖率：") + "<b>" + pct(after / need) + "</b></p>" : "<p>" + T("No spare people to move.", "没有可调动的富余人员。") + "</p>") +
          (open.length ? '<p class="dmAlert">' + T("Still short after moves: ", "调动后仍缺：") + open.map(function (s) { return esc(s.n) + " " + s.k; }).join(", ") + T(". Consider overtime or reducing the plan.", "。可考虑加班或调整计划。") + "</p>" : "");
      }
    },
    {
      id: "report", url: "demo-daily-report.html", tool: "demo-daily-report.html",
      t: ["Daily Production Report Generator", "每日生产报告生成器"],
      does: ["Writes a structured daily report from the shift numbers: summary, target against actual, quality, downtime, missing information and follow-up actions.", "根据班次数据写出结构化日报：摘要、目标对比实际、质量、停机、缺失信息和跟进行动。"],
      use: ["Send it to the production manager at the end of the shift instead of writing it from scratch.", "下班时直接发给生产经理，不必从零开始写。"],
      kind: "text", hint: ["One item per row: Target, Actual, Scrap, Downtime (minutes and reason), Manpower (planned/actual)", "每行一项：目标、实际、报废、停机（分钟和原因）、人员（计划/实际）"],
      sample: function () { return Z("Line: Line 2, day shift\nTarget: 2000\nActual: 1840\nScrap: 22 (short fill)\nDowntime: 35 min filler jam\nManpower: 12/10", "产线：2 号线，白班\n目标：2000\n实际：1840\n报废：22（灌装不足）\n停机：35 分钟 灌装机卡料\n人员：12/10"); },
      run: function (txt) {
        var get = function (re) { var m = txt.match(re); return m ? m[1].trim() : ""; };
        var line = get(/(?:line|产线)\s*[:：]\s*(.+)/i), tg = num(get(/(?:target|目标)\s*[:：]\s*(.+)/i)), ac = num(get(/(?:actual|实际)\s*[:：]\s*(.+)/i));
        var scr = get(/(?:scrap|报废)\s*[:：]\s*(.+)/i), dt = get(/(?:downtime|停机)\s*[:：]\s*(.+)/i), mp = get(/(?:manpower|人员)\s*[:：]\s*(.+)/i);
        var sc = num(scr), dm = num(dt), mpm = mp.match(/(\d+)\s*\/\s*(\d+)/);
        var miss = [];
        if (!line) miss.push(T("Which line and shift?", "哪条产线、哪个班次？"));
        if (!(tg > 0) || !(ac >= 0)) miss.push(T("Target and actual output.", "目标产量和实际产量。"));
        if (dm > 0 && !/[a-z一-鿿]{3,}/i.test(dt.replace(/min|分钟/gi, ""))) miss.push(T("A reason for the downtime.", "停机原因。"));
        if (!mp) miss.push(T("Planned and actual manpower.", "计划和实际人数。"));
        if (!(tg > 0) || !(ac >= 0)) return '<p class="dmErr" role="alert">' + T("Add at least \"Target:\" and \"Actual:\" rows.", "请至少填写“目标：”和“实际：”两行。") + "</p>";
        var ach = ac / tg, acts = [];
        if (dm > 0) acts.push(T("Review the biggest stop (" + dt + ") with maintenance.", "与维修一起复盘最大停机（" + dt + "）。"));
        if (sc > 0) acts.push(T("Check the main scrap cause: " + scr + ".", "检查主要报废原因：" + scr + "。"));
        if (mpm && +mpm[2] < +mpm[1]) acts.push(T("Plan cover for " + (mpm[1] - mpm[2]) + " absent people next shift.", "为下个班缺勤的 " + (mpm[1] - mpm[2]) + " 人安排补位。"));
        return '<div class="dmReport"><p><b>' + T("Daily production report", "每日生产报告") + (line ? " · " + esc(line) : "") + "</b></p>" +
          "<p>" + T("Summary: ", "摘要：") + (ach >= 1 ? T("target met", "达成目标") : T("below target by " + (tg - ac).toLocaleString() + " units", "低于目标 " + (tg - ac).toLocaleString() + " 件")) + " (" + pct(ach) + ")" + (dm > 0 ? T(", mainly due to downtime.", "，主要受停机影响。") : T(".", "。")) + "</p>" +
          ul([T("Target ", "目标 ") + tg.toLocaleString() + T(" · Actual ", " · 实际 ") + ac.toLocaleString() + T(" · Achievement ", " · 达成率 ") + pct(ach),
            T("Quality: ", "质量：") + (scr ? esc(scr) + (sc >= 0 && ac ? T(" (" + pct(sc / ac) + " of output)", "（占产量 " + pct(sc / ac) + "）") : "") : T("not reported", "未填写")),
            T("Downtime: ", "停机：") + (dt ? esc(dt) : T("not reported", "未填写")),
            T("Manpower: ", "人员：") + (mpm ? T("planned " + mpm[1] + ", actual " + mpm[2], "计划 " + mpm[1] + "，实际 " + mpm[2]) : T("not reported", "未填写"))]) +
          "<h4>" + T("Missing information", "缺失信息") + "</h4>" + (miss.length ? ul(miss.map(esc)) : "<p>" + T("Nothing missing.", "没有缺失。") + "</p>") +
          "<h4>" + T("Follow-up actions", "跟进行动") + "</h4>" + (acts.length ? ul(acts.map(esc)) : "<p>" + T("No follow-up needed.", "无需跟进。") + "</p>") + "</div>";
      }
    }
  ];

  var cur = 0, edited = {}, ran = {};
  function panel(d) {
    return '<div class="dmPanel" role="tabpanel" id="dmP" aria-labelledby="dmT-' + d.id + '">' +
      '<div class="dmInfo"><h3>' + T(d.t[0], d.t[1]) + "</h3>" +
        "<h4>" + T("What it does", "功能") + "</h4><p>" + T(d.does[0], d.does[1]) + "</p>" +
        "<h4>" + T("At work", "工作中的用法") + "</h4><p>" + T(d.use[0], d.use[1]) + "</p>" +
        '<p class="dmPriv"><span aria-hidden="true">🔒</span> ' + T("Sample data only. Runs in your browser with fixed rules (simulated AI). Not connected to any factory system; nothing you type is sent or saved.", "仅为示例数据。在浏览器中按固定规则运行（模拟 AI）。不连接任何工厂系统；你输入的内容不会被发送或保存。") + "</p>" +
        '<a class="lk" href="' + d.url + '">' + T("Open the full tool →", "打开完整工具 →") + "</a></div>" +
      '<div class="dmWork"><label for="dmIn"><b>' + T("Example input", "示例输入") + "</b>" + (d.hint ? "<small>" + T(d.hint[0], d.hint[1]) + "</small>" : "") + "</label>" +
        '<textarea id="dmIn" rows="7" spellcheck="false"></textarea>' +
        '<div class="dmBtns"><button type="button" class="btn pri" data-dm-run>' + T("Run demo", "运行演示") + '</button><button type="button" class="btn ghost" data-dm-sample>' + T("Reset sample", "恢复示例") + "</button></div>" +
        '<div class="dmOutWrap"><b class="dmOutH">' + T("Output", "输出") + '</b><div class="dmOut" id="dmOut" aria-live="polite"></div></div></div></div>';
  }
  function draw(focusTab) {
    var box = document.getElementById("rDemos"); if (!box) return;
    var d = DEMOS[cur], keep = edited[d.id];
    box.innerHTML = '<div class="dmTabs" role="tablist" aria-label="' + T("AI demonstrations", "AI 演示") + '">' + DEMOS.map(function (x, i) {
      return '<button type="button" role="tab" id="dmT-' + x.id + '" aria-controls="dmP" aria-selected="' + (i === cur) + '" tabindex="' + (i === cur ? 0 : -1) + '" data-dm="' + i + '"><span class="dmN">0' + (i + 1) + "</span>" + T(x.t[0], x.t[1]) + "</button>";
    }).join("") + "</div>" + panel(d);
    var inp = document.getElementById("dmIn");
    inp.value = keep != null ? keep : d.sample();
    run();
    if (focusTab) document.getElementById("dmT-" + d.id).focus();
  }
  function run() {
    var d = DEMOS[cur], inp = document.getElementById("dmIn"), out = document.getElementById("dmOut");
    if (!inp.value.trim()) { out.innerHTML = '<p class="dmErr" role="alert">' + T("The input is empty. Press Reset sample to start again.", "输入为空。点击“恢复示例”重新开始。") + "</p>"; return; }
    try { out.innerHTML = d.run(inp.value.slice(0, 4000)); } catch (e) { out.innerHTML = '<p class="dmErr" role="alert">' + T("Could not read that input. Check the format and try again.", "无法读取该输入，请检查格式后重试。") + "</p>"; }
    ran[d.id] = true;
  }
  document.addEventListener("DOMContentLoaded", function () {
    var box = document.getElementById("rDemos"); if (!box) return;
    draw(false);
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-dm]");
      if (b) { cur = +b.getAttribute("data-dm"); draw(true); return; }
      if (e.target.closest("[data-dm-run]")) { run(); return; }
      if (e.target.closest("[data-dm-sample]")) { delete edited[DEMOS[cur].id]; document.getElementById("dmIn").value = DEMOS[cur].sample(); run(); }
    });
    box.addEventListener("input", function (e) { if (e.target.id === "dmIn") edited[DEMOS[cur].id] = e.target.value; });
    box.addEventListener("keydown", function (e) { /* arrow keys move between tabs */
      if (!e.target.closest("[role=tab]")) return;
      var k = e.key, n = DEMOS.length;
      if (k === "ArrowRight" || k === "ArrowDown") cur = (cur + 1) % n; else if (k === "ArrowLeft" || k === "ArrowUp") cur = (cur + n - 1) % n;
      else if (k === "Home") cur = 0; else if (k === "End") cur = n - 1; else return;
      e.preventDefault(); draw(true);
    });
    document.addEventListener("laoyu:lang", function () { draw(false); });
  });
})();
