import { formatTZS } from "@/lib/money";
import { site } from "@/lib/site";

type OrderForEmail = {
  number: string;
  fullName: string;
  locale: string;
  region: string;
  district: string;
  street: string;
  subtotalTzs: number;
  shippingTzs: number;
  totalTzs: number;
  items: { productName: string; variantLabel: string; quantity: number; unitPriceTzs: number }[];
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const copy = {
  en: {
    confirmSubject: (n: string) => `Order ${n} confirmed — thank you!`,
    confirmTitle: "Thank you for your order",
    confirmBody: "We have received your payment and are preparing your honey.",
    shippedSubject: (n: string) => `Order ${n} is on its way`,
    shippedTitle: "Your honey is on its way",
    shippedBody: "Your order has been dispatched. We will contact you on delivery.",
    items: "Items",
    subtotal: "Subtotal",
    delivery: "Delivery",
    total: "Total",
    deliverTo: "Delivering to",
    view: "View your order",
  },
  sw: {
    confirmSubject: (n: string) => `Oda ${n} imethibitishwa — asante!`,
    confirmTitle: "Asante kwa oda yako",
    confirmBody: "Tumepokea malipo yako na tunaandaa asali yako.",
    shippedSubject: (n: string) => `Oda ${n} iko njiani`,
    shippedTitle: "Asali yako iko njiani",
    shippedBody: "Oda yako imetumwa. Tutawasiliana nawe wakati wa kukabidhi.",
    items: "Bidhaa",
    subtotal: "Jumla ndogo",
    delivery: "Usafirishaji",
    total: "Jumla",
    deliverTo: "Inapelekwa",
    view: "Angalia oda yako",
  },
};

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#fdf8ee;font-family:Georgia,serif;color:#3b2a14">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;padding:32px">
<tr><td style="font-size:22px;color:#b8650b;font-weight:bold">${esc(site.fullName)}</td></tr>
<tr><td style="padding-top:16px;font-size:20px">${esc(title)}</td></tr>
<tr><td style="padding-top:12px;font-family:Arial,sans-serif;font-size:14px;line-height:1.6">${body}</td></tr>
</table></td></tr></table></body></html>`;
}

function orderTable(o: OrderForEmail) {
  const t = o.locale === "sw" ? copy.sw : copy.en;
  const rows = o.items
    .map(
      (i) =>
        `<tr><td>${esc(i.productName)} (${esc(i.variantLabel)}) × ${i.quantity}</td><td align="right">${formatTZS(i.unitPriceTzs * i.quantity, o.locale)}</td></tr>`,
    )
    .join("");
  return `<table width="100%" style="font-size:14px;border-top:1px solid #eee;margin-top:12px">${rows}
<tr><td>${t.subtotal}</td><td align="right">${formatTZS(o.subtotalTzs, o.locale)}</td></tr>
<tr><td>${t.delivery}</td><td align="right">${formatTZS(o.shippingTzs, o.locale)}</td></tr>
<tr><td><b>${t.total}</b></td><td align="right"><b>${formatTZS(o.totalTzs, o.locale)}</b></td></tr></table>
<p>${t.deliverTo}: ${esc(o.fullName)}, ${esc(o.street)}, ${esc(o.district)}, ${esc(o.region)}</p>`;
}

export function orderConfirmationEmail(o: OrderForEmail, orderUrl: string) {
  const t = o.locale === "sw" ? copy.sw : copy.en;
  return {
    subject: t.confirmSubject(o.number),
    html: layout(
      t.confirmTitle,
      `<p>${t.confirmBody}</p><p><b>#${esc(o.number)}</b></p>${orderTable(o)}<p><a href="${esc(orderUrl)}" style="color:#b8650b">${t.view}</a></p>`,
    ),
  };
}

export function orderShippedEmail(o: OrderForEmail, orderUrl: string) {
  const t = o.locale === "sw" ? copy.sw : copy.en;
  return {
    subject: t.shippedSubject(o.number),
    html: layout(
      t.shippedTitle,
      `<p>${t.shippedBody}</p><p><b>#${esc(o.number)}</b></p>${orderTable(o)}<p><a href="${esc(orderUrl)}" style="color:#b8650b">${t.view}</a></p>`,
    ),
  };
}

export function adminNewOrderEmail(o: OrderForEmail, adminUrl: string) {
  return {
    subject: `New paid order ${o.number} — ${formatTZS(o.totalTzs)}`,
    html: layout(`New paid order #${o.number}`, `${orderTable({ ...o, locale: "en" })}<p><a href="${esc(adminUrl)}">Open in dashboard</a></p>`),
  };
}
