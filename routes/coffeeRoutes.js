const express = require("express")
const router = express.Router()
const Coffee = require("../models/Coffee")

// GET /api/coffee - Get all coffees with type parameter
router.get("/", async (req, res) => {
  try {
    const {
      type, // hot-coffee, cold-coffee, cup-coffee, special
      category,
      isSpecial,
      isAvailable,
      search,
      page = 1,
      quantity = 1,
      limit = 20,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query

    // Build filter object
    const filter = {}

    // Handle type parameter
    if (type) {
      if (type === "special") {
        filter.isSpecial = true
      } else if (["hot-coffee", "cold-coffee", "cup-coffee"].includes(type)) {
        filter.category = type
      }
    }

    // Other filters
    if (category && !type) filter.category = category
    if (isSpecial !== undefined) filter.isSpecial = isSpecial === "true"
    if (isAvailable !== undefined) filter.isAvailable = isAvailable === "true"

    // Add text search if search query provided
    if (search) {
      filter.$text = { $search: search }
    }

    // Calculate pagination
    const skip = (Number.parseInt(page) - 1) * Number.parseInt(limit)

    // Build sort object
    const sort = {}
    sort[sortBy] = sortOrder === "desc" ? -1 : 1

    // Execute query
    const coffees = await Coffee.find(filter).sort(sort).skip(skip).limit(Number.parseInt(limit))

    // Get total count for pagination
    const total = await Coffee.countDocuments(filter)

    // Get type-specific counts for frontend
    const typeCounts = await Promise.all([
      Coffee.countDocuments({ category: "hot-coffee", isAvailable: true }),
      Coffee.countDocuments({ category: "cold-coffee", isAvailable: true }),
      Coffee.countDocuments({ category: "cup-coffee", isAvailable: true }),
      Coffee.countDocuments({ isSpecial: true, isAvailable: true }),
    ])

    res.json({
      success: true,
      data: coffees,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / Number.parseInt(limit)),
        totalItems: total,
        itemsPerPage: Number.parseInt(limit),
      },
      typeCounts: {
        "hot-coffee": typeCounts[0],
        "cold-coffee": typeCounts[1],
        "cup-coffee": typeCounts[2],
        special: typeCounts[3],
      },
      appliedFilters: {
        type,
        category,
        isSpecial,
        isAvailable,
        search,
      },
    })
  } catch (error) {
    console.error("Error fetching coffees:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching coffees",
      error: error.message,
    })
  }
})

// GET /api/coffee/types - Get all coffee types with counts
router.get("/types", async (req, res) => {
  try {
    const types = [
      {
        type: "special",
        name: "Special Coffee",
        description: "Our handpicked special coffee selections",
        count: await Coffee.countDocuments({ isSpecial: true, isAvailable: true }),
      },
      {
        type: "hot-coffee",
        name: "Hot Coffee",
        description: "Warm and energizing coffee beverages",
        count: await Coffee.countDocuments({ category: "hot-coffee", isAvailable: true }),
      },
      {
        type: "cold-coffee",
        name: "Cold Coffee",
        description: "Cool and refreshing coffee drinks",
        count: await Coffee.countDocuments({ category: "cold-coffee", isAvailable: true }),
      },
      {
        type: "cup-coffee",
        name: "Cup Coffee",
        description: "Traditional coffee served in cups",
        count: await Coffee.countDocuments({ category: "cup-coffee", isAvailable: true }),
      },
    ]

    res.json({
      success: true,
      data: types,
    })
  } catch (error) {
    console.error("Error fetching coffee types:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching coffee types",
      error: error.message,
    })
  }
})

// GET /api/coffee/wishlist - Get all coffees in wishlist
router.get("/wishlist", async (req, res) => {
  try {
    const coffees = await Coffee.find({ isWishlist: true })
    res.json({
      success: true,
      data: coffees,
    })
  } catch (error) {
    console.error("Error fetching coffees in wishlist:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching coffees in wishlist",
      error: error.message,
    })
  }
})

// POST /api/coffee/wishlist - Add coffee to wishlist
router.patch("/wishlist", async (req, res) => {
  try {
    const coffee = await Coffee.findById(req.body.id);
    if (!coffee) {
      return res.status(404).json({
        success: false,
        message: "Coffee not found"
      });
    }
    const wished = typeof req.body.isWishlist === "boolean" ? req.body.isWishlist : true;
    coffee.isWishlist = wished;
   
    await coffee.save();
    const updatedCoffee = await Coffee.findById(req.body.id);
    res.json({
      success: true,
      message: "Coffee wishlist updated",
      data: updatedCoffee
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating coffee wishlist",
      error: error.message
    });
  }
});


// GET /api/coffee/:id - Get single coffee by ID with detailed info
router.get("/:id", async (req, res) => {
  try {
    const coffee = await Coffee.findById(req.params.id)

    if (!coffee) {
      return res.status(404).json({
        success: false,
        message: "Coffee not found",
      })
    }

    // Get related coffees (same category, excluding current)
    const relatedCoffees = await Coffee.find({
      category: coffee.category,
      _id: { $ne: coffee._id },
      isAvailable: true,
    })
      .limit(4)
      .select("name price image rating")

    res.json({
      success: true,
      data: {
        ...coffee.toObject(),
        relatedCoffees,
      },
    })
  } catch (error) {
    console.error("Error fetching coffee:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching coffee",
      error: error.message,
    })
  }
})

// GET /api/coffee/categories - Get all categories (kept for backward compatibility)
router.get("/categories", async (req, res) => {
  try {
    const categories = await Coffee.distinct("category")

    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const count = await Coffee.countDocuments({
          category,
          isAvailable: true,
        })
        return { category, count }
      }),
    )

    res.json({
      success: true,
      data: categoriesWithCount,
    })
  } catch (error) {
    console.error("Error fetching categories:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching categories",
      error: error.message,
    })
  }
})

// POST /api/coffee - Create new coffee (for admin use later)
router.post("/", async (req, res) => {
  try {
    const coffee = new Coffee(req.body)
    const savedCoffee = await coffee.save()

    res.status(201).json({
      success: true,
      message: "Coffee created successfully",
      data: savedCoffee,
    })
  } catch (error) {
    console.error("Error creating coffee:", error)
    res.status(400).json({
      success: false,
      message: "Error creating coffee",
      error: error.message,
    })
  }
})

module.exports = router
