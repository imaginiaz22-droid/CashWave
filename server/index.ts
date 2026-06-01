import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createCheckoutSession } from "./createCheckout";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.post("/create-checkout-session", async (req, res) => {
  try {
    const url = await createCheckoutSession(req.body.invoice);
    res.json({ url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Payment failed" });
  }
});

app.listen(4242, () => {
  console.log("Server running on http://localhost:4242");
});