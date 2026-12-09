import { zValidator } from "@hono/zod-validator";
import type { Book } from "@ohlasy/core/books";
import type { InvoiceLine } from "@ohlasy/core/fakturoid";
import { type IncomingOrder, incomingOrderSchema } from "@ohlasy/core/store";
import { Hono } from "hono";
import type { Env } from "../env.ts";

export const routes = new Hono<Env>()
  //
  // Store index
  //
  .get("/", async (c) => {
    const allBooks = await c.env.fetchAllBooks();
    c.header(
      "Cache-Control",
      "public, s-maxage=86400, stale-while-revalidate=86400",
    );
    return c.json(allBooks);
  })

  //
  // Placing orders
  //
  .post("/orders", zValidator("json", incomingOrderSchema), async (c) => {
    const order = c.req.valid("json");
    const reportError = async (msg: string) =>
      c.env.sendSlackMessage("C07T03A0XEV", msg);

    // Delivery type "post" needs an address
    if (order.deliveryType === "poštou" && !order.deliveryAddress) {
      return c.text("Missing address on an order delivered by post", 400);
    }

    // Fetch book to get price
    const book = await c.env
      .fetchBookById(order.orderedItemId)
      .catch(() => null);
    if (!book?.price) {
      await reportError(
        `Někdo se právě pokusil objednat knihu '${order.orderedItemId}', která neexistuje nebo nemá cenu.`,
      );
      return c.text("Ordered book not found or missing required info", 404);
    }

    // Reject order if book is not in sale
    if (book.state !== "v prodeji") {
      await reportError(
        `Někdo se právě pokusil objednat knihu '${order.orderedItemId}', která není v prodeji.`,
      );
      return c.text("Ordered book is not in sale", 400);
    }

    // Create invoicing subject
    const newSubject = await c.env
      .createInvoicingSubject({
        name: order.deliveryName,
        email: order.deliveryEmail,
        phone: order.deliveryPhone,
      })
      .catch(() => null);

    if (!newSubject) {
      await reportError(
        `Někdo si právě objednával v našem e-shopu (${order.deliveryEmail}), ale nepodařilo se nám založit kontakt ve Fakturoidu.`,
      );
      return c.text("Failed to create new invoicing subject", 500);
    }

    // Create invoice
    const newInvoice = await c.env
      .createInvoice({
        lines: buildInvoiceLines(book, order),
        subject_id: newSubject.id,
        tags: ["knihy"],
      })
      .catch(() => null);

    if (!newInvoice) {
      await reportError(
        `Někdo si právě objednával v našem e-shopu (${order.deliveryEmail}), ale nepodařilo se nám založit fakturu ve Fakturoidu.`,
      );
      return c.text("Failed to create new invoice", 500);
    }

    // Save new order to the database
    const savedOrder = await c.env
      .saveNewOrder({
        ...order,
        status: "nová",
        invoiceUrl: newInvoice.public_html_url,
      })
      .catch(() => null);

    if (!savedOrder) {
      await reportError(
        `Někdo si právě objednával v našem e-shopu (${order.deliveryEmail}), ale nepodařilo se nám uložit objednávku do Airtable.`,
      );
      return c.text("Failed to save new order to the database", 500);
    }

    return c.json(
      {
        createdOrderId: savedOrder.id,
        publicInvoiceUrl: newInvoice.public_html_url,
      },
      201,
    );
  });

export const buildInvoiceLines = (
  book: Pick<Book, "title" | "price">,
  order: Pick<IncomingOrder, "deliveryType" | "itemCount">,
): InvoiceLine[] => {
  const bookLine: InvoiceLine = {
    name: `Kniha ${book.title}`,
    quantity: order.itemCount.toString(),
    unit_name: "ks",
    unit_price: String(book.price),
  };
  const postLine: InvoiceLine = {
    name: "Poštovné a balné",
    quantity: "1",
    unit_name: "ks",
    unit_price: "100",
  };
  return order.deliveryType === "poštou" ? [bookLine, postLine] : [bookLine];
};
