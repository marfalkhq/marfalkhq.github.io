(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var LS = { lang: "mf_bot_lang", kb: "mf_bot_kb", chat: "mf_bot_chat", tk: "mf_bot_tickets" };
  var lang = localStorage.getItem(LS.lang) || "ar";
  var kb = load(LS.kb, null) || JSON.parse(JSON.stringify(window.KB_DEFAULT));
  var chat = load(LS.chat, []);
  var tickets = load(LS.tk, []);
  var pending = null; // handoff flow state

  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var UI = {
    ar: { appTag: "مساعد دعم العملاء", demoBadge: "نموذج تجريبي", byMarfalk: "من مارفالك ↗", backHomeTitle: "الرئيسية",
      heroTitle: "مساعد دعم يرد في ثانية ويحوّلك لإنسان لما يحتاج",
      heroLede: "جرّب «حاضر» على متجر متخيل اسمه «ريحانة». اسأل عن الشحن أو الاسترجاع أو تتبّع طلب (جرّب RH-1042). كل الردود من قاعدة معرفة تقدر تعدّلها بنفسك.",
      botName: "حاضر · دعم ريحانة", clear: "محادثة جديدة", save: "حمّل المحادثة", ph: "اكتب سؤالك هنا", send: "إرسال",
      sTickets: "طلبات التحويل لموظف", sKb: "قاعدة المعرفة", kbHint: "عدّل إجابة وجرّبها في الشات فورًا. التعديلات تتحفظ في متصفحك بس.",
      kbAns: "الإجابة", kbSaveBtn: "احفظ", kbResetBtn: "رجّع الأصل", saved: "اتحفظت.", reset: "رجعت للأصل.",
      noTk: "مفيش طلبات لسه. اكتب «عايز موظف».",
      footNote: "مشروع تجريبي من مارفالك. «حاضر» و«ريحانة» أسماء متخيلة، والطلبات والبيانات مختلقة. لا يتم إرسال أي شيء لأي مكان.",
      welcome: "أهلًا! أنا «حاضر» مساعد دعم ريحانة (نموذج تجريبي). اسألني أو اختار من الاقتراحات.",
      fallback: "مش متأكد إني فهمت. تحب أحوّلك لموظف؟ اكتب «عايز موظف» أو جرّب سؤال تاني.",
      orderTitle: "طلب", orderNotFound: "ملقيتش الطلب ده. الأرقام التجريبية: RH-1042 وRH-1043 وRH-1044.", items: "عدد القطع",
      askName: "تمام، هحوّلك لموظف. اسمك إيه؟", askPhone: "رقم تليفونك للتواصل؟", askIssue: "اكتب مشكلتك في جملة.",
      badPhone: "الرقم مش مظبوط. اكتبه بصيغة 01XXXXXXXXX.", done: "اتسجل طلبك برقم ", doneTail: ". هنكلمك في مواعيد الدعم (بيانات تجريبية، محفوظة في متصفحك بس).",
      cancelled: "تمام، لغيت التحويل.", chips: ["الشحن", "الاسترجاع", "طرق الدفع", "تتبّع طلب RH-1042", "عايز موظف"],
      chipQ: ["الشحن بياخد كام يوم؟", "ازاي أرجّع منتج؟", "بتقبلوا دفع ايه؟", "RH-1042", "عايز موظف"],
      handoffRe: /موظف|بني ادم|شخص حقيقي|خدمه العملاء|كلم/, you: "أنت", bot: "حاضر" },
    en: { appTag: "Customer support assistant", demoBadge: "Demo", byMarfalk: "By Marfalk ↗", backHomeTitle: "Home",
      heroTitle: "A support assistant that answers in a second and hands off to a human when needed",
      heroLede: "Try \"Hadir\" on an invented store called \"Rayhana\". Ask about shipping, returns, or track an order (try RH-1042). Every answer comes from a knowledge base you can edit.",
      botName: "Hadir · Rayhana support", clear: "New chat", save: "Download chat", ph: "Type your question", send: "Send",
      sTickets: "Handoff requests", sKb: "Knowledge base", kbHint: "Edit an answer and test it in the chat right away. Edits stay in your browser only.",
      kbAns: "Answer", kbSaveBtn: "Save", kbResetBtn: "Restore original", saved: "Saved.", reset: "Restored.",
      noTk: "None yet. Type \"talk to a person\".",
      footNote: "A demo project by Marfalk. \"Hadir\" and \"Rayhana\" are invented names and all orders and data are made up. Nothing is sent anywhere.",
      welcome: "Hi! I am Hadir, Rayhana's support assistant (demo). Ask me something or pick a suggestion.",
      fallback: "I am not sure I understood. Want a person to take over? Type \"talk to a person\" or try another question.",
      orderTitle: "Order", orderNotFound: "I could not find that order. Demo numbers: RH-1042, RH-1043, RH-1044.", items: "Items",
      askName: "Sure, I will hand you to a person. What is your name?", askPhone: "A phone number to reach you?", askIssue: "Describe the issue in one sentence.",
      badPhone: "That number looks wrong. Use 01XXXXXXXXX.", done: "Your request is logged as ", doneTail: ". We will call within support hours (demo data, stored in your browser only).",
      cancelled: "Okay, handoff cancelled.", chips: ["Shipping", "Returns", "Payment", "Track order RH-1042", "Talk to a person"],
      chipQ: ["How long does shipping take?", "How do I return an item?", "What payment do you accept?", "RH-1042", "talk to a person"],
      handoffRe: /human|person|agent|representative|real/, you: "You", bot: "Hadir" }
  };
  function u(k) { return UI[lang][k]; }

  /* ---- matching ---- */
  function norm(s) {
    return String(s).toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x660; })
      .replace(/[^\w\u0600-\u06FF\s-]/g, " ").replace(/\s+/g, " ").trim();
  }
  function detect(s) { if (/[\u0600-\u06FF]/.test(s)) return "ar"; return /[a-z]{3}/i.test(s.replace(/RH-?\s?\d+/i, "")) ? "en" : lang; }
  function match(text) {
    var n = norm(text), best = null, bestScore = 0;
    kb.forEach(function (e) {
      var score = 0;
      ["ar", "en"].forEach(function (l) {
        e[l].k.forEach(function (kw) {
          var k = norm(kw);
          if (k && n.indexOf(k) !== -1) score += 1 + Math.min(k.length, 10) / 10;
        });
      });
      if (score > bestScore) { bestScore = score; best = e; }
    });
    return bestScore >= 1 ? best : null;
  }

  /* ---- render ---- */
  function now() { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
  function add(who, text, noSave) {
    var box = $("#msgs"), el = document.createElement("div");
    el.className = "m " + who;
    el.textContent = text;
    var t = document.createElement("small"); t.textContent = now(); el.appendChild(t);
    box.appendChild(el); box.scrollTop = box.scrollHeight;
    if (!noSave) { chat.push({ who: who, text: text, t: now() }); save(LS.chat, chat.slice(-60)); }
  }
  function say(text, delay) {
    var box = $("#msgs"), ty = document.createElement("div");
    ty.className = "m bot"; ty.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    box.appendChild(ty); box.scrollTop = box.scrollHeight;
    setTimeout(function () { ty.remove(); add("bot", text); }, delay == null ? 450 + Math.min(text.length * 6, 700) : delay);
  }
  function renderChat() {
    $("#msgs").innerHTML = "";
    if (!chat.length) { add("bot", u("welcome")); }
    else chat.forEach(function (m) { add(m.who, m.text, true); });
  }
  function renderChips() {
    var c = $("#chips"); c.innerHTML = "";
    u("chips").forEach(function (label, i) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = label;
      b.addEventListener("click", function () { ask(u("chipQ")[i]); });
      c.appendChild(b);
    });
  }
  function renderTickets() {
    var ul = $("#tickets"); ul.innerHTML = "";
    $("#tkHint").textContent = tickets.length ? "" : u("noTk");
    tickets.slice().reverse().forEach(function (t) {
      var li = document.createElement("li"); li.className = "tk";
      li.innerHTML = "<span></span><span></span>";
      li.children[0].textContent = t.id + " · " + t.name;
      li.children[1].textContent = t.phone;
      li.title = t.issue; ul.appendChild(li);
    });
  }
  function renderKb() {
    var sel = $("#kbSel"), cur = sel.value; sel.innerHTML = "";
    kb.forEach(function (e) { var o = document.createElement("option"); o.value = e.id; o.textContent = e[lang].t; sel.appendChild(o); });
    if (cur) sel.value = cur;
    $("#kbAns").value = (kb.filter(function (e) { return e.id === sel.value; })[0] || kb[0])[lang].a;
  }

  /* ---- conversation ---- */
  function ask(text) {
    text = text.trim(); if (!text) return;
    add("me", text);
    var l = detect(text); if (l !== lang && /[a-z]{3}|[\u0600-\u06FF]{3}/i.test(text)) { /* answer in the language of the question */ }
    handle(text, l);
  }
  function handle(text, l) {
    var ul = UI[l];
    if (pending) return flow(text, ul);
    var om = text.toUpperCase().match(/RH-?\s?(\d{3,5})/);
    if (om) {
      var o = window.DEMO_ORDERS["RH-" + om[1]];
      return say(o ? ul.orderTitle + " RH-" + om[1] + ": " + o[l] + "\n" + ul.items + ": " + o.items : ul.orderNotFound);
    }
    if (ul.handoffRe.test(norm(text)) || UI.ar.handoffRe.test(norm(text)) && l === "ar") {
      pending = { step: "name", lang: l }; return say(ul.askName);
    }
    var e = match(text);
    say(e ? e[l].a : ul.fallback);
  }
  function flow(text, ul) {
    var p = pending;
    if (/^(الغاء|إلغاء|cancel)$/i.test(text.trim())) { pending = null; return say(ul.cancelled); }
    if (p.step === "name") { p.name = text.trim().slice(0, 60); p.step = "phone"; return say(ul.askPhone); }
    if (p.step === "phone") {
      var d = text.replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[\s-]/g, "");
      if (!/^(\+?20)?0?1[0125]\d{8}$/.test(d)) return say(ul.badPhone);
      p.phone = "0" + d.replace(/^\+?20/, "").replace(/^0/, ""); p.step = "issue"; return say(ul.askIssue);
    }
    if (p.step === "issue") {
      var id = "T-" + (1000 + tickets.length + 1);
      tickets.push({ id: id, name: p.name, phone: p.phone, issue: text.trim().slice(0, 300) });
      save(LS.tk, tickets); renderTickets(); pending = null;
      say(ul.done + id + ul.doneTail);
    }
  }

  /* ---- language / ui ---- */
  function applyLang() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = u(el.getAttribute("data-i18n")); });
    document.querySelectorAll("[data-i18n-title]").forEach(function (el) { el.title = u(el.getAttribute("data-i18n-title")); });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) { el.placeholder = u(el.getAttribute("data-i18n-ph")); });
    $("#brandName").textContent = lang === "ar" ? "حاضر" : "Hadir";
    $("#langBtn").textContent = lang === "ar" ? "EN" : "عربي";
    document.title = (lang === "ar" ? "مساعد الدعم الذكي" : "Support assistant") + " | " + (lang === "ar" ? "نموذج من مارفالك" : "A Marfalk sample");
    renderChips(); renderTickets(); renderKb();
  }

  $("#form").addEventListener("submit", function (e) { e.preventDefault(); var i = $("#input"); var v = i.value; i.value = ""; ask(v); });
  $("#langBtn").addEventListener("click", function () { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem(LS.lang, lang); applyLang(); });
  $("#clearBtn").addEventListener("click", function () { chat = []; pending = null; save(LS.chat, chat); renderChat(); });
  $("#saveBtn").addEventListener("click", function () {
    var txt = chat.map(function (m) { return "[" + m.t + "] " + (m.who === "me" ? u("you") : u("bot")) + ": " + m.text; }).join("\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain;charset=utf-8" }));
    a.download = "chat.txt"; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  $("#kbSel").addEventListener("change", renderKb);
  $("#kbSave").addEventListener("click", function () {
    var e = kb.filter(function (x) { return x.id === $("#kbSel").value; })[0];
    e[lang].a = $("#kbAns").value.trim() || e[lang].a; save(LS.kb, kb); $("#kbMsg").textContent = u("saved");
  });
  $("#kbReset").addEventListener("click", function () { kb = JSON.parse(JSON.stringify(window.KB_DEFAULT)); localStorage.removeItem(LS.kb); renderKb(); $("#kbMsg").textContent = u("reset"); });

  $("#year").textContent = new Date().getFullYear();
  renderChat(); applyLang();
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: 0.05 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
})();
