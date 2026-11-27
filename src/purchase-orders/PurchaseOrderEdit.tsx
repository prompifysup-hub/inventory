import { DeleteButton, Edit, ReferenceField, SaveButton, SimpleForm } from "prompify-admin-kit/admin";
import { Button } from "prompify-admin-kit/ui/button";
import { useNotify, useRecordContext, useRefresh, useTranslate, useUpdate } from "ra-core";
import { Ban, PackageCheck, Send } from "lucide-react";
import type { PurchaseOrder } from "@/types";
import { PurchaseOrderInputs } from "./PurchaseOrderForm";
import { PurchaseOrderStatusBadge } from "./PurchaseOrderStatusBadge";
import { formatMoney } from "@/config/app";

const isFinal = (status?: PurchaseOrder["status"]) => status === "received" || status === "cancelled";

/** Draft and ordered POs are edited in the form; received and cancelled ones are read-only. */
export const PurchaseOrderEdit = () => (
  <Edit actions={<StatusActions />}>
    <EditOrSummary />
  </Edit>
);

const EditOrSummary = () => {
  const record = useRecordContext<PurchaseOrder>();
  if (!record) return null;
  if (isFinal(record.status)) return <Summary record={record} />;
  return (
    <SimpleForm className="max-w-3xl" toolbar={<Toolbar />}>
      <PurchaseOrderInputs />
    </SimpleForm>
  );
};

const Toolbar = () => (
  <div className="flex items-center justify-between gap-2 pt-4">
    <SaveButton />
    <DeleteButton />
  </div>
);

/** A received or cancelled order: what was ordered, nothing to edit. */
const Summary = ({ record }: { record: PurchaseOrder }) => {
  const translate = useTranslate();
  const t = (key: string) => translate(`resources.purchase_orders.${key}`);
  return (
    <div className="max-w-3xl space-y-4 p-4">
      <p className="text-sm text-muted-foreground">{t(record.status === "received" ? "locked_received" : "locked_cancelled")}</p>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm md:grid-cols-4">
        <dt className="text-muted-foreground">{t("fields.reference")}</dt>
        <dd className="font-medium">{record.reference}</dd>
        <dt className="text-muted-foreground">{t("fields.supplier_id")}</dt>
        <dd>
          <ReferenceField source="supplier_id" reference="suppliers" link={false} />
        </dd>
        <dt className="text-muted-foreground">{t("fields.date")}</dt>
        <dd>{record.date ? new Date(record.date).toLocaleDateString() : "—"}</dd>
        <dt className="text-muted-foreground">{t("fields.total")}</dt>
        <dd className="font-medium">{formatMoney(Number(record.total || 0))}</dd>
      </dl>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="py-2 font-normal">{t("fields.items")}</th>
            <th className="py-2 text-right font-normal">{t("fields.quantity")}</th>
            <th className="py-2 text-right font-normal">{t("fields.unit_cost")}</th>
          </tr>
        </thead>
        <tbody>
          {(record.items || []).map((item, index) => (
            <tr key={index} className="border-b">
              <td className="py-2">
                <ReferenceField record={{ id: index, ...item }} source="product_id" reference="products" link="edit" />
              </td>
              <td className="py-2 text-right">{item.quantity}</td>
              <td className="py-2 text-right">{formatMoney(Number(item.unit_cost || 0))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {record.notes && <p className="text-sm">{record.notes}</p>}
    </div>
  );
};

/** Status badge plus "Mark as ordered" / "Mark as received" (receiving books the items into stock) / "Cancel order". */
const StatusActions = () => {
  const record = useRecordContext<PurchaseOrder>();
  const translate = useTranslate();
  const notify = useNotify();
  const refresh = useRefresh();
  const [update, { isPending }] = useUpdate();
  if (!record) return null;

  const setStatus = (status: PurchaseOrder["status"], message: string) =>
    update(
      "purchase_orders",
      { id: record.id, data: { status, ...(status === "received" ? { received_date: new Date().toISOString() } : {}) }, previousData: record },
      {
        mutationMode: "pessimistic",
        onSuccess: () => {
          notify(message, { type: "success" });
          refresh();
        },
        onError: (error: unknown) => notify(error instanceof Error ? error.message : String(error), { type: "error" }),
      },
    );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <PurchaseOrderStatusBadge status={record.status} />
      {record.status === "draft" && (
        <Button variant="outline" disabled={isPending} onClick={() => setStatus("ordered", translate("resources.purchase_orders.actions.ordered"))}>
          <Send className="mr-1 h-4 w-4" />
          {translate("resources.purchase_orders.actions.mark_ordered")}
        </Button>
      )}
      {!isFinal(record.status) && (
        <Button disabled={isPending || !record.items?.length} onClick={() => setStatus("received", translate("resources.purchase_orders.actions.received"))}>
          <PackageCheck className="mr-1 h-4 w-4" />
          {translate("resources.purchase_orders.actions.mark_received")}
        </Button>
      )}
      {!isFinal(record.status) && (
        <Button
          variant="outline"
          disabled={isPending}
          onClick={() => {
            if (window.confirm(translate("resources.purchase_orders.actions.cancel_confirm"))) {
              setStatus("cancelled", translate("resources.purchase_orders.actions.cancelled"));
            }
          }}
        >
          <Ban className="mr-1 h-4 w-4" />
          {translate("resources.purchase_orders.actions.cancel")}
        </Button>
      )}
    </div>
  );
};
