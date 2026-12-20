// Billing policy (docs/billing-policy.md): invoices are due 30 days after
// issue, with no longer terms, and are always in USD.
export const PAYMENT_TERMS_DAYS = 30;

export type Invoice = {
  id: string;
  customerEmail: string;
  amountCents: number;
  issuedAt: Date;
  dueAt: Date;
};

export type EmailAttachment = {
  filename: string;
  contentType: string;
  content: string;
};

export type Email = {
  to: string;
  subject: string;
  text: string;
  attachments: EmailAttachment[];
};

export interface Mailer {
  send(email: Email): Promise<void>;
}

export async function createInvoice(
  customerEmail: string,
  amountCents: number,
  mailer: Mailer,
  now: Date = new Date(),
): Promise<Invoice> {
  const issuedAt = new Date(now);
  const dueAt = new Date(issuedAt);
  dueAt.setUTCDate(dueAt.getUTCDate() + PAYMENT_TERMS_DAYS);

  const invoice: Invoice = {
    id: crypto.randomUUID(),
    customerEmail,
    amountCents,
    issuedAt,
    dueAt,
  };

  await mailer.send(invoiceCreatedEmail(invoice));

  return invoice;
}

function invoiceCreatedEmail(invoice: Invoice): Email {
  const amount = formatUsd(invoice.amountCents);
  const due = formatDate(invoice.dueAt);

  return {
    to: invoice.customerEmail,
    subject: `Invoice ${invoice.id}`,
    text: `Your invoice for ${amount} is attached. Payment is due by ${due}.`,
    attachments: [
      {
        filename: `invoice-${invoice.id}.txt`,
        contentType: "text/plain",
        content: renderInvoice(invoice),
      },
    ],
  };
}

function renderInvoice(invoice: Invoice): string {
  return [
    `Invoice ${invoice.id}`,
    `Bill to: ${invoice.customerEmail}`,
    `Issued:  ${formatDate(invoice.issuedAt)}`,
    `Due:     ${formatDate(invoice.dueAt)}`,
    `Amount:  ${formatUsd(invoice.amountCents)}`,
    "",
  ].join("\n");
}

function formatUsd(cents: number): string {
  const dollars = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
  return `${dollars} USD`;
}

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
