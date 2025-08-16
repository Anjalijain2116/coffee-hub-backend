const express = require("express")
const router = express.Router()
const Menu = require("../models/Menu")
const Coffee = require("../models/Coffee")

// GET /api/menu - Get all menu categories
router.get("/", async (req, res) => {
  try {
    const { isActive = true } = req.query

    const filter = {}
    if (isActive !== undefined) filter.isActive = isActive === "true"

    const menus = await Menu.find(filter)
      .populate("items") // This will include the actual coffee items
      .sort({ displayOrder: 1, createdAt: 1 })

    res.json({
      success: true,
      data: menus,
      count: menus.length,
    })
  } catch (error) {
    console.error("Error fetching menu:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching menu",
      error: error.message,
    })
  }
})

// GET /api/menu/:category - Get menu by category
router.get("/:category", async (req, res) => {
  try {
    const { category } = req.params

    const menu = await Menu.findOne({
      category: category.toLowerCase(),
      isActive: true,
    }).populate("items")

    if (!menu) {
      return res.status(404).json({
        success: false,
        message: "Menu category not found",
      })
    }

    res.json({
      success: true,
      data: menu,
    })
  } catch (error) {
    console.error("Error fetching menu category:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching menu category",
      error: error.message,
    })
  }
})

// GET /api/menu/category/:category/items - Get all items in a category
router.get("/category/:category/items", async (req, res) => {
  try {
    const { category } = req.params
    const { page = 1, limit = 10 } = req.query

    // Calculate pagination
    const skip = (Number.parseInt(page) - 1) * Number.parseInt(limit)

    const items = await Coffee.find({
      category: category.toLowerCase(),
      isAvailable: true,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number.parseInt(limit))

    const total = await Coffee.countDocuments({
      category: category.toLowerCase(),
      isAvailable: true,
    })

    res.json({
      success: true,
      data: items,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / Number.parseInt(limit)),
        totalItems: total,
        itemsPerPage: Number.parseInt(limit),
      },
    })
  } catch (error) {
    console.error("Error fetching category items:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching category items",
      error: error.message,
    })
  }
})

// POST /api/menu - Create new menu category (for admin use later)
router.post("/", async (req, res) => {
  try {
    const menu = new Menu(req.body)
    const savedMenu = await menu.save()

    res.status(201).json({
      success: true,
      message: "Menu created successfully",
      data: savedMenu,
    })
  } catch (error) {
    console.error("Error creating menu:", error)
    res.status(400).json({
      success: false,
      message: "Error creating menu",
      error: error.message,
    })
  }
})

module.exports = router
