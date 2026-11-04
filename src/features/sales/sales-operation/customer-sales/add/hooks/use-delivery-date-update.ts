import { useUpdateSalesOrderDeliveryDateMutation } from "../customer-sales-add-api";
import { customerErrorMessage } from "../../maintenance/customer-maintenance-validation";
import type { SavedSalesOrder } from "../types/saved-sales-order.types";
import type { DeliveryDateUpdate } from "../components/delivery-date-control";

export function useDeliveryDateUpdate({
  savedOrder,
  permitted,
  refetchOrder,
  notify,
}: {
  savedOrder?: SavedSalesOrder;
  permitted: boolean;
  refetchOrder: () => Promise<unknown>;
  notify: (message: string) => void;
}): DeliveryDateUpdate {
  const [update] = useUpdateSalesOrderDeliveryDateMutation();
  const header = savedOrder?.header;
  const enabled =
    permitted &&
    !!header?.transactionType &&
    Number.isSafeInteger(header.transactionNumber) &&
    header.transactionNumber > 0;
  return {
    permitted: enabled,
    async onUpdate(deliveryDate) {
      if (!enabled || !header)
        return {
          success: false,
          message: "A saved order and trusted CO edit permission are required.",
        };
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate) ||
        Number.isNaN(Date.parse(`${deliveryDate}T00:00:00Z`)) ||
        new Date(`${deliveryDate}T00:00:00Z`).toISOString().slice(0, 10) !== deliveryDate
      ) {
        return { success: false, message: "Enter a valid delivery date." };
      }
      try {
        const result = await update({
          transactionType: header.transactionType,
          transactionNumber: header.transactionNumber,
          deliveryDate,
        }).unwrap();
        if (!result.success || result.data === false)
          return { success: false, message: result.message || "Unable to update delivery date." };
        notify(result.message || "Delivery date updated successfully.");
        try {
          await refetchOrder();
        } catch (error) {
          return {
            success: false,
            message: `Delivery date updated, but refreshing the order failed. ${customerErrorMessage(error)}`,
          };
        }
        return { success: true };
      } catch (error) {
        return { success: false, message: customerErrorMessage(error) };
      }
    },
  };
}
