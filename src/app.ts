import express from "express";
import cors from "cors";
import routes from "./routes";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.use("/api", routes);

app.get("/", (_req, res) => res.json({ ok: true, service: "remotion-caption-backend" }));

export default app;
