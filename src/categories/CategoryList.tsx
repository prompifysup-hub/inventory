import { CreateButton, DataTable, List, ReferenceManyCount, TextInput } from "prompify-admin-kit/admin";
import type { Category } from "@/types";
import { useTranslate } from "ra-core";

/** Item categories with how many items each holds. */
export const CategoryList = () => {
  const translate = useTranslate();
  return (
  <List
    sort={{ field: "name", order: "ASC" }}
    filters={[<TextInput key="q" source="q" placeholder={translate("pos.search")} label={false} alwaysOn />]}
    actions={<CreateButton />}
    perPage={50}
  >
    <DataTable<Category> rowClick="edit">
      <DataTable.Col source="name" className="font-medium" />
      <DataTable.Col label="resources.products.name" className="text-right" disableSort>
        <ReferenceManyCount reference="products" target="category_id" />
      </DataTable.Col>
    </DataTable>
  </List>
  );
};
