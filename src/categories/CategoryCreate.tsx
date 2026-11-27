import { Create, SimpleForm, TextInput } from "prompify-admin-kit/admin";
import { required } from "ra-core";

export const CategoryCreate = () => (
  <Create redirect="list">
    <SimpleForm>
      <TextInput source="name" label="resources.categories.fields.name" validate={required()} />
    </SimpleForm>
  </Create>
);
