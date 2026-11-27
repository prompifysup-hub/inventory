import { Edit, ReferenceManyField, SimpleForm, TextInput } from "prompify-admin-kit/admin";
import { required, Translate } from "ra-core";
import { Link } from "react-router";
import type { Product } from "@/types";

/** Rename a category and see its items (click one to open it). */
export const CategoryEdit = () => (
  <Edit>
    <div className="flex flex-col lg:flex-row items-start gap-8">
      <SimpleForm className="w-full max-w-md">
        <TextInput source="name" label="resources.categories.fields.name" validate={required()} />
      </SimpleForm>

      <ReferenceManyField
        reference="products"
        target="category_id"
        perPage={100}
        sort={{ field: "reference", order: "ASC" }}
        render={({ data }) => (
          <div className="w-full max-w-lg p-4">
            <h3 className="font-semibold text-sm mb-2">
              <Translate i18nKey="resources.products.name" options={{ smart_count: 2 }} />
            </h3>
            {!data?.length && (
              <p className="text-sm text-muted-foreground">
                <Translate i18nKey="resources.categories.empty">No items in this category yet.</Translate>
              </p>
            )}
            <ul className="divide-y rounded-md border">
              {(data as Product[] | undefined)?.map((product) => (
                <li key={product.id}>
                  <Link to={`/products/${product.id}`} className="flex items-center justify-between gap-3 px-3 py-2 hover:bg-muted">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{product.reference}</span>
                      <span className="block text-xs text-muted-foreground">{product.sku}</span>
                    </span>
                    <span className={product.low_stock ? "text-sm font-semibold text-destructive" : "text-sm"}>
                      {product.stock} {product.unit ?? ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      />
    </div>
  </Edit>
);
