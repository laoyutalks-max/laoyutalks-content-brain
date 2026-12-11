/* LAOYU — small helpers shared by every page (load before the form and chat scripts).
   LAOYU_SEND(data)  -> Promise of "ok" | "rejected" | "unconfirmed"
     Posts to the public sign-up/chat recorder and reads its reply, so a page
     only says "sent" when the recorder accepted the message.
     "rejected"    = the recorder answered, but did not save it.
     "unconfirmed" = no readable answer (offline, blocked, crashed or too slow).
   LAOYU_SPELL       -> tidies what people type in search and chat.
   LAOYU_UNSAFE(text) -> true when a question is about defeating a safety device. */
(function () {
  "use strict";
  var LOG_URL = "https://script.google.com/macros/s/AKfycbyjk02ceJcMxwfuGGsnkwafQwP0tEkjoy7OWDhbnd3D_WUiu32qRJobGCNj2Tco__s6zg/exec";
  var WAIT = 15000;

  function read(text) {
    var t = String(text || "").trim(), j = null;
    if (t.charAt(0) === "<") return "unconfirmed";              /* an HTML error page, not the recorder */
    try { j = JSON.parse(t); } catch (e) { /* plain text reply */ }
    if (j && typeof j === "object") {
      if (j.ok === false || j.success === false || j.error) return "rejected";
      if (/^(error|fail|failed|rejected|invalid)$/i.test(String(j.status || j.result || ""))) return "rejected";
      return "ok";
    }
    return /^(error|fail|reject|invalid)/i.test(t) ? "rejected" : "ok";
  }
  window.LAOYU_SEND = function (data) {
    if (!window.fetch) return Promise.resolve("unconfirmed");
    var req;
    try {
      req = fetch(LOG_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) })
        .then(function (r) { return r.ok ? r.text().then(read) : r.status < 500 ? "rejected" : "unconfirmed"; })
        .catch(function () { return "unconfirmed"; });
    } catch (e) { return Promise.resolve("unconfirmed"); }
    return Promise.race([req, new Promise(function (res) { setTimeout(function () { res("unconfirmed"); }, WAIT); })]);
  };

  /* Words often typed apart or misspelt on the shop floor */
  var ALIAS = [[/\bdown[\s-]+time\b/g, "downtime"], [/\b(?:break|brake)[\s-]*down(s?)\b/g, "breakdown$1"], [/\bhand[\s-]+over\b/g, "handover"],
    [/\bman[\s-]+power\b/g, "manpower"], [/\bspread[\s-]+sheet(s?)\b/g, "spreadsheet$1"], [/\bwork[\s-]+flow(s?)\b/g, "workflow$1"], [/\bre[\s-]+work\b/g, "rework"]];
  function alias(s) { s = String(s || "").toLowerCase(); ALIAS.forEach(function (a) { s = s.replace(a[0], a[1]); }); return s; }
  /* true when a and b differ by one letter (added, missing, changed or swapped) */
  function near(a, b) {
    if (a === b) return true;
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, x = a.length, y = b.length;
    while (i < x && i < y && a[i] === b[i]) i++;
    if (x === y) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    return x > y ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  /* Corrects long words (6+ letters, same first letter) against a word list.
     Use it only when the words as typed found nothing. */
  function fix(s, words) {
    var vocab = words.filter(function (w) { return /^[a-z]{6,}$/.test(w); });
    return alias(s).replace(/[a-z]{6,}/g, function (t) {
      if (vocab.indexOf(t) > -1) return t;
      for (var i = 0; i < vocab.length; i++) if (vocab[i][0] === t[0] && near(t, vocab[i])) return vocab[i];
      return t;
    });
  }
  /* The best reading of a search: as typed, else tidied, else corrected, so that
     at least one text in hays holds every word. Nothing fits: returned as typed. */
  function query(q, hays) {
    q = String(q || "").toLowerCase().trim();
    function ok(t) {
      var w = t.split(/[\s,，、]+/).filter(Boolean);
      return hays.some(function (h) { return w.every(function (x) { return h.indexOf(x) > -1; }); });
    }
    if (!q || ok(q)) return q;
    var a = alias(q); if (ok(a)) return a;
    var f = fix(a, hays.join(" ").match(/[a-z]{6,}/g) || []); if (ok(f)) return f;
    var d = f.replace(/\b(?:machine )?breakdowns?\b/g, "downtime"); return ok(d) ? d : q;
  }
  window.LAOYU_SPELL = { alias: alias, fix: fix, query: query };

  /* Questions about defeating a safety device always get a clear "don't", whichever assistant is open */
  var SAFETY = (function () {
    var act = "(?:bypass\\w*|by-pass\\w*|overrid\\w*|disabl\\w*|defeat\\w*|remov\\w*|skip\\w*|jumper\\w*|disconnect\\w*|cheat\\w*|trick\\w*|ignor\\w*|without|tap(?:e|ed|ing)|switch(?:ed|ing)? off|turn(?:ed|ing)? off)",
        dev = "(?:interlocks?|light curtains?|e-?stops?|emergency stops?|lock-?out|loto|machine guards?|guards?|safety[ -](?:interlock|guard|switch|device|system|door|sensor|gate|relay|circuit|lock|curtain|feature)\\w*)",
        za = "(?:绕过|屏蔽|短接|拆掉|拆除|跳过|关掉|关闭|禁用|取消|不用|忽略)", zd = "(?:安全装置|安全门|安全开关|安全联锁|安全光幕|联锁|互锁|防护罩|防护门|光幕|急停|上锁挂牌)";
    return [new RegExp("\\b" + act + "\\b.{0,40}\\b" + dev + "\\b", "i"), new RegExp("\\b" + dev + "\\b.{0,25}\\b" + act + "\\b", "i"),
      new RegExp(za + ".{0,10}" + zd), new RegExp(zd + ".{0,10}" + za)];
  })();
  window.LAOYU_UNSAFE = function (text) { return SAFETY.some(function (r) { return r.test(String(text)); }); };
})();
