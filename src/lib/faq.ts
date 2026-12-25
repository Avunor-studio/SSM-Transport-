export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "m-sand-vs-p-sand",
    question: "What is the difference between M-Sand and P-Sand?",
    answer:
      "M-Sand (Manufactured Sand) is coarser with cubical particles ideal for high-strength concrete, RCC slabs, columns, and brick masonry. P-Sand (Plastering Sand) is finer and double-sieved specifically for smooth, crack-resistant interior and exterior wall plastering finishes.",
  },
  {
    id: "live-pricing-units",
    question: "How are material prices and units calculated?",
    answer:
      "Our rates reflect live daily quarry and yard pricing in INR. M-Sand, P-Sand, gravel, and blue metal are priced per unit (1 unit is 100 cu.ft). Red clay bricks and fly ash bricks are priced per 3,000 bricks. Hollow bricks and Renacon AAC blocks are priced per brick. UltraTech, Ramco, and Priya cement are priced per 50kg bag.",
  },
  {
    id: "delivery-speed-trucks",
    question: "How fast is delivery and which areas do you serve?",
    answer:
      "Dispatching from our stock yard at Moolapalayam, Erode, we supply all construction materials in and around Erode, Tirupur, and Namakkal Monday through Sunday from 6:00 AM to 8:00 PM. Our in-house tipper fleet covers compact 1-unit residential deliveries up to 6-unit bulk commercial loads without middleman delays.",
  },
  {
    id: "verified-weighbridge",
    question: "Are load quantities and weights verified on delivery?",
    answer:
      "Yes. Every tipper load is dispatched with standardized cubic-foot body measurements and verified weighbridge slips upon request. We supply directly from our quarry partners and yard, guaranteeing honest, full-measure quantities with zero broker short-loading.",
  },
  {
    id: "how-to-order",
    question: "How do I place an order or request a quote?",
    answer:
      "Select your materials and quantities in our Quick Quote calculator to get an instant cost estimate using live rates, then tap Send on WhatsApp. You can also call +919842313766 directly to schedule morning concrete pours or same-day site drops.",
  },
  {
    id: "construction-material-suppliers-erode",
    question:
      "Where is SSM Transport located for construction material supply near Erode?",
    answer:
      "Operating since 2000, SSM Transport (SSM Lorry and M.Sand Supplies) is located at NGGO Nagar, Maruthi Nagar, Moolapalayam, Erode, Tamil Nadu 638002. We supply M-Sand, P-Sand, Gravel, Bricks, and Cement across Erode and nearby towns including Perundurai, Bhavani, Chithode, Modakurichi, Gobichettipalayam, Tirupur, and Namakkal.",
  },
];
