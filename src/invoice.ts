export type Invoice = {
  id: string;
  customerEmail: string;
  amountCents: number;
  issuedAt: Date;
  dueAt: Date;
};

export function createInvoice(customerEmail: string, amountCents: number): Invoice {
  return {
    id: crypto.randomUUID(),
    customerEmail,
    amountCents,
    issuedAt: new Date(),
    dueAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
  };
}
