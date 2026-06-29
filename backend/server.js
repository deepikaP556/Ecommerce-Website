const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/images", express.static("images"));


// ================= DATABASE =================
mongoose.connect("mongodb://127.0.0.1:27017/ecommerce")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));


// ================= MODELS =================
const User = require("./models/User");
const Product = require("./models/Product");
const Cart = require("./models/Cart");
const Admin = require("./models/Admin");


// ================= ORDER MODEL =================
const Order = mongoose.model("Order", {
  userId: String,
  items: Array,
  totalAmount: Number,
  address: String,
  status: { type: String, default: "Placed" },
  createdAt: { type: Date, default: Date.now }
});


// ================= WISHLIST =================
const Wishlist = mongoose.model("Wishlist", {
  userId: String,
  productId: String,
  name: String,
  price: Number,
  image: String
});


// ================= AUTH =================
app.post("/signup", async (req, res) => {
  const { role } = req.body;

  if (role === "admin") {
    const admin = new Admin(req.body);
    await admin.save();
    return res.json(admin);
  } else {
    const user = new User(req.body);
    await user.save();
    return res.json(user);
  }
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const admin = await Admin.findOne({ email, password });
  if (admin) return res.json(admin);

  const user = await User.findOne({ email, password });
  res.json(user || {});
});


// ================= PRODUCTS =================
app.get("/products", async (req, res) => {
  const data = await Product.find();
  res.json(data);
});

app.post("/add-product", async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.json({ message: "Product Added" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/product/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});


// ================= CART =================
app.post("/cart", async (req, res) => {
  const { userId, productId } = req.body;

  const product = await Product.findById(productId);

  const cartItem = new Cart({
    userId,
    productId,
    name: product.name,
    price: product.price,
    image: product.image
  });

  await cartItem.save();
  res.json(cartItem);
});

app.get("/cart/:userId", async (req, res) => {
  const items = await Cart.find({ userId: req.params.userId });
  res.json(items);
});

app.delete("/cart/:id", async (req, res) => {
  await Cart.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});


// ================= WISHLIST =================
app.post("/wishlist", async (req, res) => {
  const { userId, productId } = req.body;

  const product = await Product.findById(productId);

  const item = new Wishlist({
    userId,
    productId,
    name: product.name,
    price: product.price,
    image: product.image
  });

  await item.save();
  res.json(item);
});

app.get("/wishlist/:userId", async (req, res) => {
  const data = await Wishlist.find({ userId: req.params.userId });
  res.json(data);
});

app.delete("/wishlist/:id", async (req, res) => {
  await Wishlist.findByIdAndDelete(req.params.id);
  res.json({ message: "Removed" });
});


// ================= 🚨 FIXED ORDER API (MISSING PART) =================
app.post("/order", async (req, res) => {
  try {
    const { userId, items, totalAmount, address } = req.body;

    console.log("ORDER RECEIVED:", req.body);

    if (!userId || !items || items.length === 0) {
      return res.status(400).json({ message: "Invalid order data" });
    }

    const order = new Order({
      userId,
      items,
      totalAmount,
      address,
      status: "Placed"
    });

    await order.save();

    console.log("ORDER SAVED:", order);

    res.json(order);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================= ORDERS =================
app.get("/orders/:userId", async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/order/cancel/:id", async (req, res) => {
  try {
    await Order.findByIdAndUpdate(req.params.id, {
      status: "Cancelled"
    });
    res.json({ message: "Cancelled" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/order/status/:id", async (req, res) => {
  try {
    await Order.findByIdAndUpdate(req.params.id, {
      status: req.body.status
    });
    res.json({ message: "Updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================= SERVER =================
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});