import mongoose from "mongoose";

const tattooStyleCatalogSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },
    styles: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.model("TattooStyleCatalog", tattooStyleCatalogSchema);
