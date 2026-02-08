const express = require("express");
const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === "production";

const DATA_FILE = path.join(__dirname, "reviews.json");
const QUOTES_FILE = path.join(__dirname, "quotes.json");

const QUOTE_EMAIL_TO = ["jamie@painintheglass.org", "rdocherty2@icloud.com"];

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

function readQuotes() {
  try {
    const raw = fs.readFileSync(QUOTES_FILE, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

function writeQuotes(quotes) {
  fs.writeFileSync(QUOTES_FILE, JSON.stringify(quotes, null, 2), "utf8");
}

function getMailTransport() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT) || 587;
  if (!user || !pass) return null;
  return nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
}

app.post("/api/contact", (req, res) => {
  const { name, email, phone, address, message } = req.body || {};
  const payload = {
    name: String(name || "").trim().slice(0, 120),
    email: String(email || "").trim().slice(0, 120),
    phone: String(phone || "").trim().slice(0, 40),
    address: String(address || "").trim().slice(0, 200),
    message: String(message || "").trim().slice(0, 2000),
    createdAt: new Date().toISOString(),
  };

  const quotes = readQuotes();
  quotes.unshift(payload);
  writeQuotes(quotes);

  function escapeHtml(str) {
    if (str == null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const transporter = getMailTransport();
  const from = process.env.MAIL_FROM || process.env.SMTP_USER || "noreply@painintheglass.org";
  const subject = `New enquiry from ${payload.name || "Website"} – Pane in the Glass`;

  const text = [
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Phone: ${payload.phone}`,
    `Address/area: ${payload.address}`,
    "",
    "Message:",
    payload.message,
  ].join("\n");

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Enquiry from website</title>
</head>
<body style="margin:0; font-family: Arial, sans-serif; background: #f5f5f5; padding: 24px;">
  <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #4ba7f2, #0f7ccf); color: #fff; padding: 20px 24px;">
      <h1 style="margin: 0; font-size: 1.25rem; font-weight: 600;">Pane in the Glass</h1>
      <p style="margin: 4px 0 0; font-size: 0.9rem; opacity: 0.95;">New quote enquiry from website</p>
    </div>
    <div style="padding: 24px;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr><td style="padding: 10px 0 6px; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280;">Name</td></tr>
        <tr><td style="padding: 0 0 16px; font-size: 1rem; color: #111;">${escapeHtml(payload.name) || "—"}</td></tr>
        <tr><td style="padding: 10px 0 6px; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280;">Email</td></tr>
        <tr><td style="padding: 0 0 16px;"><a href="mailto:${escapeHtml(payload.email)}" style="color: #0f7ccf; text-decoration: none;">${escapeHtml(payload.email) || "—"}</a></td></tr>
        <tr><td style="padding: 10px 0 6px; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280;">Phone</td></tr>
        <tr><td style="padding: 0 0 16px; font-size: 1rem; color: #111;">${escapeHtml(payload.phone) || "—"}</td></tr>
        <tr><td style="padding: 10px 0 6px; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280;">Address / area</td></tr>
        <tr><td style="padding: 0 0 16px; font-size: 1rem; color: #111;">${escapeHtml(payload.address) || "—"}</td></tr>
        <tr><td style="padding: 10px 0 6px; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280;">Message</td></tr>
        <tr><td style="padding: 0; font-size: 1rem; color: #111; line-height: 1.5;">${escapeHtml(payload.message).replace(/\n/g, "<br>") || "—"}</td></tr>
      </table>
    </div>
    <div style="padding: 12px 24px 16px; font-size: 0.75rem; color: #9ca3af;">Sent from painintheglass.org contact form</div>
  </div>
</body>
</html>
  `.trim();

  const mailOptions = {
    from,
    to: QUOTE_EMAIL_TO.join(", "),
    subject,
    text,
    html,
  };

  if (transporter) {
    transporter.sendMail(mailOptions).catch((err) => {
      console.error("Contact form email error:", err.message);
    });
  } else {
    console.log("Contact form (no SMTP):", subject);
  }

  res.status(200).json({ ok: true, message: "Thanks, we'll be in touch soon." });
});

app.listen(PORT, () => {
  console.log(`Pane in the Glass site running at http://localhost:${PORT}`);
});

