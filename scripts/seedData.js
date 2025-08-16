const mongoose = require("mongoose")
const dotenv = require("dotenv")
const Coffee = require("../models/Coffee")
const Menu = require("../models/Menu")

// Load environment variables
dotenv.config()

// Sample coffee data
const sampleCoffees = [
  {
    name: "Classic Espresso",
    description: "Rich and bold espresso shot with perfect crema",
    price: 2.5,
    image: "https://media.istockphoto.com/id/664313320/photo/espresso-coffee-cup-with-beans-on-vintage-table.jpg?s=612x612&w=0&k=20&c=kaF8P4KuAlVhAm9zNcq5DxSimOv8w3yVQynS4dwPBHc=",
    category: "hot-coffee",
    isSpecial: true,
    ingredients: ["Espresso beans", "Water"],
    nutritionInfo: {
      calories: 5,
      caffeine: "95mg",
      sugar: "0g",
    },
    rating: 4.8,
  },
  {
    name: "Cappuccino",
    description: "Perfect balance of espresso, steamed milk, and foam",
    price: 4.25,
    image: "https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?cs=srgb&dl=pexels-chevanon-312418.jpg&fm=jpg",
    category: "hot-coffee",
    isSpecial: true,
    ingredients: ["Espresso", "Steamed milk", "Milk foam"],
    nutritionInfo: {
      calories: 120,
      caffeine: "95mg",
      sugar: "8g",
    },
    rating: 4.7,
  },
  {
    name: "Iced Americano",
    description: "Refreshing cold coffee with ice and water",
    price: 3.75,
    image: "https://t4.ftcdn.net/jpg/15/31/87/39/360_F_1531873925_T5U3N7BQtvEhB2Aab5aDRfp3YMmK7F1Y.jpg",
    category: "cold-coffee",
    isSpecial: false,
    ingredients: ["Espresso", "Cold water", "Ice"],
    nutritionInfo: {
      calories: 10,
      caffeine: "95mg",
      sugar: "0g",
    },
    rating: 4.5,
  },
  {
    name: "Caramel Frappuccino",
    description: "Blended coffee with caramel and whipped cream",
    price: 5.5,
    image: "https://media.istockphoto.com/id/673742908/photo/iced-caramel-latte-coffee-in-a-tall-glass.jpg?s=612x612&w=0&k=20&c=L5vH2S7jFqzOM8qGIK-iLKrUfSGGGf68ZPmR5xrdAKU=",
    category: "cold-coffee",
    isSpecial: true,
    ingredients: ["Coffee", "Milk", "Caramel syrup", "Ice", "Whipped cream"],
    nutritionInfo: {
      calories: 280,
      caffeine: "75mg",
      sugar: "35g",
    },
    rating: 4.6,
  },
  {
    name: "Turkish Coffee",
    description: "Traditional Turkish coffee served in a cup",
    price: 3.25,
    image: "https://i.pinimg.com/736x/04/48/d3/0448d316eb2a5b62ca0210a565bdbb37.jpg",
    category: "cup-coffee",
    isSpecial: true,
    ingredients: ["Finely ground coffee", "Water", "Sugar (optional)"],
    nutritionInfo: {
      calories: 20,
      caffeine: "65mg",
      sugar: "0g",
    },
    rating: 4.4,
  },
  {
    name: "Tiramisu",
    description: "Classic Italian dessert with coffee flavor",
    price: 6.75,
    image: "https://media.istockphoto.com/id/1248489319/photo/tiramisu-cake-with-mint.jpg?s=612x612&w=0&k=20&c=bE6ntOpTO7S8T_Rr39cnNkV_252VUB8-vymkN9WsQRQ=",
    category: "dessert",
    isSpecial: true,
    ingredients: ["Mascarpone", "Ladyfingers", "Coffee", "Cocoa powder"],
    nutritionInfo: {
      calories: 350,
      caffeine: "25mg",
      sugar: "28g",
    },
    rating: 4.9,
  },
  {
    name: "Latte",
    description: "Smooth espresso with steamed milk and light foam",
    price: 4.5,
    image: "https://plus.unsplash.com/premium_photo-1674327105076-36c4419864cf?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OXx8bGF0dGV8ZW58MHx8MHx8fDA%3D",
    category: "hot-coffee",
    isSpecial: false,
    ingredients: ["Espresso", "Steamed milk", "Milk foam"],
    nutritionInfo: {
      calories: 150,
      caffeine: "95mg",
      sugar: "12g",
    },
    rating: 4.6,
  },
  {
    name: "Cold Brew",
    description: "Smooth and less acidic cold-brewed coffee",
    price: 4.0,
    image: "https://media.istockphoto.com/id/1209718260/photo/cold-brew-coffee-with-milk-and-ice-cubes-in-glass.jpg?s=612x612&w=0&k=20&c=ZJRnsNhnEwHPvt6-EsU2dJmNhi2hmdFq-_w56YbR648=",
    category: "cold-coffee",
    isSpecial: false,
    ingredients: ["Cold brew coffee", "Ice"],
    nutritionInfo: {
      calories: 5,
      caffeine: "200mg",
      sugar: "0g",
    },
    rating: 4.3,
  },
  {
    name: "Cold Coffee",
    description: "Smooth and less acidic cold-brewed coffee",
    price: 450,
    image: "https://media.istockphoto.com/id/1371303553/photo/coffee-and-chocolate-cocktail-with-whipped-cream.jpg?s=612x612&w=0&k=20&c=O3ZIVpWd6ADADg0ELcjkqD1qkWPJsvKE4AU_yoLdm5Y=",
    category: "cold-coffee",
    isSpecial: true,
    ingredients: ["Cold brew coffee", "Ice"],
    nutritionInfo: {
      calories: 5,
      caffeine: "200mg",
      sugar: "0g",
    },
    rating: 4.3,
  },
]

// Sample menu data
const sampleMenus = [
  {
    name: "Hot Coffee",
    category: "hot-coffee",
    description: "Warm and energizing coffee beverages",
    displayOrder: 1,
    icon: "GiCoffeeCup",
  },
  {
    name: "Cold Coffee",
    category: "cold-coffee",
    description: "Cool and refreshing coffee drinks",
    displayOrder: 2,
    icon: "SiBuymeacoffee",
  },
  {
    name: "Cup Coffee",
    category: "cup-coffee",
    description: "Traditional coffee served in cups",
    displayOrder: 3,
    icon: "LiaCoffeeSolid",
  },
  {
    name: "Desserts",
    category: "dessert",
    description: "Sweet treats and coffee-flavored desserts",
    displayOrder: 4,
    icon: "LuDessert",
  },
]

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    console.log("✅ Connected to MongoDB")

    // Clear existing data
    await Coffee.deleteMany({})
    await Menu.deleteMany({})
    console.log("🗑️ Cleared existing data")

    // Insert coffee data
    const insertedCoffees = await Coffee.insertMany(sampleCoffees)
    console.log(`☕ Inserted ${insertedCoffees.length} coffee items`)

    // Create menus and associate coffee items
    for (const menuData of sampleMenus) {
      // Find coffees that belong to this category
      const categoryItems = insertedCoffees.filter((coffee) => coffee.category === menuData.category)

      // Create menu with associated items
      const menu = new Menu({
        ...menuData,
        items: categoryItems.map((item) => item._id),
      })

      await menu.save()
      console.log(`📋 Created menu: ${menu.name} with ${categoryItems.length} items`)
    }

    console.log("🎉 Database seeded successfully!")
    process.exit(0)
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    process.exit(1)
  }
}

// Run the seed function
seedDatabase()
