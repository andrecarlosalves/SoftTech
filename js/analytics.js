// Estrutura de analytics pronta para integração futura.
// Nenhum ID foi configurado. Para ativar, adicione o snippet do Google Tag Manager
// (ou GA4 / Meta Pixel) no <head> do index.html com o ID real da conta.
// Os eventos abaixo já são enviados para window.dataLayer.
export function track(event, data = {}) {
  (window.dataLayer = window.dataLayer || []).push({ event, ...data });
}
