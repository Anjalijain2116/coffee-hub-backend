const mongoose = require("mongoose")

// Cart Item Schema
const cartItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: "productType",
  },
  productType: {
    type: String,
    // required: true,
    enum: ["Coffee", "Desert"],
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  image: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1,
  },
  category: {
    type: String,
    required: true,
  },
})

// Main Cart Schema
const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      // required: true,
      index: true,
    },
    // sessionId: {
    //   type: String,
    //   index: true,
    // },
    items: [cartItemSchema],
    totalItems: {
      type: Number,
      default: 0,
    },
   
    totalPrice: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

// Calculate totals before saving
cartSchema.pre("save", function (next) {
  this.totalItems = this.items.reduce((total, item) => total + item.quantity, 0)
  this.totalPrice = this.items.reduce((total, item) => total + item.price * item.quantity, 0)
  next()
})

const Cart = mongoose.model("Cart", cartSchema)
module.exports = Cart