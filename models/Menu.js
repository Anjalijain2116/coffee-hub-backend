const mongoose = require("mongoose")

// Define the menu schema
const menuSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Menu name is required"],
      trim: true,
      maxlength: [100, "Menu name cannot exceed 100 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["hot-coffee", "cold-coffee", "cup-coffee", "dessert", "combo"],
      lowercase: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, "Description cannot exceed 300 characters"],
    },
    items: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Coffee", // Reference to Coffee model
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    icon: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
)

// Add indexes
menuSchema.index({ category: 1 })
menuSchema.index({ isActive: 1 })
menuSchema.index({ displayOrder: 1 })

const Menu = mongoose.model("Menu", menuSchema)
module.exports = Menu
