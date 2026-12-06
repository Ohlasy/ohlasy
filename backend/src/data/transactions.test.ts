import assert from "node:assert";
import test from "node:test";
import { decodeTransaction, transactionFields } from "./transactions.ts";

test("Decode transaction", () => {
  const fields = transactionFields.parse(sampleTx);
  assert.deepStrictEqual(fields, {
    "Název kategorie": ["prodej knih"],
    "Název projektu": ["Příběhy z Ghetta"],
    Název: "eshop #191",
    Zadáno: "2025-02-15T07:52:50.000Z",
    "Účetní rok": 2025,
    Částka: 350,
  });
  const decoded = decodeTransaction(fields);
  assert.deepStrictEqual(decoded, {
    amount: 350,
    category: "prodej knih",
    entryDate: "2025-02-15T07:52:50.000Z",
    description: "eshop #191",
    projectName: "Příběhy z Ghetta",
    accountingYear: 2025,
  });
});

const sampleTx = {
  Zadáno: "2025-02-15T07:52:50.000Z",
  Projekt: ["reci1nMU9ag8kOnM0"],
  "Účetní rok": 2025,
  "Účetní rok (automaticky)": 2025,
  Název: "eshop #191",
  "Datum platby": "2025-02-15",
  "Název kategorie": ["prodej knih"],
  Částka: 350,
  Účet: ["recyLsjt6uFysPoFM"],
  Zadával: {
    id: "usrTRQp5wTMnTyly9",
    email: "zoul@ohlasy.info",
    name: "Tomáš Znamenáček",
  },
  Doklad: [
    {
      id: "attTY3P4JFxS4gzTp",
      url: "https://foo",
      filename: "ohlasyzs-2025-037.pdf",
      size: 64108,
      type: "application/pdf",
      thumbnails: {
        small: {
          url: "https://bar",
          width: 25,
          height: 35,
        },
        large: {
          url: "https://baz",
          width: 512,
          height: 724,
        },
      },
    },
  ],
  Kategorie: ["recZYMDQtH2AdWZj9"],
  "Název projektu": ["Příběhy z Ghetta"],
};
