import { z } from "zod";

export const locationTextLimits = {
  company: 2,
  code: 15,
  location: 10,
  description: 50,
  address1: 50,
  address2: 50,
  address3: 50,
  address4: 50,
  address5: 50,
  postalCode: 20,
  salesPerson: 10,
  deliveryMode: 8,
  country: 50,
} as const;

const text = (name: keyof typeof locationTextLimits, label: string, required = false) =>
  z
    .string()
    .max(
      locationTextLimits[name],
      `${label} must be ${locationTextLimits[name]} characters or fewer.`,
    )
    .refine((value) => !required || value.trim().length > 0, `${label} is required.`);

// Keep Location validation independent of the Detail completeness requirements.
export const customerLocationSchema = z.object({
  company: text("company", "Company", true),
  code: text("code", "Customer code", true),
  location: text("location", "Location", true),
  description: text("description", "Description"),
  address1: text("address1", "Address 1"),
  address2: text("address2", "Address 2"),
  address3: text("address3", "Address 3"),
  address4: text("address4", "Address 4"),
  address5: text("address5", "Address 5"),
  postalCode: text("postalCode", "Postal Code"),
  salesPerson: text("salesPerson", "Sales Person"),
  deliveryMode: text("deliveryMode", "Mode Of Delivery"),
  country: text("country", "Country"),
  email: z.union([z.literal(""), z.email("Enter a valid email address.")]),
  defaultLocation: z.boolean({ error: "Def Loc must be a boolean." }),
  inactive: z.boolean({ error: "Inactive must be a boolean." }),
  isFindStore: z.boolean({ error: "Find a Store must be a boolean." }),
});

export type LocationFieldErrors = Partial<
  Record<keyof z.infer<typeof customerLocationSchema>, string>
>;
