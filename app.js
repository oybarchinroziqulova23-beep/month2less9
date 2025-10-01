import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import todosRouter from "./routes/todos.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express()
const PORT = 4000

app.use(express.json())
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/todos", todosRouter);

app.use((req, res) => {
  res.status(404).send("Not Found");
});

app.listen(PORT, () => {
  console.log(`Server running http://localhost:${PORT}`);
});
