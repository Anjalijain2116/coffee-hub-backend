const fetch = require("node-fetch") // npm install node-fetch

const API_BASE_URL = "http://localhost:5000/api"

async function testCartFlow() {
  try {
    console.log("🧪 Testing Cart API Flow...")

    const userId = "test_user_123"
    // const sessionId = "test_session_456"

    // 1. Get empty cart
    console.log("\n1️⃣ Getting empty cart...")
    let response = await fetch(`${API_BASE_URL}/cart?userId=${userId}`)
    let result = await response.json()
    console.log("Empty cart:", result)

    // 2. Add coffee to cart
    console.log("\n2️⃣ Adding coffee to cart...")
    response = await fetch(`${API_BASE_URL}/cart/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        productId: "60f7b3b3b3b3b3b3b3b3b3b3", // Replace with actual coffee ID
        productType: "Coffee",
        quantity: 2,
      }),
    })
    result = await response.json()
    console.log("Added coffee:", result)

    // 3. Get cart with items
    console.log("\n3️⃣ Getting cart with items...")
    response = await fetch(`${API_BASE_URL}/cart?userId=${userId}`)
    result = await response.json()
    console.log("Cart with items:", result)

    // 4. Update quantity
    console.log("\n4️⃣ Updating quantity...")
    response = await fetch(`${API_BASE_URL}/cart/update`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        productId: "60f7b3b3b3b3b3b3b3b3b3b3",
        quantity: 3,
      }),
    })
    result = await response.json()
    console.log("Updated quantity:", result)

    // 5. Get cart count
    console.log("\n5️⃣ Getting cart count...")
    response = await fetch(`${API_BASE_URL}/cart/count?userId=${userId}`)
    result = await response.json()
    console.log("Cart count:", result)

    console.log("\n✅ Cart API test completed!")
  } catch (error) {
    console.error("❌ Test failed:", error)
  }
}

testCartFlow()
