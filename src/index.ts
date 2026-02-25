import express from "express";
import { prisma } from "./prisma";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API is working");
});

app.get("/test", async (req, res) => {
  const users = await prisma.user.findMany();
  res.json(users);
});

app.post("/users", async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email || !name) {
      return res.status(400).json({ message: "email and name are required" });
    }

    const user = await prisma.user.create({
      data: { email, name },
    });

    res.status(201).json(user);
  } catch (err: any) {
    // กรณี email ซ้ำ
    res.status(400).json({ message: "Cannot create user (maybe email already exists)" });
  }
});

// GET /users/email/:email
app.get("/users/email/:email", async (req, res) => {
  const { email } = req.params;

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
});

// DELETE /users/:id
app.delete("/users/:id", async (req, res) => {
  const id = Number(req.params.id);

  try {
    const deletedUser = await prisma.user.delete({
      where: { id },
    });

    res.json(deletedUser);
  } catch (err: any) {
    res.status(404).json({ message: "User not found" });
  }
});

// POST /posts 
app.post("/posts", async (req, res) => {
  try {
    const { title, content, authorId } = req.body;

    if (!title || !content || !authorId) {
      return res
        .status(400)
        .json({ message: "title, content, authorId are required" });
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        authorId: Number(authorId),
      },
    });

    res.status(201).json(post);
  } catch (err: any) {
    res.status(400).json({ message: "Cannot create post (check authorId)" });
  }
});

// GET /posts 
app.get("/posts", async (req, res) => {
  const posts = await prisma.post.findMany({
    include: { author: true },
  });

  res.json(posts);
});

// GET /posts/:id 
app.get("/posts/:id", async (req, res) => {
  const id = Number(req.params.id);

  const post = await prisma.post.findUnique({
    where: { id },
    include: { author: true },
  });

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  res.json(post);
});

// PUT /posts/:id 
app.put("/posts/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { title, content } = req.body;

  try {
    const updated = await prisma.post.update({
      where: { id },
      data: { title, content },
    });

    res.json(updated);
  } catch (err: any) {
    res.status(404).json({ message: "Post not found" });
  }
});

// DELETE /posts/:id
app.delete("/posts/:id", async (req, res) => {
  const id = Number(req.params.id);

  try {
    const deleted = await prisma.post.delete({
      where: { id },
    });

    res.json(deleted);
  } catch (err: any) {
    res.status(404).json({ message: "Post not found" });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});