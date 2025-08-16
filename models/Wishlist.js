const mongoose = require("mongoose");

// Wishlist Item Schema (can reference Coffee OR Desert based on type)
const wishlistItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: "productType",
  },
  productType: {
    type: String,
    required: true,
    enum: ["Coffee", "Desert"],
  },
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  image: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  description: { type: String, trim: true },
}, { _id: false }); // Disable Mongoose's default _id for each subdoc

// Main Wishlist schema
const wishlistSchema = new mongoose.Schema(
  {
    userId: {
      type: String,   // Can be String or ObjectId (match your User model)
      index: true,
    },
    // sessionId: {
    //   type: String,
    //   index: true,
    // },
    items: [wishlistItemSchema],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast lookup
wishlistSchema.index({ userId: 1 });
// wishlistSchema.index({ sessionId: 1 });
wishlistSchema.index({ "items.productId": 1, "items.productType": 1 });
wishlistSchema.index({ isActive: 1 });

// Optionally, prevent duplicates
// wishlistSchema.pre('save', function(next) {
//   this.items = this.items.filter((v,i,a)=>a.findIndex(t=>(t.productId.toString() === v.productId.toString() && t.productType === v.productType))===i);
//   next();
// });

const Wishlist = mongoose.model("Wishlist", wishlistSchema);
module.exports = Wishlist;
