import express from "express";
import color from "colors";
import { z } from "zod";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import Todo from "./todoModal.js";
import cors from "cors";

const app = express();
const port = 3000;

app.use(express.json()); //its middleware to parse json body
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies
app.use(cors()); // Enable CORS for all routes

//db connection
async function connectDB() {
  const connection = await mongoose.connect(
    "mongodb://localhost:27017/todoapp",
  );
  if (connection) {
    console.log("Connected to MongoDB".green);
  }
}

connectDB().catch((err) => {
  console.error("Failed to connect to MongoDB".red, err);
  process.exit(1);
});

connectDB();

//-----------------------------Todo App-----------------------------------------------
//zod schema for todo item
const todoSchema = z.object({
  text: z.string().min(1, "Text is required"),
  completed: z.boolean().default(false),
});

//create routes and handlers for todo app
// CREATE a new todo
app.post("/api/create", async (req, res) => {
  try {
    const { text, completed } = req.body;

    // Validate input
    const validate = todoSchema.safeParse({ text, completed });
    if (!validate.success) {
      return res.status(400).json({
        error: "Invalid input data",
        details: validate.error.errors,
      });
    }

    // Create new todo
    const newTodo = new Todo({
      text: text.trim(),
      completed: completed || false,
    });

    // Save to database
    const savedTodo = await newTodo.save();

    // Return success response
    res.status(201).json({
      message: "Todo created successfully",
      todo: savedTodo,
    });
  } catch (error) {
    console.error("Error creating todo:", error);
    res.status(500).json({
      error: "Failed to create todo",
    });
  }
});

// GET all todos
app.get("/api/todos", async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.status(200).json(todos);
  } catch (error) {
    console.error("Error fetching todos:", error);
    res.status(500).json({
      error: "Failed to fetch todos",
    });
  }
});

// GET a single todo by ID
app.get("/api/todos/:id", async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);

    if (!todo) {
      return res.status(404).json({
        error: "Todo not found",
      });
    }

    res.status(200).json(todo);
  } catch (error) {
    console.error("Error fetching todo:", error);
    res.status(500).json({
      error: "Failed to fetch todo",
    });
  }
});

// UPDATE a todo
app.put("/api/todos/:id", async (req, res) => {
  try {
    const { text, completed } = req.body;

    // Validate input
    const validate = todoSchema.safeParse({ text, completed });
    if (!validate.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: validate.error.errors,
      });
    }

    // Find and update todo
    const updatedTodo = await Todo.findByIdAndUpdate(
      req.params.id,
      { text, completed },
      { new: true, runValidators: true }, // Return updated doc and run validation
    );

    if (!updatedTodo) {
      return res.status(404).json({
        error: "Todo not found",
      });
    }

    res.status(200).json({
      message: "Todo updated successfully",
      todo: updatedTodo,
    });
  } catch (error) {
    console.error("Error updating todo:", error);
    res.status(500).json({
      error: "Failed to update todo",
    });
  }
});

// DELETE a todo
app.delete("/api/todos/:id", async (req, res) => {
  try {
    const deletedTodo = await Todo.findByIdAndDelete(req.params.id);

    if (!deletedTodo) {
      return res.status(404).json({
        error: "Todo not found",
      });
    }

    res.status(200).json({
      message: "Todo deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting todo:", error);
    res.status(500).json({
      error: "Failed to delete todo",
    });
  }
});

//-----------------------------End Todo App-----------------------------------------------

//middleware is a function that has access to the request and response objects .
//it runs before the route handler and can modify the reqquest and response objects or end the request-response cycle.
// function logger(req, res, next) {
//   console.log(
//     `Method: ${req.method.green}, Path: ${req.url.yellow}`.bgBrightMagenta,
//   );
//   next();
// }
// //Global cache for all routes
// app.use(function (err, req, res, next) {
//   console.error(err.stack.red);
//   res.status(500).send("Something broke!");
// });

// app.use(logger);
// app.use(calculateNoOfRequestsAndResponseTime);

// let noOfRequests = 0;
// let totalResponseTime = 0

// function calculateNoOfRequestsAndResponseTime(req, res, next) {
//     noOfRequests++;
//     const startTime = Date.now();

//     res.on("finish", ()=>{
//         const endTime = Date.now();
//         const responseTime = endTime - startTime;
//         totalResponseTime += responseTime;
//         console.log(`Request ${req.method} Path: ${req.url} took ${responseTime}ms`.red);
//     })
//     next();

// }

// const inputSchema = z.object({
//   email: z.string().email(),
//   password: z.string().min(6),
// });

// //rooutes and handlers
// app.get("/api/", (req, res) => {
//   res.status(200).send("Hello World!");
// });

// app.post("/api/todos", (req, res) => {
//   const text = req.body.text;
//   res.status(201).send(`Todo Created: ${text}`);
// });

// app.post("/api/login", (req, res) => {
//   const body = req.body;
//   const validate = inputSchema.safeParse(body);

//   if (!validate.success) {
//     return res.status(400).json({
//       msg:'Invalid input',

//     });
//   }
//   res.status(200).json({
//     msg: "login Successfull",
//     noOfRequests: noOfRequests,
//     averageResponseTime: totalResponseTime,
//   });
// });

//-----------------------------Todo App-----------------------------------------------
//schema for todo item
// const todoSchema = z.object({
//   text: z.string().min(1),
//   completed: z.boolean().default(false),
// });

// let todos = [
//     { id: 1, text: "Learn Express", completed: false },
//     { id: 2, text: "Build a Todo App", completed: false },
//     { id: 3, text: "Master Node.js", completed: false },
// ];

// //routes and handlers for todo app
// //GET /api/todos - get all todos
// app.get("/api/todos", (req, res) => {
//   res.status(200).json(todos);
// });

// //POST /api/todos - create a new todo
// app.post("/api/todos", (req, res) => {
//   const body = req.body;
//   const validate = todoSchema.safeParse(body);

//   if (!validate.success) {
//     return res.status(400).json({
//       msg: "Invalid input",
//       error: validate.error,
//     });
//   }

//   const newTodo = {
//     id: todos.length + 1,
//     text: validate.data.text,
//     completed: validate.data.completed,
//   };

//   todos.push(newTodo);
//   res.status(201).json(newTodo);
// });

// //PUT /api/todos/:id - update a todo
// app.put("/api/todos/:id", (req, res) => {
//   const id = parseInt(req.params.id);
//   const body = req.body;
//   const validate = todoSchema.safeParse(body);

//   if (!validate.success) {
//     return res.status(400).json({
//       msg: "Invalid input",
//       error: validate.error,
//     });
//   }

//   const todoIndex = todos.findIndex((todo) => todo.id === id);

//   if (todoIndex === -1) {
//     return res.status(404).json({
//       msg: "Todo not found",
//     });
//   }

//   todos[todoIndex] = {
//     ...todos[todoIndex],
//     ...validate.data,
//   };

//   res.status(200).json(todos[todoIndex]);
// });

// //DELETE /api/todos/:id - delete a todo
// app.delete("/api/todos/:id", (req, res) => {
//   const id = parseInt(req.params.id);
//   const todoIndex = todos.findIndex((todo) => todo.id === id);

//   if (todoIndex === -1) {
//     return res.status(404).json({
//       msg: "Todo not found",
//     });
//   }

//   todos.splice(todoIndex, 1);
//   res.status(200).json({
//     msg: "Todo deleted successfully",
//   });
// });
//-----------------------------End Todo App-----------------------------------------------

//-----------------------------Signup and Login System-----------------------------------------------
// const signupSchema = z.object({
//     name: z.string().min(1),
//     email: z.string().email(),
//     password: z.string().min(6),
//     age: z.number().int().positive(),
// });

// const loginSchema = z.object({
//     email: z.string().email(),
//     password: z.string().min(6),
// });

// //signup and login system
// app.post("/api/signup" , (req,res)=>{
//     const { name ,email, password , age } = req.body;
//     const validate = signupSchema.safeParse({ name, email, password, age });

//     if(!validate.success){
//         return res.status(400).json({
//             msg: "Invalid input",
//             error: validate.error,
//         });
//     }
//     //In real application, you would save the user to the database here

//     res.status(201).json({
//         msg: "Signup successful",
//         user: {
//             name: validate.data.name,
//             email: validate.data.email,
//             age: validate.data.age,
//         },
//     });
// })

// //signin route
// app.post("/api/login", (req, res) => {
//     const { email, password } = req.body;
//     const validate = loginSchema.safeParse({ email, password });

//     if (!validate.success) {
//         return res.status(400).json({
//             msg: "Invalid input",
//             error: validate.error,
//         });
//     }

//     //In a real application, you would verify the user's credentials against the database here
//     //For now, we'll simulate a successful login by generating a JWT token
//     const token = jwt.sign(
//         { email: validate.data.email },
//         'your_secret_key', // In a real application, use an environment variable for the secret key
//         { expiresIn: "1h" }
//     );

//     res.status(200).json({
//         msg: "Login successful",
//         token: token,
//     });
// });

// //protected route example
// app.get("/api/protected", (req, res) => {
//     const authHeader = req.headers.authorization;
//     console.log(authHeader);
//     if (!authHeader) {
//         return res.status(401).json({
//             msg: "Authorization header missing",
//         });
//     }
//     const token = authHeader;

//     try {
//         const decoded = jwt.verify(token, 'your_secret_key'); // In a real application, use an environment variable for the secret key
//         res.status(200).json({
//             msg: "Protected route accessed successfully",
//             user: decoded,
//         });
//     } catch (err) {
//         res.status(401).json({
//             msg: "Invalid or expired token",
//         });
//     }
// });

//-----------------------------End Signup and Login System-----------------------------------------------

//start the server
app.listen(port, () => {
  console.log(`APP IS LISTENING ON PORT: ${port}`);
});
