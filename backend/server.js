  require("dotenv").config();
const path = require("path");
const express = require("express");
const { connectDB } = require("./config/db.config");
const AppError = require("./utils/AppError");
const errorMiddleware = require("./middlewares/error.middleware");
const port = process.env.PORT || 3000;
const app = express();

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(require("./middlewares/cors.middleware"));
app.use(express.json());

app.use("/api/auth", require("./routes/auth.route"));
app.use("/api/categories", require("./routes/category.route"));
app.use("/api/products", require("./routes/product.route"));
app.use("/api/orders", require("./routes/order.route"));
app.use("/api/cart", require("./routes/cart.route"));
app.use("/api/reports", require("./routes/report.route"));
app.use("/api/settings", require("./routes/settings.routes"));
app.use("/api/home", require("./routes/home.routes"));
app.use("/api/testimonials", require("./routes/testimonial.routes"));
app.use("/api/faqs", require("./routes/faq.routes"));
app.use("/api/terms", require("./routes/terms.routes"));
app.use("/api/privacy", require("./routes/privacy.routes"));
app.use("/api/messages", require("./routes/message.routes"));

app.use((req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl}`, 404));
});
app.use(errorMiddleware);

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err);
    process.exit(1);
  });
