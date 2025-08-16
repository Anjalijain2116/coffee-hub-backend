const express = require("express")
const router = express.Router()
const Desert = require("../models/Desert")

// GET /api/desert - Get all deserts with type parameter
router.get("/", async (req, res) => {
  try {
    const {
      type, // special, cake, pastry, ice-cream, cookies, pudding
      category,
      isSpecial,
      isAvailable = "true", // Default to true
      search,
      page = 1,
      limit = 20,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query

    console.log("Desert API called with params:", req.query)

    // Build filter object
    const filter = {}

    // Handle type parameter
    if (type) {
      if (type === "special") {
        filter.isSpecial = true
      } else if (["cake", "pastry", "ice-cream", "cookies", "pudding", "special-desert"].includes(type)) {
        filter.category = type
      } else if (type === "dessert" || type === "all-desserts") {
        // Get all desserts regardless of category
        filter.isAvailable = true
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

    console.log("Applied filter:", filter)

    // Calculate pagination
    const skip = (Number.parseInt(page) - 1) * Number.parseInt(limit)

    // Build sort object
    const sort = {}
    sort[sortBy] = sortOrder === "desc" ? -1 : 1

    // Execute query
    const deserts = await Desert.find(filter).sort(sort).skip(skip).limit(Number.parseInt(limit))

    // Get total count for pagination
    const total = await Desert.countDocuments(filter)

    // Get type-specific counts for frontend
    const typeCounts = await Promise.all([
      Desert.countDocuments({ isSpecial: true, isAvailable: true }),
      Desert.countDocuments({ category: "cake", isAvailable: true }),
      Desert.countDocuments({ category: "pastry", isAvailable: true }),
      Desert.countDocuments({ category: "ice-cream", isAvailable: true }),
      Desert.countDocuments({ category: "cookies", isAvailable: true }),
      Desert.countDocuments({ category: "pudding", isAvailable: true }),
      Desert.countDocuments({ isAvailable: true }), // All desserts
    ])

    console.log(`Found ${deserts.length} deserts`)

    res.json({
      success: true,
      data: deserts,
      pagination: {
        currentPage: Number.parseInt(page),
        totalPages: Math.ceil(total / Number.parseInt(limit)),
        totalItems: total,
        itemsPerPage: Number.parseInt(limit),
      },
      typeCounts: {
        special: typeCounts[0],
        cake: typeCounts[1],
        pastry: typeCounts[2],
        "ice-cream": typeCounts[3],
        cookies: typeCounts[4],
        pudding: typeCounts[5],
        "all-desserts": typeCounts[6],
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
    console.error("Error fetching deserts:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching deserts",
      error: error.message,
    })
  }
})

// GET /api/desert/types - Get all desert types with counts
// GET /api/desert/wishlist - Get all deserts in wishlist
router.get("/wishlist", async (req, res) => {
  try {
    const deserts = await Desert.find({ isWishlist: true });
    res.json({
      success: true,
      data: deserts,
    });
  } catch (error) {
    console.error("Error fetching deserts in wishlist:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching deserts in wishlist",
      error: error.message,
    });
  }
});

// PATCH /api/desert/wishlist - Toggle desert wishlist status
router.patch("/wishlist", async (req, res) => {
  try {
    const desert = await Desert.findById(req.body.id);
    if (!desert) {
      return res.status(404).json({
        success: false,
        message: "Desert not found"
      });
    }
    const wished = typeof req.body.isWishlist === "boolean" ? req.body.isWishlist : !desert.isWishlist;
    desert.isWishlist = wished;
    await desert.save();
    res.json({
      success: true,
      message: "Desert wishlist updated",
      data: desert
    });
  } catch (error) {
    console.error("Error updating desert wishlist:", error);
    res.status(500).json({
      success: false,
      message: "Error updating desert wishlist",
      error: error.message,
    });
  }
});

router.get("/types", async (req, res) => {
  try {
    const types = [
      {
        type: "special",
        name: "Special Desserts",
        description: "Our chef's special dessert selections",
        count: await Desert.countDocuments({ isSpecial: true, isAvailable: true }),
      },
      {
        type: "all-desserts",
        name: "All Desserts",
        description: "Complete collection of our desserts",
        count: await Desert.countDocuments({ isAvailable: true }),
      },
      {
        type: "cake",
        name: "Cakes",
        description: "Delicious cakes for every occasion",
        count: await Desert.countDocuments({ category: "cake", isAvailable: true }),
      },
      {
        type: "pastry",
        name: "Pastries",
        description: "Fresh and flaky pastries",
        count: await Desert.countDocuments({ category: "pastry", isAvailable: true }),
      },
      {
        type: "ice-cream",
        name: "Ice Cream",
        description: "Creamy and refreshing ice cream",
        count: await Desert.countDocuments({ category: "ice-cream", isAvailable: true }),
      },
      {
        type: "cookies",
        name: "Cookies",
        description: "Freshly baked cookies",
        count: await Desert.countDocuments({ category: "cookies", isAvailable: true }),
      },
      {
        type: "pudding",
        name: "Puddings",
        description: "Rich and creamy puddings",
        count: await Desert.countDocuments({ category: "pudding", isAvailable: true }),
      },
    ]

    res.json({
      success: true,
      data: types,
    })
  } catch (error) {
    console.error("Error fetching desert types:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching desert types",
      error: error.message,
    })
  }
})

// GET /api/desert/:id - Get single desert by ID with detailed info
router.get("/:id", async (req, res) => {
  try {
    const desert = await Desert.findById(req.params.id)

    if (!desert) {
      return res.status(404).json({
        success: false,
        message: "Desert not found",
      })
    }

    // Get related deserts (same category, excluding current)
    const relatedDeserts = await Desert.find({
      category: desert.category,
      _id: { $ne: desert._id },
      isAvailable: true,
    })
      .limit(4)
      .select("name price image rating")

    res.json({
      success: true,
      data: {
        ...desert.toObject(),
        relatedDeserts,
      },
    })
  } catch (error) {
    console.error("Error fetching desert:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching desert",
      error: error.message,
    })
  }
})

// POST /api/desert - Create new desert (for admin use later)
router.post("/", async (req, res) => {
  try {
    const desert = new Desert(req.body)
    const savedDesert = await desert.save()

    res.status(201).json({
      success: true,
      message: "Desert created successfully",
      data: savedDesert,
    })
  } catch (error) {
    console.error("Error creating desert:", error)
    res.status(400).json({
      success: false,
      message: "Error creating desert",
      error: error.message,
    })
  }
})
router.get("/wishlist", async (req, res) => {
  try {
   const deserts = await Desert.find({ isWishlist: true })
   console.log("Deserts in wishlist:", deserts)
    res.json({
      success: true,
      data: deserts,
    })
  } catch (error) {
    console.error("Error fetching deserts in wishlist:", error)
    res.status(500).json({
      success: false,
      message: "Error fetching deserts in wishlist",
      error: error.message,
    })
  }
})

// POST /api/desert/wishlist - Add desert to wishlist
router.patch("/wishlist", async (req, res) => {
  try {
    const desert = await Desert.findById(req.body.id);
    if (!desert) {
      return res.status(404).json({
        success: false,
        message: "Desert not found"
      });
    }
    const wished = typeof req.body.isWishlist === "boolean" ? req.body.isWishlist : true;
    desert.isWishlist = wished;
    await desert.save();
    res.json({
      success: true,
      message: "Desert wishlist updated",
      data: desert
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating desert wishlist",
      error: error.message
    });
  }
});

// PUT /api/desert/:id - Update desert
router.put("/:id", async (req, res) => {
  try {
    const desert = await Desert.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })

    if (!desert) {
      return res.status(404).json({
        success: false,
        message: "Desert not found",
      })
    }

    res.json({
      success: true,
      message: "Desert updated successfully",
      data: desert,
    })
  } catch (error) {
    console.error("Error updating desert:", error)
    res.status(400).json({
      success: false,
      message: "Error updating desert",
      error: error.message,
    })
  }
})

// DELETE /api/desert/:id - Delete desert
router.delete("/:id", async (req, res) => {
  try {
    const desert = await Desert.findByIdAndDelete(req.params.id)

    if (!desert) {
      return res.status(404).json({
        success: false,
        message: "Desert not found",
      })
    }

    res.json({
      success: true,
      message: "Desert deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting desert:", error)
    res.status(500).json({
      success: false,
      message: "Error deleting desert",
      error: error.message,
    })
  }
})

module.exports = router
