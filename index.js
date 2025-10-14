const express = require("express");
const bodyParser = require("body-parser");
const methodOverride = require("method-override");
const session = require("express-session");
const { Pool } = require("pg");
const bcrypt = require("bcrypt");
require("dotenv").config();

const app = express();
const PORT = 3000;

// Database connection
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT
});

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(methodOverride("_method"));
app.set("view engine", "ejs");

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true
  })
);

// Auth middleware
function ensureLoggedIn(req, res, next) {
  if (!req.session.user) return res.redirect("/signin");
  next();
}

// ---------------- AUTH ROUTES ----------------

// Sign Up
app.get("/signup", (req, res) => {
  res.render("signup", { user: req.session.user });
});

app.post("/signup", async (req, res) => {
  const { user_id, password, name } = req.body;
  const existingUser = await pool.query("SELECT * FROM users WHERE user_id = $1", [user_id]);

  if (existingUser.rows.length > 0) {
    return res.send("User ID already exists. Try another one.");
  }

  const hashed = await bcrypt.hash(password, 10);
  await pool.query("INSERT INTO users (user_id, name, password) VALUES ($1, $2, $3)", [user_id, name, hashed]);
  res.redirect("/signin");
});

// Sign In
app.get("/signin", (req, res) => {
  res.render("signin", { user: req.session.user });
});

app.post("/signin", async (req, res) => {
  const { user_id, password } = req.body;
  const result = await pool.query("SELECT * FROM users WHERE user_id = $1", [user_id]);
  const user = result.rows[0];

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.send("Invalid credentials. Try again.");
  }

  req.session.user = user;
  res.redirect("/");
});

// Logout
app.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/signin"));
});

// ---------------- BLOG ROUTES ----------------

// Homepage - list all posts
app.get("/", async (req, res) => {
  const result = await pool.query("SELECT * FROM blogs ORDER BY date_created DESC");
  res.render("index", { posts: result.rows, user: req.session.user });
});

// New post form
app.get("/new", ensureLoggedIn, (req, res) => {
  res.render("new", { user: req.session.user });
});

// Create a new post
app.post("/posts", ensureLoggedIn, async (req, res) => {
  const { title, content } = req.body;
  const user = req.session.user;

  await pool.query(
    "INSERT INTO blogs (creator_name, creator_user_id, title, body) VALUES ($1, $2, $3, $4)",
    [user.name, user.user_id, title, content]
  );

  res.redirect("/");
});

// Edit form
app.get("/posts/:id/edit", ensureLoggedIn, async (req, res) => {
  const result = await pool.query("SELECT * FROM blogs WHERE blog_id = $1", [req.params.id]);
  const post = result.rows[0];
  if (!post) return res.send("Post not found.");
  if (post.creator_user_id !== req.session.user.user_id) return res.send("Not authorized.");
  res.render("edit", { post, user: req.session.user });
});

// Update post
app.put("/posts/:id", ensureLoggedIn, async (req, res) => {
  const { title, content } = req.body;
  const user = req.session.user;

  const result = await pool.query("SELECT * FROM blogs WHERE blog_id = $1", [req.params.id]);
  const post = result.rows[0];
  if (!post) return res.send("Post not found.");
  if (post.creator_user_id !== user.user_id) return res.send("Not authorized.");

  await pool.query("UPDATE blogs SET title = $1, body = $2 WHERE blog_id = $3", [title, content, req.params.id]);
  res.redirect("/");
});

// Delete post
app.delete("/posts/:id", ensureLoggedIn, async (req, res) => {
  const user = req.session.user;
  const result = await pool.query("SELECT * FROM blogs WHERE blog_id = $1", [req.params.id]);
  const post = result.rows[0];
  if (!post) return res.send("Post not found.");
  if (post.creator_user_id !== user.user_id) return res.send("Not authorized.");

  await pool.query("DELETE FROM blogs WHERE blog_id = $1", [req.params.id]);
  res.redirect("/");
});

// ---------------- SERVER ----------------
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
