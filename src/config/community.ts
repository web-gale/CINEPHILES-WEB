// Solo enlaces públicos. Todo lo incluido en la web será visible en el navegador.
export const community = {
  communityUrl: "",
  mainGroupUrl: "",
  vipGroupUrl: "",
  vipByRequest: true,
  vipRequestContact: "", // número internacional, únicamente dígitos
  cinebotGroupUrl: "",
  contributorContact: "",
  instagramUrl: "",
  tiktokUrl: "",
  communityLogo: "/claqueta.svg",
  founderName: "Alvaro G.",
  statistics: {
    Integrantes: null,
    "Aportes realizados": null,
    "Especiales organizados": null,
    "Días de comunidad": null,
  } as Record<string, number | null>,
  socialLinks: [] as { name: string; url: string }[],
  team: [] as { name: string; role: string }[],
};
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
  { name: "Instagram", url: community.instagramUrl },
  { name: "TikTok", url: community.tiktokUrl },
  ...community.socialLinks,
].filter((item) => item.url.startsWith("https://"));
