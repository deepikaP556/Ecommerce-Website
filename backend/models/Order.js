const Order = mongoose.model("Order", {
  userId: String,
  items: Array,
  totalAmount: Number,
  address: String,
  status: String,
  createdAt: { type: Date, default: Date.now }
});