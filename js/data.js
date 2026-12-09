/* ===========================================================
   EDEN FASHION TREASURES - EDIT THIS FILE TO CHANGE CONTENT
   - phone: WhatsApp number, country code first, no + or spaces
   - products: images = [front, hover]. Replace the file names
     with your own photos (put them in the /images folder).
   - price: the number only, no naira sign and no commas.
   - priceTo: add this ONLY for a piece that is priced in a
     range. "price" is then the lowest price and "priceTo" the
     highest, so the site shows "From" and asks for a quote.
   =========================================================== */
window.EDEN = {
  phone: "2348103779081",
  phoneDisplay: "+234 810 377 9081",
  email: "edeninspiration28@gmail.com",
  orderEndpoint: "/api/order",
  tagline: "Modest fashion, handcrafted in Ibadan",
  sizes: ["S", "M", "L", "XL", "Custom"],
  sizeChart: [
    { size: "S", uk: "UK 8 – 10", bust: "34\" – 36\"", waist: "27\" – 29\"", hips: "38\" – 40\"" },
    { size: "M", uk: "UK 12 – 14", bust: "38\" – 40\"", waist: "31\" – 33\"", hips: "42\" – 44\"" },
    { size: "L", uk: "UK 16 – 18", bust: "42\" – 44\"", waist: "35\" – 37\"", hips: "46\" – 48\"" },
    { size: "XL", uk: "UK 20 – 22", bust: "46\" – 48\"", waist: "39\" – 41\"", hips: "50\" – 52\"" },
    { size: "Custom", uk: "Made to measure", bust: "Your exact bust", waist: "Your exact waist", hips: "Your exact hips" }
  ],
  categories: ["All", "Bridal", "Asoebi", "Aso-oke", "Corporate"],
  products: [
    { id: 1, name: "Suit", price: 100000, category: "Corporate",
      images: ["images/suit-1.jpg", "images/suit-2.jpg"],
      desc: "A tailored two piece suit in deep burgundy: a structured jacket over wide-leg trousers. Cut for graduations, convocations and any day you need to look the part." },

    { id: 2, name: "Asoebi / Reception dress", price: 250000, category: "Asoebi",
      images: ["images/reception-1.jpg"],
      desc: "A beaded emerald gown with a sculpted organza shoulder drape, a corseted bodice and a sequinned skirt that trails behind you. Made for receptions you want remembered." },

    { id: 3, name: "Bridal dress", price: 350000, priceTo: 500000, category: "Bridal",
      images: ["images/bridal-1.jpg", "images/bridal-2.jpg"],
      desc: "A fitted mermaid gown in white satin with illusion lace sleeves, worn here with a detachable pleated overskirt and train. The price moves with the fabric, the beadwork and the length of the train, so tell us your vision and we will quote it." },

    { id: 4, name: "African prints / asoebi", price: 80000, category: "Asoebi",
      images: ["images/prints-1.jpg"],
      desc: "A print two piece with a shimmer bodice, a ruffled off-shoulder neckline and a long fitted skirt. Easy to repeat across a whole asoebi family in one fabric." },

    { id: 5, name: "Aso-oke panel dress", price: 60000, category: "Aso-oke",
      images: ["images/asooke-1.jpg"],
      desc: "Handwoven aso-oke set in panels down a flared midi dress, finished with folded sleeves. Heritage fabric in a cut you will still reach for long after the ceremony." },

    { id: 6, name: "Two piece", price: 50000, category: "Corporate",
      images: ["images/twopiece-1.jpg"],
      desc: "A blush two piece: a belted peplum top with a soft shimmer, worn over wide-leg trousers. Dressy enough for an event, calm enough for the office." }
  ],
  featuredId: 2,
  newArrivalIds: [3, 2, 1, 5]
};
