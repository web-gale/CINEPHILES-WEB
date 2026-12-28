// Solo enlaces públicos. Todo lo incluido en la web será visible en el navegador.
export const community = {
  communityUrl: "https://chat.whatsapp.com/BI5GIZvpdrCChBhzdxe6ft",
  mainGroupUrl:
    "https://chat.whatsapp.com/FfqJOZdkkMP6bpYqNf5hPP?s=cl&p=a&iam=2",
  vipGroupUrl:
    "https://chat.whatsapp.com/JwM6VfsEPMC8J5phlQ9ZtT?s=cl&p=a&iam=2",
  vipByRequest: false,
  vipRequestContact: "", // número internacional, únicamente dígitos
  cinebotGroupUrl:
    "https://chat.whatsapp.com/BDHNj6ab2F5Hja9VItdjTR?s=cl&p=a&iam=2",
  contributorContact: "595976595595",
  instagramUrl: "https://www.instagram.com/kine.x7?dmpr=MTJ2d2htdjh3bjZiYQ==",
  tiktokUrl: "https://www.tiktok.com/@kine.x7?_r=1&_t=ZS-9Cc7ThfhCLf",
  communityLogo: "/claqueta.svg",
  founderName: "Alvaro G.",
  foundedOn: "2025-11-19",
  statistics: {
    Integrantes: 844,
    "Aportes realizados": null,
    "Especiales organizados": null,
  } as Record<string, number | null>,
  socialLinks: [] as { name: string; url: string }[],
  team: [] as { name: string; role: string }[],
};
// Compara fechas de calendario para evitar desfases por la hora o el cambio de horario.
export function daysSinceFoundation(today = new Date()) {
  const day = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(0, (day - Date.parse(community.foundedOn)) / 86_400_000);
}
function contact(number: string, message: string) {
  return /^[1-9]\d{6,14}$/.test(number)
    ? "https://wa.me/" + number + "?text=" + encodeURIComponent(message)
    : "";
}
export const contributor = contact(
  community.contributorContact,
  "¡Hola! Me gustaría formar parte del equipo de aportadores de CINEPHILES. ¿Cuáles son los requisitos para colaborar con la comunidad?",
);
export const vip = community.vipByRequest
  ? contact(
      community.vipRequestContact,
      "¡Hola! Me gustaría solicitar acceso a la Cartelera VIP de CINEPHILES.",
    )
  : community.vipGroupUrl;
export const social = [
  { name: "Instagram · @kine.x7", url: community.instagramUrl },
  { name: "TikTok · @kine.x7", url: community.tiktokUrl },
  ...community.socialLinks,
].filter((item) => item.url.startsWith("https://"));
