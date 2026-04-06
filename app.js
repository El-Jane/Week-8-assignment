require("dotenv").config();

const express = require("express");
const cors = require("cors"); //cors
const logRequest = require("./middlewares/logger.js");
const validator = require("./middlewares/validator.js");
const errorhandler = require("./middlewares/errorHandler.js");
const mongoose = require("mongoose");
const { Todo } = require("./models.js");
const app = express();
const isValidObjectId = mongoose.isValidObjectId;

async function connectDB() {
  try {
    console.log("Connecting to MongoDB...");
    // You may get the error when you try to connect with a SRV URI
    // as Windows computers have a hard time resolving the domain.
    // So use non-SRV URI format instead.
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Failed to connect to MongoDB", error);
  }
}

connectDB();

//body parsing middleware
app.use(express.json());
app.use(cors("*"));
app.use(logRequest);

app.get("/todos", async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.completed) filter.completed = req.query.completed === "true";

    const todos = await Todo.find(filter);
    res.json(todos);
  } catch (error) {
    next(error);
  }
});

app.get("/todos/completed", async (req, res, next) => {
  try {
    const completedTodos = await Todo.find({
      completed: true,
    });
    res.json(completedTodos);
  } catch (error) {
    next(error);
  }
});

app.get("/todos/:id", async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!isValidObjectId(id)) {
      throw new Error("invalid ID");
    }

    const todo = await Todo.findById(id);

    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    res.status(200).json(todo); // send array as JSON
  } catch (error) {
    next(error);
  }
});

app.post("/todos", validator.validatePostTodo, async (req, res, next) => {
  try {
    const newTodo = new Todo({
      task: req.body.task,
      completed: req.body.completed,
    });
    await newTodo.save();
    res.status(201).json(newTodo); //Echo back
  } catch (error) {
    next(error);
  }
});

// PATCH Update ¬ Partial
app.patch("/todos/:id", validator.validatePatchTodo, async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!isValidObjectId(id)) {
      throw new Error("invalid ID");
    }

    const todo = await Todo.findById(id);

    if (!todo) return res.status(404).json({ message: "Todo not found" });

    Object.assign(todo, req.body); //Merge: e.g., {completed: true}
    await todo.save();
    res.status(200).json(todo);
  } catch (error) {
    next(error);
  }
});

// DELETE Remove
app.delete("/todos/:id", async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!isValidObjectId(id)) {
      throw new Error("invalid ID");
    }

    const todo = await Todo.findById(id);

    if (!todo) return res.status(404).json({ error: "Not found" });

    await todo.deleteOne();
    res.status(204).send(); //Silent success
  } catch (error) {
    next(error);
  }
});

app.use(errorhandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`APP is listening on Port ${PORT}`);
});
