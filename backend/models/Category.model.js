const mongoose = require("mongoose");

const slugify = require("../utils/slugify");

const categoriesSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },
    slug: {
      type: String,
      required: true,
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

categoriesSchema.index(
  { parentId: 1, slug: 1 },
  { unique: true, partialFilterExpression: { isDeleted: false } },
);

categoriesSchema.pre("validate", async function () {
  if (!this.slug && this.name) {
    this.slug = slugify(this.name);
  }

  if (this.parentId) {
    const parentCategory = await this.constructor.findById(this.parentId);

    if (!parentCategory || parentCategory.isDeleted) {
      throw new Error("Parent category not found");
    }

    if (parentCategory.parentId) {
      throw new Error("A subcategory cannot have subcategories");
    }
  }
});

module.exports = mongoose.model("Category", categoriesSchema);
