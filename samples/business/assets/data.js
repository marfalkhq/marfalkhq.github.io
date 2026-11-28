/* Invented catalog. p = price per unit in EGP at minimum quantity. */
(function () {
  var cats = {
    box: ["كراتين شحن", "Shipping boxes"], bag: ["أكياس", "Bags"], wrap: ["أغلفة وحماية", "Wrap and protection"], food: ["تغليف أكل", "Food packaging"]
  };
  var P = [];
  function add(id, c, ar, en, size, p, min, feat) { P.push({ id: id, c: c, ar: ar, en: en, size: size, p: p, min: min || 100, f: !!feat }); }
  add("bx1", "box", "كرتونة شحن صغيرة", "Small shipping box", "20×15×10 cm", 6.5, 100, 1);
  add("bx2", "box", "كرتونة شحن وسط", "Medium shipping box", "30×25×15 cm", 9, 100);
  add("bx3", "box", "كرتونة شحن كبيرة", "Large shipping box", "45×35×25 cm", 14, 100);
  add("bx4", "box", "كرتونة بغطاء مطبوع", "Printed-lid box", "25×20×10 cm", 18, 200, 1);
  add("bx5", "box", "كرتونة هدايا مغناطيس", "Magnetic gift box", "22×22×9 cm", 32, 100);
  add("bx6", "box", "كرتونة بيتزا", "Pizza box", "30×30×4 cm", 7.5, 300);
  add("bg1", "bag", "كيس ورق كرافت صغير", "Small kraft bag", "18×8×22 cm", 3.2, 200);
  add("bg2", "bag", "كيس ورق كرافت كبير", "Large kraft bag", "32×12×41 cm", 5.8, 200, 1);
  add("bg3", "bag", "كيس بلاستيك بشريط", "Mailer bag", "30×40 cm", 2.4, 500);
  add("bg4", "bag", "كيس قماش خام مطبوع", "Printed cotton tote", "38×42 cm", 24, 100);
  add("bg5", "bag", "كيس زيب ستاند أب", "Stand-up zip pouch", "14×22 cm", 4.1, 300);
  add("bg6", "bag", "كيس هدايا ورق", "Paper gift bag", "24×10×30 cm", 7, 100);
  add("wr1", "wrap", "بابل راب رول", "Bubble wrap roll", "50 cm × 50 m", 210, 10, 1);
  add("wr2", "wrap", "شريط لاصق شفاف", "Clear tape", "48 mm × 100 m", 14, 36);
  add("wr3", "wrap", "شريط مطبوع", "Printed tape", "48 mm × 100 m", 29, 36);
  add("wr4", "wrap", "ستريتش فيلم", "Stretch film", "50 cm × 300 m", 120, 12);
  add("wr5", "wrap", "ورق تغليف كرافت", "Kraft wrapping paper", "70 cm × 100 m", 160, 10);
  add("wr6", "wrap", "حشو ورق مبشور", "Shredded paper fill", "1 kg", 38, 20);
  add("fd1", "food", "علبة برجر", "Burger box", "12×12×8 cm", 3.6, 500);
  add("fd2", "food", "علبة وجبات بقسمين", "Two-compartment meal box", "24×18×5 cm", 5.2, 300, 1);
  add("fd3", "food", "كوب ورق ساخن 8 أونصة", "Hot paper cup 8 oz", "8 oz", 2.1, 500);
  add("fd4", "food", "كوب بلاستيك بغطاء", "Plastic cup with lid", "16 oz", 2.8, 500);
  add("fd5", "food", "كيس ورق مقاوم للدهون", "Grease-proof paper bag", "14×24 cm", 1.4, 1000);
  add("fd6", "food", "علبة حلويات بنافذة", "Window pastry box", "18×18×7 cm", 6.9, 200);
  window.CATS = cats; window.PRODUCTS = P;
})();
