export type Invoice = {
  id: string;
  customerEmail: string;
  amountCents: number;
  issuedAt: Date;
};

export function createInvoice(customerEmail: string, amountCents: number): Invoice {
  return {
    id: crypto.randomUUID(),
    customerEmail,
    amountCents,
    issuedAt: new Date(),
  };
}
