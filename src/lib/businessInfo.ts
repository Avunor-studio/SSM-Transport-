export const ESTABLISHED_YEAR = 2000;

export const DEFAULT_GOOGLE_MAPS_URL =
  "https://maps.app.goo.gl/2t51yFnPhozmYyTm8?g_st=aw";

export const DEFAULT_FULL_ADDRESS =
  "NGGO Nagar, Maruthi Nagar, Moolapalayam, Erode, Tamil Nadu 638002";

export const GOOGLE_MAPS_EMBED_URL =
  "https://maps.google.com/maps?q=SSM+lorry+and+M.sand+supplies,+NGGO+nagar,+Maruthi+Nagar,+Moolapalayam,+Erode,+Tamil+Nadu+638002&t=&z=15&ie=UTF8&iwloc=&output=embed";

export function getBusinessContact() {
  const companyName =
    process.env.NEXT_PUBLIC_COMPANY_NAME?.trim() || "SSM Transport";
  const phone = process.env.NEXT_PUBLIC_PHONE?.trim() || "+919842313766";
  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP?.trim() || "9842313766";
  const stockAddress =
    process.env.NEXT_PUBLIC_STOCK_ADDRESS?.trim() || "Moolapalayam, Erode";
  const fullAddress =
    process.env.NEXT_PUBLIC_FULL_ADDRESS?.trim() || DEFAULT_FULL_ADDRESS;
  const googleMapsUrl =
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL?.trim() || DEFAULT_GOOGLE_MAPS_URL;

  const cleanWa = whatsappNumber.replace(/\D/g, "");
  const telHref = `tel:${phone.replace(/[^\d+]/g, "")}`;

  const createWaUrl = (message?: string) =>
    `https://wa.me/${cleanWa}?text=${encodeURIComponent(
      message ??
        `Hello ${companyName}, I would like to inquire about today's construction material prices and delivery.`
    )}`;

  return {
    companyName,
    alternateName: "SSM Lorry and M.Sand Supplies",
    phone,
    whatsappNumber,
    stockAddress,
    fullAddress,
    googleMapsUrl,
    googleMapsEmbedUrl: GOOGLE_MAPS_EMBED_URL,
    establishedYear: ESTABLISHED_YEAR,
    telHref,
    waUrl: createWaUrl(),
    createWaUrl,
  };
}
