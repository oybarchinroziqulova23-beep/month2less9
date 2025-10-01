import { Router } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router = Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, "..", "data");
const DATA_FILE = path.join(DATA_DIR, "todos.json");

function readTodos(){
  try{
    if(!fs.existsSync(DATA_FILE)) return [];
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw || "[]");
  }catch(e){
    console.error("readTodos error:", e);
    return [];
  }
}

function writeTodos(todos){
  try{
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(todos, null, 2), "utf8");
    return true;
  }catch(e){
    console.error("writeTodos error:", e)
    return false;
  }
}

router.get("/", (req, res) => {
  const todos = readTodos();
  res.json(todos);
});

router.post("/", (req, res) => {
  try{
    const { date, amount, category, description } = req.body;
    const newTodo = {
      id: Date.now().toString(),
      date: date || "",
      amount: Number(amount || 0),
      category: category || "",
      description: description || ""
    };
    const todos = readTodos();
    todos.unshift(newTodo)
    const ok = writeTodos(todos);
    if(!ok) return res.status(500).json({ error: "Could not save" });
    console.log("Created todo:", newTodo.id);
    res.status(201).json(newTodo);
  }catch(e){
    console.error("POST / error:", e);
    res.status(500).json({ error: "Server error" })
  }
})

router.delete("/:id", (req, res) => {
  try{
    const id = String(req.params.id)
    let todos = readTodos()
    const idx = todos.findIndex(t => String(t.id) === id)
    if(idx === -1) return res.status(404).json({ error: "Not found" })
    const removed = todos.splice(idx, 1)[0]
    writeTodos(todos)
    console.log("Deleted todo:", id)
    res.json({ removed })
  }catch(e){
    console.error("DELETE error:", e)
    res.status(500).json({ error: "Server error" })
  }
})

export default router
