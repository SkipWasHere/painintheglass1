const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === "production";

const DATA_FILE = path.join(__dirname, "reviews.json");

if (isProduction) {
  app.set("trust proxy", 1);
}

app.use(express.json());
app.use(express.static(__dirname));

function readReviews() {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

function writeReviews(reviews) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(reviews, null, 2), "utf8");
}

app.get("/api/reviews", (req, res) => {
  const reviews = readReviews();
  res.json(reviews);
});

app.get("/api/stats", (req, res) => {
  const reviews = readReviews();
  const total = reviews.length;
  const sumRating = reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
  const averageRating = total > 0 ? sumRating / total : 0;
  res.json({
    averageRating: Math.round(averageRating * 10) / 10,
    totalReviews: total,
    onTimePercent: 98,
  });
});

app.post("/api/reviews", (req, res) => {
  const { name, rating, message } = req.body || {};

  if (!name || !message) {
    return res.status(400).json({ error: "Name and message are required." });
  }

  const parsedRating = Number(rating);
  const safeRating =
    Number.isFinite(parsedRating) && parsedRating >= 1 && parsedRating <= 5
      ? parsedRating
      : 5;

  const reviews = readReviews();
  const newReview = {
    id: Date.now(),
    name: String(name).trim().slice(0, 80),
    rating: safeRating,
    message: String(message).trim().slice(0, 600),
    createdAt: new Date().toISOString(),
  };

  reviews.unshift(newReview);
  writeReviews(reviews);

  res.status(201).json(newReview);
});

app.listen(PORT, () => {
  console.log(`Pane in the Glass site running at http://localhost:${PORT}`);
});

