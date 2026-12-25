import { siteUrl } from "@/lib/siteUrl";

export interface MaterialPageCopy {
  slug: "m-sand" | "p-sand" | "bricks" | "cement";
  materialId: string;
  navLabel: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  heading: string;
  paragraphs: string[];
  unitNote: string;
}

export interface DeliveryPageCopy {
  slug: "erode" | "tirupur" | "namakkal";
  city: string;
  title: string;
  description: string;
  heading: string;
  paragraphs: string[];
}

export const MATERIAL_PAGES: MaterialPageCopy[] = [
  {
    slug: "m-sand",
    materialId: "m-sand",
    navLabel: "M-Sand",
    title: "M-Sand | SSM Transport, Moolapalayam Erode",
    description:
      "M-Sand from the SSM Transport yard at Moolapalayam, Erode. Sold per unit (100 cu.ft), with tipper delivery in and around Erode, Tirupur, and Namakkal.",
    image: "/images/m-sand.jpg",
    imageAlt: "M-Sand at the SSM Transport yard",
    heading: "M-Sand from the Moolapalayam yard",
    paragraphs: [
      "M-Sand (manufactured sand) is the coarser sand SSM Transport supplies for concrete, RCC slabs, columns, and brick masonry. The particles are cubical, which is why it is used where the mix has to carry a load.",
      "The stock sits at the yard in Moolapalayam, Erode. One unit is 100 cubic feet, the same measure used for P-sand, gravel, and blue metal. Tippers from that yard deliver in and around Erode, Tirupur, and Namakkal.",
    ],
    unitNote: "The rate below is for 1 unit, which is 100 cubic feet.",
  },
  {
    slug: "p-sand",
    materialId: "p-sand",
    navLabel: "P-Sand",
    title: "P-Sand | SSM Transport, Moolapalayam Erode",
    description:
      "P-Sand and Special P-Sand from the SSM Transport yard at Moolapalayam, Erode. Sold per unit (100 cu.ft) for plastering, with delivery in and around Erode, Tirupur, and Namakkal.",
    image: "/images/p-sand.jpg",
    imageAlt: "P-Sand at the SSM Transport yard",
    heading: "P-Sand and Special P-Sand",
    paragraphs: [
      "P-Sand (plastering sand) is the finer, double-sieved sand used for interior and exterior wall plaster. It is a different material from M-Sand, which is the coarser sand for concrete and masonry.",
      "The Moolapalayam yard lists two grades, P sand and Special P sand. Both are sold per unit (100 cubic feet). Delivery runs from that Erode yard to sites in and around Erode, Tirupur, and Namakkal.",
    ],
    unitNote: "Each rate below is for 1 unit, which is 100 cubic feet.",
  },
  {
    slug: "bricks",
    materialId: "bricks",
    navLabel: "Bricks",
    title: "Bricks | SSM Transport, Moolapalayam Erode",
    description:
      "Red clay and fly ash bricks per 3,000, plus hollow bricks and Renacon AAC blocks per brick, from SSM Transport at Moolapalayam, Erode.",
    image: "/images/bricks.jpg",
    imageAlt: "Bricks stocked at the SSM Transport yard",
    heading: "Bricks and blocks, with the unit written on the rate",
    paragraphs: [
      "Red clay bricks and fly ash bricks from the Moolapalayam yard are sold per 3,000 bricks. Hollow bricks and Renacon AAC blocks are sold one brick at a time. A per-brick price is not a price for 3,000 bricks.",
      "The yard loads these on its own tippers for sites in and around Erode, Tirupur, and Namakkal. Hours are 6:00 AM to 8:00 PM, every day.",
    ],
    unitNote:
      "Read the unit beside each rate. Red clay and fly ash use 3,000 bricks. Hollow bricks and Renacon AAC blocks use 1 brick.",
  },
  {
    slug: "cement",
    materialId: "cement",
    navLabel: "Cement",
    title: "Cement | SSM Transport, Moolapalayam Erode",
    description:
      "Priya, Ramco, and Ultra Tech cement per 50kg bag from the SSM Transport yard at Moolapalayam, Erode, with delivery in and around Erode, Tirupur, and Namakkal.",
    image: "/images/cement.jpg",
    imageAlt: "Cement bags at the SSM Transport yard",
    heading: "Priya, Ramco, and Ultra Tech cement",
    paragraphs: [
      "The yard sells Priya, Ramco, and Ultra Tech cement by the bag. Each bag listed here is a factory-sealed 50kg bag for concrete and masonry.",
      "Bags leave the Moolapalayam, Erode yard on SSM Transport tippers. The same desk covers sites in and around Erode, Tirupur, and Namakkal, from 6:00 AM to 8:00 PM every day.",
    ],
    unitNote: "Each rate below is for 1 bag (50kg).",
  },
];

export const DELIVERY_PAGES: DeliveryPageCopy[] = [
  {
    slug: "erode",
    city: "Erode",
    title:
      "Construction Material Suppliers in Erode | SSM Transport Moolapalayam",
    description:
      "Construction material suppliers in Erode since 2000 — M-Sand, P-Sand, gravel, bricks, and cement dispatched daily from SSM Transport, NGGO Nagar, Moolapalayam, Erode 638002.",
    heading: "Construction material suppliers in Erode from Moolapalayam yard",
    paragraphs: [
      "Operating since 2000, the SSM Transport (SSM Lorry and M.Sand Supplies) yard is located at NGGO Nagar, Maruthi Nagar, Moolapalayam, Erode 638002. Loads for construction sites in and around Erode — including Perundurai, Bhavani, Chithode, Modakurichi, Surampatti, and Veerappanchatram — are filled at this yard and sent on our own tippers without middleman delays.",
      "The phone that takes the order is the dispatch desk for that yard. Hours are 6:00 AM to 8:00 PM, every day, including early-morning slots for concrete pours. Tippers cover 1-unit residential loads through 6-unit commercial loads.",
      "Sand, gravel, and blue metal are measured as 100 cubic feet to the unit, and a weighbridge slip is available when you ask for one. Brick and cement units are listed on the material pages, so every quote uses the exact yard rate.",
    ],
  },
  {
    slug: "tirupur",
    city: "Tirupur",
    title: "Tirupur delivery | SSM Transport from Erode",
    description:
      "SSM Transport delivers M-sand, P-sand, bricks, and cement to Tirupur from its yard at Moolapalayam, Erode. No separate Tirupur yard is listed.",
    heading: "Tirupur loads leave the Erode yard",
    paragraphs: [
      "SSM Transport does not list a yard in Tirupur. A Tirupur order is booked with the Erode dispatch desk, loaded at Moolapalayam, and carried from there on an SSM tipper.",
      "The rate is the Moolapalayam yard rate. Distance does not create a second price list on this site. Tell the desk the site area in or around Tirupur when you call or send the WhatsApp quote, and they schedule the truck in the same 6:00 AM to 8:00 PM window.",
      "A 1-unit residential load and a load up to 6 units both come from that Erode fleet. If you want the weight checked, ask for the weighbridge slip with the delivery.",
    ],
  },
  {
    slug: "namakkal",
    city: "Namakkal",
    title: "Namakkal delivery | SSM Transport from Erode",
    description:
      "SSM Transport delivers building materials to Namakkal from its yard at Moolapalayam, Erode. Orders are booked on the Erode dispatch number.",
    heading: "Namakkal orders are loaded in Moolapalayam",
    paragraphs: [
      "SSM Transport does not list a yard in Namakkal. Sand, metal, bricks, and cement for a Namakkal site are loaded at Moolapalayam, Erode, then sent out on a yard tipper.",
      "Use the Erode phone number for the booking. The desk is open 6:00 AM to 8:00 PM every day. Give the site area in or around Namakkal with the material and the quantity, in the unit shown on the rate (100 cubic feet, 3,000 bricks, 1 brick, or 1 bag).",
      "The published rates are the yard rates at Moolapalayam. This page does not add a Namakkal surcharge, because the yard has not published one.",
    ],
  },
];

export function getMaterialPage(slug: string): MaterialPageCopy | undefined {
  return MATERIAL_PAGES.find((page) => page.slug === slug);
}

export function getDeliveryPage(slug: string): DeliveryPageCopy | undefined {
  return DELIVERY_PAGES.find((page) => page.slug === slug);
}

export function materialPagePath(materialId: string): string | null {
  const page = MATERIAL_PAGES.find((item) => item.materialId === materialId);
  return page ? `/materials/${page.slug}` : null;
}

export function absoluteUrl(path: string): string {
  if (path === "/") return siteUrl;
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
