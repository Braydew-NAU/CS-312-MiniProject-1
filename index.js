const express = require("express");
const bodyParser = require("body-parser");
const methodOverride = require("method-override");

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(methodOverride("_method")); // allows PUT & DELETE via forms
app.set("view engine", "ejs");

// In-memory storage
let posts = [];
let idCounter = 1;

// Routes
// home
app.get("/", (req, res) => {
  res.render("index", { posts });
});

// new post
app.get("/new", (req, res) => {
  res.render("new");
});

// posts
app.post("/posts", (req, res) => {
  const { title, content, author } = req.body;
  const newPost = {
    id: idCounter++,
    title,
    content,
    author,
    createdAt: new Date().toLocaleString()
  };
  posts.push(newPost);
  res.redirect("/");
});

// getting past posts
app.get("/posts/:id/edit", (req, res) => {
  const post = posts.find(p => p.id == req.params.id);
  res.render("edit", { post });
});


app.put("/posts/:id", (req, res) => {
  const { title, content, author } = req.body;
  const post = posts.find(p => p.id == req.params.id);
  if (post) {
    post.title = title;
    post.content = content;
    post.author = author;
  }
  res.redirect("/");
});


// removing using id
app.delete("/posts/:id", (req, res) => {
  posts = posts.filter(p => p.id != req.params.id);
  res.redirect("/");
});

// listening
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
