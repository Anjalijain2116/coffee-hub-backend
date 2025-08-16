// Import required packages
const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const dotenv = require("dotenv")

// Load environment variables
dotenv.config()

// Create Express app
const app = express()

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  }),
)
app.use(express.json()) // Parse JSON bodies
app.use(express.urlencoded({ extended: true })) // Parse URL-encoded bodies

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("✅ Connected to MongoDB successfully")
  })
  .catch((error) => {
    console.error("❌ MongoDB connection error:", error)
    process.exit(1)
  })

// Import routes
const menuRoutes = require("./routes/menuRoutes")
const coffeeRoutes = require("./routes/coffeeRoutes")
const desertRoutes = require("./routes/desertRoutes")
const cartRoutes = require("./routes/cartRoutes")
const authRoutes = require("./routes/authRoutes")

// Use routes
app.use("/api/auth", authRoutes)
app.use("/api/menu", menuRoutes)
app.use("/api/coffee", coffeeRoutes)
app.use("/api/desert", desertRoutes)
app.use("/api/cart", cartRoutes)

// Basic route for testing
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Coffee Hub API!",
    version: "1.0.0",
    endpoints: {
      menu: "/api/menu",
      coffee: "/api/coffee",
      desert: "/api/desert",
      cart: "/api/cart",
      auth: "/api/auth",
    },
  })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err.stack)
  res.status(500).json({
    success: false,
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : "Internal server error",
  })
})

// Handle 404 routes
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  })
})

// Start server
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`)
  console.log(`📍 API URL: http://localhost:${PORT}`)
  console.log(`🌐 Environment: ${process.env.NODE_ENV}`)
})
