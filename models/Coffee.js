const mongoose = require("mongoose")

// Define the coffee schema
const coffeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Coffee name is required"],
      trim: true,
      maxlength: [100, "Coffee name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Coffee description is required"],
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    price: {
      type: Number,
      required: [true, "Coffee price is required"],
      min: [0, "Price cannot be negative"],
    },
    image: {
      type: String,
      required: [true, "Coffee image URL is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Coffee category is required"],
      enum: ["hot-coffee", "cold-coffee", "cup-coffee", "dessert", "special"],
      lowercase: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isSpecial: {
      type: Boolean,
      default: false,
    },
    isWishlist: {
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
      caffeine: { type: String }, // e.g., "95mg"
      sugar: { type: String }, // e.g., "12g"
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
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields automatically
  },
)

// Add indexes for better query performance
coffeeSchema.index({ category: 1 })
coffeeSchema.index({ isSpecial: 1 })
coffeeSchema.index({ isAvailable: 1 })
coffeeSchema.index({ name: "text", description: "text" }) // For text search

// Create and export the model
const Coffee = mongoose.model("Coffee", coffeeSchema)
module.exports = Coffee
