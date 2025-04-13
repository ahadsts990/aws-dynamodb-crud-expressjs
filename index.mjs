import "dotenv/config"
import express, { json } from "express"
import { _delete, create, readAll, readSingle, update } from "./controllers/index.mjs"

const app = express()

app.use(json())

// routes
app.post("/api/v1/todos", create)
app.get("/api/v1/todos", readAll)
app.get("/api/v1/todos/:id", readSingle)
app.put("/api/v1/todos/:id", update)
app.delete("/api/v1/todos/:id", _delete)

const PORT = process.env.PORT || 5004

app.listen(PORT, () => console.log(`server running on port ${PORT}`))