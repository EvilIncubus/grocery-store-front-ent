import { t } from "@/i18n";
import type { Email, EmailKind } from "@/api/outbox";
import { formatMoney } from "@/lib/format";

/** Subject and body of each demo email. */
const TEXT: Record<EmailKind, { subject: (id: number) => string; body: (e: Email) => string }> = {
  ORDER_PLACED: {
    subject: (id) => t("We've got your order #{0}", id),
    body: (e) => t("Your order comes to {0}. Pay when you're ready and we'll start packing.", formatMoney(e.total)),
  },
  PAYMENT_RECEIVED: {
    subject: (id) => t("Payment received for order #{0}", id),
    body: (e) => t("Thank you, {0} arrived safely. We'll pick your groceries next.", formatMoney(e.total)),
  },
  PAYMENT_FAILED: {
    subject: (id) => t("Payment failed for order #{0}", id),
    body: () => t("The payment didn't go through. Your order is saved, so you can try again from your orders page."),
  },
  PACKING: {
    subject: (id) => t("Order #{0} is being packed", id),
    body: () => t("Someone is picking your groceries by hand right now."),
  },
  ON_THE_WAY: {
    subject: (id) => t("Order #{0} is on the way", id),
    body: () => t("Your bags have left the shop. See you at the door."),
  },
  DELIVERED: {
    subject: (id) => t("Order #{0} was delivered", id),
    body: () => t("Enjoy! If something was especially good, leave it a review."),
  },
  NEW_ORDER: {
    subject: (id) => t("New order #{0} to pick", id),
    body: (e) => t("{0} paid {1}. The order is waiting on the picking board.", e.firstName ?? "", formatMoney(e.total)),
  },
  CANCELLED: {
    subject: (id) => t("Order #{0} was cancelled", id),
    body: (e) => t("The order for {0} is cancelled. Any payment has been refunded.", formatMoney(e.total)),
  },
};

export const emailSubject = (e: Email) => TEXT[e.kind].subject(e.orderId);
export const emailBody = (e: Email) => TEXT[e.kind].body(e);
