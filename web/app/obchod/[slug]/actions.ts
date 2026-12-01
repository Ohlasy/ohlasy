import type { IncomingOrder } from "@ohlasy/core/store";
import { useState } from "react";
import { backend } from "@/src/utils";

type DeliveryType = IncomingOrder["deliveryType"];

type OrderState =
  | { tag: "idle" }
  | { tag: "sending" }
  | { tag: "error"; message: string }
  | { tag: "sent"; orderId: number; invoiceUrl: string };

const buildPayload = (formData: FormData): IncomingOrder => {
  const get = (key: string) => (formData.get(key) as string | null) ?? "";
  const deliveryType = get("deliveryType") as DeliveryType;
  return {
    orderedItemId: get("orderedItemId"),
    itemCount: parseInt(get("itemCount"), 10),
    deliveryName: get("deliveryName"),
    deliveryEmail: get("deliveryEmail"),
    deliveryPhone: get("deliveryPhone"),
    deliveryAddress: get("deliveryAddress"),
    deliveryType,
  };
};

export function useOrderSubmission() {
  const [state, setState] = useState<OrderState>({ tag: "idle" });

  const submit = async (formData: FormData) => {
    setState({ tag: "sending" });
    try {
      const response = await backend.store.orders.$post({
        json: buildPayload(formData),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      setState({
        tag: "sent",
        orderId: data.createdOrderId,
        invoiceUrl: data.publicInvoiceUrl,
      });
    } catch (e) {
      console.error(e);
      setState({ tag: "error", message: `${e}` });
    }
  };

  return { state, submit, pending: state.tag === "sending" };
}
