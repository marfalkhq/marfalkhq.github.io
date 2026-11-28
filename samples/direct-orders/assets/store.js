/* دِفّة — نموذج صفحة طلب مباشر من Marfalk */
(function () {
  "use strict";

  var ZONES = [
    { id: "maadi", name: "المعادي", fee: 25, eta: "30–45 دقيقة" },
    { id: "darsalam", name: "دار السلام", fee: 35, eta: "40–55 دقيقة" },
    { id: "downtown", name: "وسط البلد", fee: 45, eta: "45–60 دقيقة" },
    { id: "tagamoa", name: "التجمع الخامس", fee: 55, eta: "55–75 دقيقة" }
  ];
  var MIN_ORDER = 150;
  var WA_NUMBER = ""; // رقم واتساب المطعم — فاضي في النسخة التجريبية

  var MENU = [
    { id: "kebab", cat: "مشويات", name: "كباب لحم بلدي", desc: "450 جم لحم بلدي مفروم طازج على الفحم، مع أرز أو عيش بلدي وسلطة.", price: 320, img: "assets/photos/grill.jpg", badge: "الأكثر طلبًا" },
    { id: "farakh", cat: "مشويات", name: "فراخ مشوية (نصف)", desc: "نصف فرخة متبّلة ليلة كاملة، مشوية على الفحم.", price: 240, img: "assets/photos/grill.jpg" },
    { id: "kfta", cat: "مشويات", name: "كفتة مشوية", desc: "كفتة لحم مفروم بالبقدونس والبصل، 4 أسياخ.", price: 260 },
    { id: "reech", cat: "مشويات", name: "ريش ضاني", desc: "ريش ضاني طازة على الفحم، بالملح والفلفل بس.", price: 380, badge: "طلب خاص" },

    { id: "sb-kebab", cat: "ساندوتشات", name: "ساندوتش كباب", desc: "كباب مشوي في عيش بلدي مع طحينة وسلطة.", price: 120, img: "assets/photos/burger.jpg", addons: [{ label: "جبنة", price: 15 }, { label: "بطاطس جوه الساندوتش", price: 20 }] },
    { id: "sb-shish", cat: "ساندوتشات", name: "ساندوتش شيش طاووق", desc: "شيش فراخ مع تومية ومخلل.", price: 95, addons: [{ label: "جبنة", price: 15 }] },
    { id: "burger", cat: "ساندوتشات", name: "برجر دِفّة", desc: "150 جم لحم، شيدر، صوص خاص، عيش بريوش.", price: 140, img: "assets/photos/burger.jpg", addons: [{ label: "دوبل لحم", price: 45 }, { label: "بيكون", price: 25 }] },

    { id: "tahina", cat: "مقبلات", name: "طحينة", desc: "طحينة بلدي بالليمون.", price: 35 },
    { id: "baba", cat: "مقبلات", name: "بابا غنوج", desc: "باذنجان مشوي بالطحينة.", price: 45 },
    { id: "salad", cat: "مقبلات", name: "سلطة بلدي", desc: "طماطم، خيار، بصل، بقدونس.", price: 40 },
    { id: "fries", cat: "مقبلات", name: "بطاطس محمرة", desc: "بطاطس طازة مقرمشة.", price: 55 },

    { id: "coffee", cat: "مشروبات", name: "قهوة تركي", desc: "قهوة تركي على الرملة.", price: 35, img: "assets/photos/coffee.jpg" },
    { id: "tea", cat: "مشروبات", name: "شاي", desc: "شاي كشري ثقيل.", price: 25 },
    { id: "lemon", cat: "مشروبات", name: "ليمون بالنعناع", desc: "طازج ومثلج.", price: 45 },
    { id: "karkade", cat: "مشروبات", name: "كركديه", desc: "ساقع أو سخن.", price: 40 },

    { id: "omali", cat: "حلو", name: "أم علي", desc: "باللبن والمكسرات، تتحمّر في الطلب.", price: 85, img: "assets/photos/omali.jpg" },
    { id: "basbousa", cat: "حلو", name: "بسبوسة", desc: "بسبوسة سادة بالسمن البلدي.", price: 60 }
  ];

  var LS_ORDERS = "daffa_orders";
  var LS_OFF = "daffa_off";
  var LS_CART = "daffa_cart";

  function money(n) { return n.toLocaleString("en-US") + " ج.م"; }
  function $(s, r) { return (r || document).querySelector(s); }
  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  var off = load(LS_OFF, []);
  var cart = load(LS_CART, []);
  var zone = load("daffa_zone", ZONES[0].id);

  /* ---------- render menu ---------- */
  var cats = ["الكل"].concat(MENU.map(function (m) { return m.cat; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
  var activeCat = "الكل";

  function renderCats() {
    var el = $("#cats");
    el.innerHTML = cats.map(function (c) {
      return '<button class="cat' + (c === activeCat ? " on" : "") + '" data-cat="' + c + '">' + c + "</button>";
    }).join("");
    el.querySelectorAll(".cat").forEach(function (b) {
      b.addEventListener("click", function () { activeCat = b.dataset.cat; renderCats(); renderMenu(); });
    });
  }

  function renderMenu() {
    var groups = {};
    MENU.forEach(function (m) {
      if (activeCat !== "الكل" && m.cat !== activeCat) return;
      (groups[m.cat] = groups[m.cat] || []).push(m);
    });
    var html = "";
    Object.keys(groups).forEach(function (cat) {
      html += '<section class="sec"><div class="sec-h"><h2>' + cat + "</h2><span>" + groups[cat].length + " أصناف</span></div><div class='grid'>";
      groups[cat].forEach(function (m) {
        var isOut = off.indexOf(m.id) > -1;
        html += '<article class="item' + (isOut ? " out" : "") + '">' +
          (m.img ? '<img class="item-thumb" src="' + m.img + '" alt="' + m.name + '" loading="lazy" onerror="this.style.display=\'none\'">' : "") +
          '<div class="item-body"><h3>' + m.name +
          (isOut ? '<span class="tag out">خلصان</span>' : (m.badge ? '<span class="tag">' + m.badge + "</span>" : "")) +
          "</h3><p>" + m.desc + "</p>" +
          '<div class="item-foot"><span class="price">' + money(m.price) + "</span>" +
          (isOut ? "" : '<button class="add" data-add="' + m.id + '">أضف</button>') +
          "</div></div></article>";
      });
      html += "</div></section>";
    });
    $("#menu").innerHTML = html;
    $("#menu").querySelectorAll("[data-add]").forEach(function (b) {
      b.addEventListener("click", function () { addToCart(b.dataset.add); });
    });
  }

  /* ---------- cart ---------- */
  function itemById(id) { return MENU.filter(function (m) { return m.id === id; })[0]; }

  function addToCart(id) {
    var it = itemById(id);
    var line = cart.filter(function (l) { return l.id === id && l.addons.length === 0; })[0];
    if (line) line.qty++;
    else cart.push({ id: id, qty: 1, addons: [], unit: it.price });
    persistCart();
    openCart();
  }

  function persistCart() { save(LS_CART, cart); paintCart(); }

  function cartCount() { return cart.reduce(function (s, l) { return s + l.qty; }, 0); }
  function subtotal() { return cart.reduce(function (s, l) { return s + l.unit * l.qty; }, 0); }
  function zoneObj() { return ZONES.filter(function (z) { return z.id === zone; })[0] || ZONES[0]; }

  function paintCart() {
    $("#cartCount").textContent = cartCount();
    var body = $("#cartBody"), foot = $("#cartFoot");
    if (!cart.length) {
      body.innerHTML = '<div class="empty">السلة فاضية. اختار حاجة من المنيو وابدأ الطلب.</div>';
      foot.innerHTML = '<div class="sum"><span>الحد الأدنى للطلب</span><span>' + money(MIN_ORDER) + "</span></div>" +
        '<button class="go" disabled>أكمل الطلب</button>';
      return;
    }
    body.innerHTML = cart.map(function (l, i) {
      var it = itemById(l.id);
      var addTxt = l.addons.length ? l.addons.map(function (a) { return a.label; }).join(" + ") : "";
      return '<div class="ci"><div class="ci-t"><b>' + it.name + "</b>" +
        (addTxt ? "<small>+ " + addTxt + "</small>" : "") +
        '<div class="qty"><button data-dec="' + i + '">−</button><span>' + l.qty + '</span><button data-inc="' + i + '">+</button></div></div>' +
        '<div class="ci-p">' + money(l.unit * l.qty) + "</div></div>";
    }).join("");
    body.querySelectorAll("[data-inc]").forEach(function (b) {
      b.addEventListener("click", function () { cart[+b.dataset.inc].qty++; persistCart(); });
    });
    body.querySelectorAll("[data-dec]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = +b.dataset.dec; cart[i].qty--;
        if (cart[i].qty < 1) cart.splice(i, 1);
        persistCart();
      });
    });

    var z = zoneObj();
    var sub = subtotal();
    var short = Math.max(0, MIN_ORDER - sub);
    foot.innerHTML =
      '<div class="field"><label>منطقة التوصيل</label><select id="zoneSel">' +
      ZONES.map(function (x) { return '<option value="' + x.id + '"' + (x.id === zone ? " selected" : "") + ">" + x.name + " — " + money(x.fee) + " (" + x.eta + ")</option>"; }).join("") +
      "</select></div>" +
      '<div class="sum"><span>المجموع الفرعي</span><span>' + money(sub) + "</span></div>" +
      '<div class="sum"><span>التوصيل</span><span>' + money(z.fee) + "</span></div>" +
      '<div class="sum total"><span>الإجمالي</span><span>' + money(sub + z.fee) + "</span></div>" +
      (short > 0 ? '<div class="err">ناقص ' + money(short) + " للحد الأدنى</div>" : "") +
      '<button class="go" id="toCheckout"' + (short > 0 ? " disabled" : "") + ">أكمل الطلب</button>";

    $("#zoneSel").addEventListener("change", function (e) { zone = e.target.value; save("daffa_zone", zone); paintCart(); });
    var btn = $("#toCheckout");
    if (btn && short <= 0) btn.addEventListener("click", showCheckout);
  }

  function showCheckout() {
    var z = zoneObj(), sub = subtotal();
    $("#cartBody").innerHTML =
      '<div class="field"><label>الاسم</label><input id="fName" placeholder="اسمك" autocomplete="name"></div>' +
      '<div class="field"><label>رقم الموبايل</label><input id="fPhone" placeholder="01xxxxxxxxx" inputmode="numeric" autocomplete="tel"></div>' +
      '<div class="field"><label>العنوان بالتفصيل</label><textarea id="fAddr" placeholder="الشارع، رقم العمارة، الدور، علامة مميزة"></textarea></div>' +
      '<div class="field"><label>طريقة الدفع</label><div class="pay">' +
      '<label><input type="radio" name="pay" value="cash" checked> كاش عند الاستلام</label>' +
      '<label><input type="radio" name="pay" value="instapay"> إنستاباي</label></div></div>' +
      '<div class="field"><label>ملاحظات للمطبخ (اختياري)</label><input id="fNotes" placeholder="مثال: من غير بصل، شطة زيادة"></div>' +
      '<div class="err" id="cErr"></div>';
    $("#cartFoot").innerHTML =
      '<div class="sum"><span>التوصيل إلى ' + z.name + "</span><span>" + money(z.fee) + "</span></div>" +
      '<div class="sum total"><span>الإجمالي</span><span>' + money(sub + z.fee) + "</span></div>" +
      '<button class="go" id="place">تأكيد الطلب</button>' +
      '<button class="ghost" id="backCart">رجوع للسلة</button>';
    $("#backCart").addEventListener("click", paintCart);
    $("#place").addEventListener("click", placeOrder);
  }

  function placeOrder() {
    var name = $("#fName").value.trim();
    var phone = $("#fPhone").value.replace(/\s/g, "");
    var addr = $("#fAddr").value.trim();
    var notes = $("#fNotes").value.trim();
    var pay = document.querySelector('input[name="pay"]:checked').value;
    var err = $("#cErr");
    if (name.length < 2) { err.textContent = "اكتب اسمك."; return; }
    if (!/^01[0125][0-9]{8}$/.test(phone)) { err.textContent = "رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015."; return; }
    if (addr.length < 8) { err.textContent = "العنوان محتاج تفاصيل أكتر عشان المندوب يوصلك."; return; }

    var z = zoneObj(), sub = subtotal();
    var order = {
      no: 1040 + (load(LS_ORDERS, []).length || 0) + 1,
      ts: Date.now(),
      items: cart.map(function (l) {
        var it = itemById(l.id);
        return { name: it.name, qty: l.qty, unit: l.unit, addons: l.addons.map(function (a) { return a.label; }) };
      }),
      subtotal: sub, fee: z.fee, total: sub + z.fee,
      zone: z.name, payment: pay, name: name, phone: phone, address: addr, notes: notes,
      status: "new"
    };
    var all = load(LS_ORDERS, []);
    all.unshift(order);
    save(LS_ORDERS, all);

    var lines = order.items.map(function (i) { return "• " + i.qty + "× " + i.name + (i.addons.length ? " (" + i.addons.join(", ") + ")" : "") + " — " + money(i.unit * i.qty); }).join("\n");
    var text = "طلب جديد #" + order.no + "\n" + lines + "\n\nالتوصيل: " + order.zone + " — " + money(order.fee) +
      "\nالإجمالي: " + money(order.total) + "\nالدفع: " + (pay === "cash" ? "كاش عند الاستلام" : "إنستاباي") +
      "\nالاسم: " + name + "\nالموبايل: " + phone + "\nالعنوان: " + addr + (notes ? "\nملاحظات: " + notes : "");

    $("#receipt").innerHTML =
      '<div class="row"><span>رقم الطلب</span><b>#' + order.no + "</b></div>" +
      order.items.map(function (i) { return '<div class="row"><span>' + i.qty + "× " + i.name + "</span><span>" + money(i.unit * i.qty) + "</span></div>"; }).join("") +
      '<div class="row"><span>التوصيل · ' + order.zone + "</span><span>" + money(order.fee) + "</span></div>" +
      '<div class="row"><span>الإجمالي</span><b>' + money(order.total) + "</b></div>" +
      '<div class="row"><span>وقت متوقع</span><span>' + z.eta + "</span></div>";

    var wa = $("#waLink");
    if (WA_NUMBER) {
      wa.href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
      wa.style.display = "flex";
    } else {
      wa.style.display = "none";
      $("#doneNote").textContent = "دي نسخة عرض، فمفيش رقم واتساب حقيقي. في النسخة اللي بتتسلّم، الزرار بيفتح محادثة واتساب المطعم والطلب مكتوب جاهز — المطعم يبعت «تم» ويبدأ التحضير. الطلب ده ظاهر دلوقتي في شاشة المطعم.";
    }
    cart = []; persistCart();
    closeCart();
    $("#done").classList.add("on");
  }

  /* ---------- drawer ---------- */
  function openCart() { $("#drawer").classList.add("on"); $("#veil").classList.add("on"); paintCart(); }
  function closeCart() { $("#drawer").classList.remove("on"); $("#veil").classList.remove("on"); }

  $("#openCart").addEventListener("click", openCart);
  $("#closeCart").addEventListener("click", closeCart);
  $("#veil").addEventListener("click", closeCart);
  $("#doneClose").addEventListener("click", function () { $("#done").classList.remove("on"); window.scrollTo({ top: 0, behavior: "smooth" }); });
  $("#footWa").addEventListener("click", function (e) {
    e.preventDefault();
    $("#doneNote").textContent = "في النسخة الحقيقية ده بيفتح واتساب المطعم. النسخة دي عرض من Marfalk.";
    $("#done").classList.add("on");
  });

  renderCats();
  renderMenu();
  paintCart();

  // اختصارات العرض: ?demo=cart / ?demo=checkout
  var q = (location.search || "");
  if (q.indexOf("demo=") > -1) {
    if (!cart.length) {
      cart = [
        { id: "kebab", qty: 1, addons: [], unit: 320 },
        { id: "tahina", qty: 2, addons: [], unit: 35 },
        { id: "sb-kebab", qty: 1, addons: [{ label: "جبنة", price: 15 }], unit: 135 }
      ];
      persistCart();
    }
    openCart();
    if (q.indexOf("checkout") > -1) showCheckout();
  }
})();
