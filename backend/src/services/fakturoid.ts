// TBD: The auth code here is very crude, can we cache the bearer token?

//
// Subjects
//

import {
  existingInvoiceSchema,
  existingSubjectSchema,
  type NewInvoice,
  type NewSubject,
  type SavedInvoice,
  type SavedSubject,
} from "@ohlasy/core/fakturoid";
import z from "zod";

export async function createInvoicingSubject(
  subject: NewSubject,
): Promise<SavedSubject> {
  const bearerToken = await getBearerTokenFromEnv();
  const response = await fetch(
    "https://app.fakturoid.cz/api/v3/accounts/ohlasyzs/subjects.json",
    {
      method: "POST",
      body: JSON.stringify(subject, null, 2),
      headers: {
        Authorization: `Bearer ${bearerToken}`,
        "Content-Type": "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to create new invoicing subject in Fakturoid: ${response.status} ${response.statusText}`,
    );
  }

  return await response.json().then(existingSubjectSchema.parse);
}

//
// Invoices
//

export async function createInvoice(
  invoiceData: NewInvoice,
): Promise<SavedInvoice> {
  const bearerToken = await getBearerTokenFromEnv();

  const response = await fetch(
    "https://app.fakturoid.cz/api/v3/accounts/ohlasyzs/invoices.json",
    {
      method: "POST",
      body: JSON.stringify(invoiceData),
      headers: {
        Authorization: `Bearer ${bearerToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error("Failed to create Fakturoid invoice.");
  }

  const invoiceUrl = response.headers.get("Location");
  if (!invoiceUrl) {
    throw new Error("Created invoice is missing the Location header.");
  }

  return await fetch(invoiceUrl, {
    headers: { Authorization: `Bearer ${bearerToken}` },
  })
    .then((response) => response.json())
    .then(existingInvoiceSchema.parse);
}

//
// Support
//

async function getBearerToken(clientId: string, clientSecret: string) {
  const base64 = (s: string) => Buffer.from(s).toString("base64");
  const clientData = base64([clientId, clientSecret].join(":"));
  const payload = { grant_type: "client_credentials" };

  const response = await fetch("https://app.fakturoid.cz/api/v3/oauth/token", {
    method: "POST",
    body: JSON.stringify(payload),
    headers: {
      Authorization: `Basic ${clientData}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to get Fakturoid bearer token: ${response.status} ${response.statusText}`,
    );
  }

  const responseSchema = z.object({
    token_type: z.literal("Bearer"),
    access_token: z.string(),
  });

  return await response
    .json()
    .then(responseSchema.parse)
    .then((response) => response.access_token);
}

async function getBearerTokenFromEnv() {
  const clientId = process.env.FAKTUROID_CLIENT_ID ?? "";
  const clientSecret = process.env.FAKTUROID_CLIENT_SECRET ?? "";
  return await getBearerToken(clientId, clientSecret);
}
