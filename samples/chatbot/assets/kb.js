/* Demo knowledge base for an invented store. Same data is mirrored in backend/kb.json. */
window.KB_DEFAULT = [
  { id: "shipping",
    ar: { t: "الشحن والتوصيل", a: "الشحن لكل المحافظات. القاهرة والجيزة من يومين لتلاتة أيام عمل، والمحافظات الباقية من 3 لـ 5 أيام. الشحن مجاني للطلبات فوق 800 جنيه، وتحت كده 60 جنيه.", k: ["شحن", "توصيل", "ديليفري", "هيوصل", "مصاريف", "بتوصلو"] },
    en: { t: "Shipping and delivery", a: "We ship to every governorate. Cairo and Giza take 2 to 3 working days, the rest 3 to 5. Shipping is free over 800 EGP, otherwise 60 EGP.", k: ["ship", "deliver", "delivery", "shipping cost", "arrive"] } },
  { id: "returns",
    ar: { t: "الاسترجاع والاستبدال", a: "تقدر تستبدل أو ترجّع خلال 14 يوم من الاستلام، بشرط المنتج يكون بحالته ومعاه العبوة. المبلغ بيرجع في 5 أيام عمل لنفس وسيلة الدفع.", k: ["استرجاع", "ارجاع", "ارجع", "رجع", "ارجّع", "رجوع", "استبدال", "ترجيع", "مرتجع", "رد فلوس"] },
    en: { t: "Returns and exchanges", a: "You can exchange or return within 14 days of receiving, if the item is unused and in its packaging. Refunds go back to the original payment method in 5 working days.", k: ["return", "exchange", "refund", "money back"] } },
  { id: "payment",
    ar: { t: "طرق الدفع", a: "بنقبل الدفع عند الاستلام، والكروت البنكية، ومحافظ الموبايل. الدفع عند الاستلام فيه رسوم 20 جنيه.", k: ["دفع", "كارت", "فيزا", "كاش", "محفظة", "فودافون كاش", "ادفع"] },
    en: { t: "Payment methods", a: "We accept cash on delivery, bank cards and mobile wallets. Cash on delivery adds a 20 EGP fee.", k: ["pay", "payment", "card", "visa", "cash", "wallet"] } },
  { id: "hours",
    ar: { t: "مواعيد الدعم", a: "فريق الدعم متاح من السبت للخميس، من 10 الصبح لحد 8 بالليل بتوقيت القاهرة. خارج المواعيد سيب طلب تحويل وهنكلمك أول يوم عمل.", k: ["مواعيد", "ساعات", "بتفتحو", "شغالين", "امتى", "فاتحين", "اجازة"] },
    en: { t: "Support hours", a: "Support is available Saturday to Thursday, 10 AM to 8 PM Cairo time. Outside those hours leave a handoff request and we reply next working day.", k: ["hours", "open", "working hours", "when are you"] } },
  { id: "discount",
    ar: { t: "أكواد الخصم", a: "كود WELCOME10 (تجريبي) بيدّيك خصم 10% على أول طلب. الكود مش بيجمع مع العروض التانية.", k: ["خصم", "كود", "كوبون", "عرض", "تخفيض", "اوفر"] },
    en: { t: "Discount codes", a: "The demo code WELCOME10 gives 10% off your first order. It cannot be combined with other offers.", k: ["discount", "code", "coupon", "promo", "offer"] } },
  { id: "warranty",
    ar: { t: "الضمان", a: "الأجهزة عليها ضمان سنة ضد عيوب الصناعة. احتفظ بالفاتورة، وابعتلنا صورة العيب وهنحدد الإصلاح أو الاستبدال.", k: ["ضمان", "عيب", "عطل", "خربان", "مش شغال", "صيانة"] },
    en: { t: "Warranty", a: "Appliances carry a one year warranty against manufacturing defects. Keep your invoice and send us a photo of the issue.", k: ["warranty", "defect", "broken", "repair", "guarantee"] } },
  { id: "greet",
    ar: { t: "ترحيب", a: "أهلًا بيك في دعم ريحانة. اسألني عن الشحن أو الاسترجاع أو الدفع، أو ابعت رقم طلبك زي RH-1042.", k: ["اهلا", "مرحبا", "السلام", "هاي", "صباح", "مساء", "ازيك"] },
    en: { t: "Greeting", a: "Welcome to Rayhana support. Ask about shipping, returns or payment, or send your order number like RH-1042.", k: ["hello", "hi", "hey", "good morning", "good evening"] } },
  { id: "thanks",
    ar: { t: "شكر", a: "العفو! لو احتجت حاجة تانية أنا هنا.", k: ["شكرا", "تسلم", "ميرسي", "جزاك"] },
    en: { t: "Thanks", a: "You are welcome! I am here if you need anything else.", k: ["thanks", "thank you", "thx"] } }
];
window.DEMO_ORDERS = {
  "RH-1042": { st: "shipped", ar: "اتشحن وفي الطريق. متوقع الوصول بعد يومين.", en: "Shipped and on the way. Expected in 2 days.", items: 3 },
  "RH-1043": { st: "prep", ar: "قيد التجهيز في المخزن. هيتشحن خلال يوم.", en: "Being prepared in the warehouse. Ships within a day.", items: 1 },
  "RH-1044": { st: "done", ar: "اتسلّم بنجاح.", en: "Delivered successfully.", items: 2 }
};
