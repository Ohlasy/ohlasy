import type { Book } from "@ohlasy/core/books";
import type { SavedOrder } from "@ohlasy/core/store";
import type { Transaction } from "@ohlasy/core/transactions";
import { fetchAllBooks, fetchBookById } from "./data/books.ts";
import {
  createInvoice,
  createInvoicingSubject,
  type NewInvoice,
  type NewInvoicingSubject,
} from "./data/fakturoid.ts";
import { saveNewOrder } from "./data/orders.ts";
import type { S3UploadProps } from "./data/s3.ts";
import { uploadFileToS3 } from "./data/s3.ts";
import { fetchAllTransactions } from "./data/transactions.ts";
import {
  downloadSlackAttachment,
  sendSlackMessage,
  validateSlackToken,
} from "./slack.ts";

export type Env = {
  Bindings: SideEffects;
};

type SlackEffects = {
  /** Send Slack message to given channel */
  sendSlackMessage(channel: string, text: string): Promise<void>;

  /**
   * Validate given Slack legacy verification token
   *
   * TBD: Convert to simply `getToken` as with the API token below?
   */
  validateSlackToken(token?: string): Promise<boolean>;

  /** Download private Slack attachment */
  downloadSlackAttachment(privateUrl: string): Promise<Uint8Array>;
};

type StoreEffects = {
  /** Get a list of all books sold through our store */
  fetchAllBooks(): Promise<Book[]>;

  /** Get book by database ID */
  fetchBookById(bookId: string): Promise<Book | undefined>;

  /** Create new invoicing subject, returns new subject ID */
  createInvoicingSubject(subject: NewInvoicingSubject): Promise<number>;

  /** Create new invoice, returns public invoice URL */
  createInvoice(invoiceData: NewInvoice): Promise<string>;

  /** Save new order to database */
  saveNewOrder(order: Omit<SavedOrder, "id">): Promise<SavedOrder>;
};

type MoneyEffects = {
  /** Fetch all financial transactions */
  fetchAllTransactions(): Promise<Transaction[]>;

  /** Get Bearer token used to authenticate Fakturoid webhooks */
  getFakturoidWebhookSecret(): Promise<string | undefined>;
};

type OtherEffects = {
  /** Upload file to our S3-like storage */
  uploadFileToS3(props: S3UploadProps): Promise<void>;

  /** Get token needed to access authenticated routes */
  getAPIAccessToken(): Promise<string | undefined>;
};

export type SideEffects = SlackEffects &
  StoreEffects &
  MoneyEffects &
  OtherEffects;

// TBD: Or do we want a generic readEnv (key: string) => val function, perhaps typed?
const getAPIAccessToken = async () => process.env.API_ACCESS_TOKEN;
const getFakturoidWebhookSecret = async () =>
  process.env.FAKTUROID_WEBHOOK_SECRET;

export const liveSideEffects: SideEffects = {
  // Slack
  sendSlackMessage,
  downloadSlackAttachment,
  validateSlackToken,
  // Store
  fetchAllBooks,
  fetchBookById,
  createInvoicingSubject,
  createInvoice,
  saveNewOrder,
  // Money
  fetchAllTransactions,
  getFakturoidWebhookSecret,
  // Others
  uploadFileToS3,
  getAPIAccessToken,
};
