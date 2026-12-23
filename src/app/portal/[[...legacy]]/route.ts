export function GET() {
  return new Response(null, {
    status: 307,
    headers: {
      Location: "/owner",
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
