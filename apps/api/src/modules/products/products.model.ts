import { model, Schema, type InferSchemaType } from "mongoose";

import { DESCRIPTION_MAX_LENGTH, NAME_MAX_LENGTH } from "./products.constants.ts";

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: NAME_MAX_LENGTH },
    description: { type: String, trim: true, maxlength: DESCRIPTION_MAX_LENGTH, default: "" },
    // Money in integer paise (₹499.00 = 49900), never floats.
    pricePaise: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: "pricePaise must be a whole number" },
    },
    imageUrl: { type: String, required: true, trim: true },
    stock: {
      type: Number,
      min: 0,
      default: 0,
      validate: { validator: Number.isInteger, message: "stock must be a whole number" },
    },
    // Out of the shop, but kept: past orders point at it.
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Newest-first list; _id breaks ties between products created in the same millisecond.
productSchema.index({ createdAt: -1, _id: -1 });

export type ProductFields = InferSchemaType<typeof productSchema>;

export const ProductModel = model("Product", productSchema);
