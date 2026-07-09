import express from "express";
import cors from "cors";
import authRoutes from "../src/routes/auth.js";
import ticketRoutes from "../src/routes/ticket.js";

const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);

app.use((_req, res) => {
  res.status(404).json({
    error: "Not Found",
  });
});

app.listen(3001, () => {
  console.log("Ticket API is running on port 3001");
});
