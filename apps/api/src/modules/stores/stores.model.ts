import { model, Schema } from "mongoose";

const storeSchema = new Schema(
  {
    // One store per name, whatever its letter case: "Mumbai" and "mumbai" would be impossible to tell apart.
    name: {
      type: String,
      required: true,
      trim: true,
      index: { unique: true, collation: { locale: "en", strength: 2 } },
    },
    isActive: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);

export const StoreModel = model("Store", storeSchema);
