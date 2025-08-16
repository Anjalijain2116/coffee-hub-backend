const mongoose = require("mongoose")

// Define the desert schema
const desertSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Desert name is required"],
      trim: true,
      maxlength: [100, "Desert name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Desert description is required"],
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    price: {
      type: Number,
      required: [true, "Desert price is required"],
      min: [0, "Price cannot be negative"],
    },
    isWishlist: {
      type: Boolean,
      default: false,
    },
    image: {
      type: String,
      required: [true, "Desert image URL is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Desert category is required"],
      enum: ["cake", "pastry", "ice-cream", "cookies", "pudding", "special-desert"],
      lowercase: true,
      default: "special-desert",
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isSpecial: {
      type: Boolean,
      default: false,
    },
    ingredients: [
      {
        type: String,
        trim: true,
      },
    ],
    nutritionInfo: {
      calories: { type: Number, min: 0 },
      sugar: { type: String }, // e.g., "25g"
      fat: { type: String }, // e.g., "15g"
      protein: { type: String }, // e.g., "5g"
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    servingSize: {
      type: String,
      default: "1 piece",
    },
    preparationTime: {
      type: String, // e.g., "15 minutes"
    },
    allergens: [
      {
        type: String,
        enum: ["nuts", "dairy", "eggs", "gluten", "soy"],
      },
    ],
  },
  {
    timestamps: true,
  },
)

// Add indexes for better query performance
desertSchema.index({ category: 1 })
desertSchema.index({ isSpecial: 1 })
desertSchema.index({ isAvailable: 1 })
desertSchema.index({ name: "text", description: "text" }) // For text search

// Create and export the model
const Desert = mongoose.model("Desert", desertSchema)
module.exports = Desert
