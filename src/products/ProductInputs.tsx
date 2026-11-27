import { AutocompleteInput, NumberInput, ReferenceInput, SelectInput, TextInput } from "prompify-admin-kit/admin";
import { required } from "ra-core";
import { UNITS } from "@/config/app";

const UNIT_CHOICES = UNITS.map((u) => ({ id: u, name: u }));

/** Item form fields, shared by create and edit. Stock changes through stock movements, not here. */
export const ProductInputs = ({ isCreate = false }: { isCreate?: boolean }) => (
  <div className="flex flex-col gap-4 max-w-3xl">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <TextInput source="sku" validate={required()} />
      <TextInput source="material_id" />
      <TextInput source="reference" validate={required()} />
      <SelectInput source="unit" choices={UNIT_CHOICES} />
      <ReferenceInput source="category_id" reference="categories">
        <AutocompleteInput />
      </ReferenceInput>
      <ReferenceInput source="location_id" reference="locations">
        <AutocompleteInput />
      </ReferenceInput>
      <ReferenceInput source="supplier_id" reference="suppliers">
        <AutocompleteInput />
      </ReferenceInput>
      <NumberInput source="cost" />
      <NumberInput source="reorder_level" helperText="pos.products.reorder_level_help" />
      {isCreate && <NumberInput source="stock" helperText="pos.products.opening_stock_help" />}
    </div>
    <TextInput source="description" multiline />
  </div>
);
