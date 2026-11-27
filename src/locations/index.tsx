import type { ResourceProps } from "ra-core";
import { MapPin } from "lucide-react";
import {
  Create,
  CreateButton,
  DataTable,
  Edit,
  List,
  ReferenceManyCount,
  SelectInput,
  SimpleForm,
  TextInput,
} from "prompify-admin-kit/admin";
import { required, useTranslate } from "ra-core";
import { DEFAULT_LOCATION_TYPE, LOCATION_TYPES } from "@/config/app";

const TYPES = LOCATION_TYPES.map((t) => ({ id: t, name: `resources.locations.types.${t}` }));

const Inputs = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
    <TextInput source="code" validate={required()} helperText="pos.locations.code_help" />
    <TextInput source="warehouse" validate={required()} />
    <TextInput source="zone" />
    <SelectInput source="location_type" choices={TYPES} />
    <TextInput source="notes" multiline className="md:col-span-2" />
  </div>
);

/** Warehouses, zones and bin locations. Items have a location; transfers move them. */
export const locations: ResourceProps = {
  name: "locations",
  recordRepresentation: "code",
  icon: MapPin,
  list: function LocationList() {
    const translate = useTranslate();
    return (
    <List
      sort={{ field: "code", order: "ASC" }}
      filters={[<TextInput key="q" source="q" placeholder={translate("pos.search")} label={false} alwaysOn />]}
      actions={<CreateButton />}
    >
      <DataTable rowClick="edit">
        <DataTable.Col source="code" className="font-medium" />
        <DataTable.Col source="warehouse" />
        <DataTable.Col source="zone" />
        <DataTable.Col source="location_type" />
        <DataTable.Col label="resources.products.name" className="text-right" disableSort>
          <ReferenceManyCount reference="products" target="location_id" />
        </DataTable.Col>
      </DataTable>
    </List>
    );
  },
  create: () => (
    <Create redirect="list">
      <SimpleForm defaultValues={{ location_type: DEFAULT_LOCATION_TYPE }}>
        <Inputs />
      </SimpleForm>
    </Create>
  ),
  edit: () => (
    <Edit>
      <SimpleForm>
        <Inputs />
      </SimpleForm>
    </Edit>
  ),
};
