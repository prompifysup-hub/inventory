import {
  ArrayInput,
  AutocompleteInput,
  DateInput,
  NumberInput,
  ReferenceInput,
  SimpleFormIterator,
  TextInput,
} from "prompify-admin-kit/admin";
import { required, minValue, useTranslate } from "ra-core";
import { useWatch } from "react-hook-form";
import { formatMoney } from "@/config/app";

/** Fields of the purchase order form, shared by create and edit. */
export const PurchaseOrderInputs = ({ isCreate = false }: { isCreate?: boolean }) => (
  <>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <TextInput source="reference" helperText={isCreate ? "pos.purchase_orders.reference_help" : undefined} />
      <ReferenceInput source="supplier_id" reference="suppliers" sort={{ field: "name", order: "ASC" }}>
        <AutocompleteInput validate={required()} />
      </ReferenceInput>
      <DateInput source="date" />
      <DateInput source="expected_date" />
    </div>
    <ArrayInput source="items" validate={required()}>
      <SimpleFormIterator inline>
        <ReferenceInput source="product_id" reference="products" sort={{ field: "reference", order: "ASC" }}>
          <AutocompleteInput label="pos.purchase_orders.line_item" validate={required()} className="min-w-56" />
        </ReferenceInput>
        <NumberInput source="quantity" label="resources.purchase_orders.fields.quantity" validate={[required(), minValue(1)]} className="w-28" />
        <NumberInput source="unit_cost" label="resources.purchase_orders.fields.unit_cost" validate={minValue(0)} className="w-32" />
      </SimpleFormIterator>
    </ArrayInput>
    <OrderTotal />
    <TextInput source="notes" multiline />
  </>
);

const OrderTotal = () => {
  const translate = useTranslate();
  const items = (useWatch({ name: "items" }) as { quantity?: number; unit_cost?: number }[] | undefined) || [];
  const total = items.reduce((t, i) => t + Number(i?.quantity || 0) * Number(i?.unit_cost || 0), 0);
  return (
    <p className="text-right text-sm">
      {translate("resources.purchase_orders.fields.total")}:{" "}
      <span className="font-semibold">{formatMoney(total)}</span>
    </p>
  );
};
