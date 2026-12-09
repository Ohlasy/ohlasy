import type { SideEffects } from "./env.ts";

const toJSON = (val: unknown) => JSON.stringify(val, null, 2);

export const mockEffects: Partial<SideEffects> = {
  async sendSlackMessage(channel, text) {
    console.debug(`Sending Slack message to channel ${channel}: `, text);
  },

  async createInvoicingSubject(subject) {
    console.debug("Creating new invoicing subject: ", toJSON(subject));
    return { ...subject, id: 123 };
  },

  async createInvoice(invoice) {
    console.debug("Creating new invoice: ", toJSON(invoice));
    return {
      ...invoice,
      id: 123,
      pdf_url: "https://invoice.pdf",
      public_html_url: "https://invoice",
    };
  },

  async saveNewOrder(order) {
    console.debug("Creating new order: ", toJSON(order));
    return { ...order, id: 123 };
  },
};
