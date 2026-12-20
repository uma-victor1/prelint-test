import { test } from "node:test";
import assert from "node:assert/strict";
import { createInvoice, type Email, type Mailer } from "./invoice.ts";

function fakeMailer() {
  const sent: Email[] = [];
  const mailer: Mailer = {
    async send(email) {
      sent.push(email);
    },
  };
  return { mailer, sent };
}

test("invoice is due 30 days after it is issued", async () => {
  const { mailer } = fakeMailer();
  const now = new Date("2026-01-15T10:00:00Z");

  const invoice = await createInvoice("ada@example.com", 12345, mailer, now);

  assert.deepEqual(invoice.issuedAt, now);
  assert.deepEqual(invoice.dueAt, new Date("2026-02-14T10:00:00Z"));
});

test("due date rolls over month and year boundaries", async () => {
  const { mailer } = fakeMailer();

  const invoice = await createInvoice("ada@example.com", 100, mailer, new Date("2026-12-20T00:00:00Z"));

  assert.deepEqual(invoice.dueAt, new Date("2027-01-19T00:00:00Z"));
});

test("customer is emailed the invoice as an attachment on creation", async () => {
  const { mailer, sent } = fakeMailer();

  const invoice = await createInvoice("ada@example.com", 12345, mailer, new Date("2026-01-15T10:00:00Z"));

  assert.equal(sent.length, 1);
  const [email] = sent;
  assert.equal(email.to, "ada@example.com");
  assert.match(email.subject, new RegExp(invoice.id));
  assert.match(email.text, /\$123\.45 USD/);
  assert.match(email.text, /2026-02-14/);

  assert.equal(email.attachments.length, 1);
  const [attachment] = email.attachments;
  assert.equal(attachment.filename, `invoice-${invoice.id}.txt`);
  assert.match(attachment.content, new RegExp(invoice.id));
  assert.match(attachment.content, /\$123\.45 USD/);
  assert.match(attachment.content, /Due:\s+2026-02-14/);
});

test("createInvoice rejects if the email cannot be sent", async () => {
  const failing: Mailer = {
    async send() {
      throw new Error("smtp down");
    },
  };

  await assert.rejects(createInvoice("ada@example.com", 100, failing), /smtp down/);
});
