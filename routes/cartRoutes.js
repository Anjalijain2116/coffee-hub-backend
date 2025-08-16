const express = require("express")
const router = express.Router()
const Cart = require("../models/Cart")

console.log("🛒 Cart routes file loaded")

// Helper to generate a guest session ID
// const generateSessionId = () => {
//   return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
// }

// Find cart by userId (logged-in) or sessionId (guest)
const findCart = async (userId) => {
  if (userId) {
    return await Cart.findOne({ userId })
  } 
  return null
}

// Helper: calculate subtotal, discount, and total with  code
const cartSummary = (cart) => {
  const subtotal = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )
  let discount = 0
  
  const total = Math.max(0, subtotal - discount)
  return { subtotal, discount, total }
}

// GET /api/cart - Get cart with optional
router.get("/", async (req, res) => {
  try {
    const { userId } = req.query
    let cart = await findCart(userId)
    // let newSessionId = sessionId

    if (!cart) {
      if (!userId) {
        return res.status(404).json({ success: false, message: "Cart not found" })
      }
      cart = new Cart({ userId, items: [] })
      await cart.save()
    }

    const summary = cartSummary(cart)
    res.json({
      success: true,
      data: cart,
      ...summary,
    })
  } catch (error) {
    console.error("❌ Error fetching cart:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching cart",
      error: error.message,
    })
  }
})

// POST /api/cart/add - Add item to cart, support  param in body
router.post("/add", async (req, res) => {
  try {
    const { userId, productId, productType, name, price, quantity, image, category } = req.body

    if (!productId) {
      return res.status(400).json({ success: false, message: "productId is required" })
    }

    // let finalSessionId = sessionId
    if (!userId) {
      return res.status(400).json({ success: false, message: "userId is required" })
    }
    let cart = await findCart(userId)
    if (!cart) {
      cart = new Cart({ userId, items: [] })
    }

    const existingItem = cart.items.find(item => item.productId.toString() === productId.toString())
    if (existingItem) {
      existingItem.quantity += quantity
    } else {
      cart.items.push({ productId, name, price, quantity, image, category })
    }

    await cart.save()
    const summary = cartSummary(cart)
    res.json({
      success: true,
      message: "Item added to cart",
      data: cart,
      ...summary,
    })
  } catch (error) {
    console.error("❌ Error adding to cart:", error)
    res.status(500).json({
      success: false,
      message: "Error adding to cart",
      error: error.message,
    })
  }
})

// PUT /api/cart/update - Update item quantity
router.put("/update", async (req, res) => {
  try {
    const { userId, productId, quantity } = req.body

    if (!productId) {
      return res.status(400).json({ success: false, message: "productId is required" })
    }
    if (!userId) {
      return res.status(400).json({ success: false, message: "userId is required" })
    }

    const cart = await findCart(userId)
    if (!cart) {
      return res.status(404).json({ success: false, message: "Cart not found" })
    }

    const item = cart.items.find(item => item.productId.toString() === productId.toString())
    if (item) {
      item.quantity = Number.parseInt(quantity)
      if (item.quantity <= 0) {
        cart.items = cart.items.filter(item => item.productId.toString() !== productId.toString())
      }
    }

    await cart.save()
    const summary = cartSummary(cart  )
    res.json({
      success: true,
      message: "Cart updated",
      data: cart,
      ...summary,
    })
  } catch (error) {
    console.error("❌ Error updating cart:", error)
    res.status(500).json({
      success: false,
      message: "Error updating cart",
      error: error.message,
    })
  }
})



// DELETE /api/cart/remove/:productId - Remove item, 
router.delete("/remove/:productId", async (req, res) => {
  try {
    const { userId } = req.query
    const { productId } = req.params

    if (!userId) {
      return res.status(400).json({ success: false, message: "userId is required" })
    }

    const cart = await findCart(userId)
    if (!cart) {
      return res.status(404).json({ success: false, message: "Cart not found" })
    }

    cart.items = cart.items.filter(item => item.productId.toString() !== productId.toString())
    await cart.save()

    const summary = cartSummary(cart)
    res.json({
      success: true,
      message: "Item removed",
      data: cart,
      ...summary,
    })
  } catch (error) {
    console.error("❌ Error removing item:", error)
    res.status(500).json({
      success: false,
      message: "Error removing item",
      error: error.message,
    })
  }
})

// DELETE /api/cart/clear - Clear cart
router.delete("/clear", async (req, res) => {
  try {
    const { userId } = req.query
    if (!userId) {
      return res.status(400).json({ success: false, message: "userId is required" })
    }
    const cart = await findCart(userId)
    if (!cart) {
      return res.status(404).json({ success: false, message: "Cart not found" })
    }

    cart.items = []
    await cart.save()

    const summary = cartSummary(cart)
    res.json({
      success: true,
      message: "Cart cleared",
      data: cart,
      ...summary,
    })
  } catch (error) {
    console.error("❌ Error clearing cart:", error)
    res.status(500).json({
      success: false,
      message: "Error clearing cart",
      error: error.message,
    })
  }
})

// GET /api/cart/count - Get count, total price (no  needed)
router.get("/count", async (req, res) => {
  try {
    const { userId } = req.query
    if (!userId) {
      return res.json({ success: true, data: { count: 0, totalPrice: 0 } })
    }
    const cart = await findCart(userId)
    if (!cart) {
      return res.json({ success: true, data: { count: 0, totalPrice: 0 } })
    }
    res.json({
      success: true,
      data: {
        count: cart.totalItems,
        totalPrice: cart.totalPrice,
      },
    })
  } catch (error) {
    console.error("❌ Error getting cart count:", error)
    res.status(500).json({
      success: false,
      message: "Error getting cart count",
      error: error.message,
    })
  }
})

// POST /api/cart/summary - Explicit cart summary endpoint
router.post("/summary", async (req, res) => {
  try {
    const { userId } = req.body
    const cart = await findCart(userId)
    if (!cart) {
      return res.status(404).json({ success: false, message: "Cart not found" })
    }
    const summary = cartSummary(cart)
    res.json({ success: true, ...summary, data: cart })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error calculating cart summary",
      error: error.message,
    })
  }
})

console.log("🛒 Cart routes configured")
module.exports = router
