const mongoose = require("mongoose")
const dotenv = require("dotenv")
const Desert = require("../models/Desert")

// Load environment variables
dotenv.config()

// Sample desert data
const sampleDeserts = [
  {
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with molten chocolate center, served with vanilla ice cream",
    price: 8.99,
    image: "https://c.ndtvimg.com/2020-01/ko06bsh8_lava-cake_625x300_22_January_20.jpg",
    category: "cake",
    isSpecial: true,
    ingredients: ["Dark chocolate", "Butter", "Eggs", "Sugar", "Flour", "Vanilla ice cream"],
    nutritionInfo: {
      calories: 450,
      sugar: "35g",
      fat: "22g",
      protein: "6g",
    },
    rating: 4.8,
    reviewCount: 156,
    servingSize: "1 slice",
    preparationTime: "20 minutes",
    allergens: ["eggs", "dairy", "gluten"],
  },
  {
    name: "Classic Tiramisu",
    description: "Traditional Italian dessert with coffee-soaked ladyfingers and mascarpone cream",
    price: 7.5,
    image: "https://www.cuisinart.com/dw/image/v2/ABAF_PRD/on/demandware.static/-/Sites-us-cuisinart-sfra-Library/default/dwa8fa7eec/images/recipe-Images/classic-tiramisu-recipe.jpg?sw=1200&sh=1200&sm=fit",
    category: "special-desert",
    isSpecial: true,
    ingredients: ["Mascarpone", "Ladyfingers", "Espresso", "Cocoa powder", "Eggs", "Sugar"],
    nutritionInfo: {
      calories: 380,
      sugar: "28g",
      fat: "18g",
      protein: "8g",
    },
    rating: 4.9,
    reviewCount: 203,
    servingSize: "1 portion",
    preparationTime: "4 hours (chilling time)",
    allergens: ["eggs", "dairy", "gluten"],
  },
  {
    name: "Strawberry Cheesecake",
    description: "Creamy cheesecake topped with fresh strawberries and strawberry sauce",
    price: 6.75,
    image: "https://butternutbakeryblog.com/wp-content/uploads/2024/04/roasted-strawberry-cheesecake-slice.jpg",
    category: "cake",
    isSpecial: true,
    ingredients: ["Cream cheese", "Graham crackers", "Fresh strawberries", "Sugar", "Eggs"],
    nutritionInfo: {
      calories: 420,
      sugar: "32g",
      fat: "25g",
      protein: "7g",
    },
    rating: 4.6,
    reviewCount: 89,
    servingSize: "1 slice",
    preparationTime: "6 hours (chilling time)",
    allergens: ["eggs", "dairy", "gluten"],
  },
  {
    name: "Vanilla Bean Crème Brûlée",
    description: "Rich vanilla custard topped with caramelized sugar crust",
    price: 7.25,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSPg0iSyp3de6G00Ua-8GWXbkxZG6PcEE0Tcg&s",
    category: "pudding",
    isSpecial: true,
    ingredients: ["Heavy cream", "Vanilla beans", "Egg yolks", "Sugar"],
    nutritionInfo: {
      calories: 320,
      sugar: "24g",
      fat: "20g",
      protein: "5g",
    },
    rating: 4.7,
    reviewCount: 134,
    servingSize: "1 ramekin",
    preparationTime: "45 minutes",
    allergens: ["eggs", "dairy"],
  },
  {
    name: "Double Chocolate Brownie",
    description: "Fudgy chocolate brownie with chocolate chips, served warm with ice cream",
    price: 5.99,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJJjM8ns54L4nnAPfM1Yqcc-dg9FuCkEXQxg&s",
    category: "cake",
    isSpecial: true,
    ingredients: ["Dark chocolate", "Butter", "Sugar", "Eggs", "Flour", "Chocolate chips"],
    nutritionInfo: {
      calories: 380,
      sugar: "30g",
      fat: "18g",
      protein: "5g",
    },
    rating: 4.5,
    reviewCount: 78,
    servingSize: "1 piece",
    preparationTime: "15 minutes",
    allergens: ["eggs", "dairy", "gluten"],
  },
  {
    name: "Lemon Tart",
    description: "Tangy lemon curd in a buttery pastry shell, topped with meringue",
    price: 6.25,
    image: "https://sugargeekshow.com/wp-content/uploads/2022/02/lemon_tart-25.jpg",
    category: "pastry",
    isSpecial: true,
    ingredients: ["Lemons", "Butter", "Eggs", "Sugar", "Flour", "Meringue"],
    nutritionInfo: {
      calories: 290,
      sugar: "26g",
      fat: "14g",
      protein: "4g",
    },
    rating: 4.4,
    reviewCount: 67,
    servingSize: "1 slice",
    preparationTime: "30 minutes",
    allergens: ["eggs", "dairy", "gluten"],
  },
  {
    name: "Gelato Trio",
    description: "Three scoops of artisanal gelato: vanilla, chocolate, and pistachio",
    price: 8.5,
    image: "https://as2.ftcdn.net/jpg/01/05/90/75/1000_F_105907514_dQpcnccGvsuP2Kzb0NbDkvuTRrY2Wxkz.jpg",
    category: "ice-cream",
    isSpecial: false,
    ingredients: ["Milk", "Cream", "Sugar", "Vanilla", "Cocoa", "Pistachios"],
    nutritionInfo: {
      calories: 350,
      sugar: "28g",
      fat: "16g",
      protein: "6g",
    },
    rating: 4.8,
    reviewCount: 112,
    servingSize: "3 scoops",
    preparationTime: "5 minutes",
    allergens: ["dairy", "nuts"],
  },
  {
    name: "Chocolate Chip Cookies",
    description: "Freshly baked chocolate chip cookies, served warm (6 pieces)",
    price: 4.99,
    image: "https://butternutbakeryblog.com/wp-content/uploads/2023/06/chocolate-chip-cookie-cake.jpg",
    category: "cookies",
    isSpecial: false,
    ingredients: ["Flour", "Butter", "Brown sugar", "Chocolate chips", "Eggs", "Vanilla"],
    nutritionInfo: {
      calories: 320,
      sugar: "22g",
      fat: "15g",
      protein: "4g",
    },
    rating: 4.3,
    reviewCount: 95,
    servingSize: "6 cookies",
    preparationTime: "10 minutes",
    allergens: ["eggs", "dairy", "gluten"],
  },
]

async function seedDeserts() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    console.log("✅ Connected to MongoDB")

    // Clear existing desert data
    await Desert.deleteMany({})
    console.log("🗑️ Cleared existing desert data")

    // Insert desert data
    const insertedDeserts = await Desert.insertMany(sampleDeserts)
    console.log(`🍰 Inserted ${insertedDeserts.length} desert items`)

    console.log("🎉 Desert database seeded successfully!")
    process.exit(0)
  } catch (error) {
    console.error("❌ Error seeding desert database:", error)
    process.exit(1)
  }
}

// Run the seed function
seedDeserts()
