/** biome-ignore-all lint/complexity/useLiteralKeys: Just fuck off */

import type { Transaction } from "@ohlasy/core/transactions";
import z from "zod";
import { fetchAllRecords } from "../services/airtable.ts";

export type TransactionFields = z.infer<typeof transactionFields>;
export const transactionFields = z.object({
  Název: z.string(),
  Částka: z.number(),
  "Název projektu": z.array(z.string()).nonempty(),
  "Název kategorie": z.array(z.string()).nonempty(),
  "Účetní rok": z.number(),
  Zadáno: z.iso.datetime(),
});

export const decodeTransaction = (tx: TransactionFields): Transaction => ({
  description: tx["Název"],
  amount: tx["Částka"],
  projectName: tx["Název projektu"][0],
  category: tx["Název kategorie"][0],
  entryDate: tx["Zadáno"],
  accountingYear: tx["Účetní rok"],
});

export const fetchAllTransactions = () =>
  fetchAllRecords({
    appId: "appiin0rENKctI6wC",
    tableId: "tblh4z6s9u5picaGU",
    decoder: (row: unknown) => decodeTransaction(transactionFields.parse(row)),
  });
