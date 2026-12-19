require("dotenv").config({
  path: process.env.NODE_ENV === "production"
    ? undefined
    : "server/.env"
});

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    process.env.FRONTEND_URL
  ].filter(Boolean)
}));

app.use(express.json());

const feedbackFile = path.join(__dirname, "feedback.json");

app.get("/", (req, res) => {
  res.json({ message: "TRAVORA API is running" });
});

app.post("/api/call", async (req, res) => {
  console.log("Incoming TRAVORA call request");

  try {
    const { customer_name, phone, destination, consent } = req.body;

    if (!customer_name || !phone || !destination) {
      return res.status(400).json({
        error: "Please provide all required details."
      });
    }

    if (consent !== true) {
      return res.status(400).json({
        error: "Customer consent is required."
      });
    }

    if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
      return res.status(400).json({
        error: "Enter a valid phone number with country code."
      });
    }

    const apiKey = process.env.BOLNA_API_KEY;
    const agentId = process.env.BOLNA_AGENT_ID;

    if (!apiKey || !agentId) {
      console.error("Bolna credentials missing");

      return res.status(500).json({
        error: "Bolna credentials are not configured."
      });
    }

    console.log("Sending call request to Bolna...");

    const response = await fetch("https://api.bolna.ai/call", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        agent_id: agentId,
        recipient_phone_number: phone,
        user_data: {
          customer_name,
          destination
        }
      }),
      signal: AbortSignal.timeout(20000)
    });

    const responseText = await response.text();

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      data = { message: responseText };
    }

    console.log("Bolna response status:", response.status);
    console.log("Bolna response:", data);

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Bolna could not initiate the call.",
        details: data
      });
    }

    const executionId =
      data.execution_id || data.id || data.execution?.id;

    if (!executionId) {
      return res.status(502).json({
        error: "Bolna responded without an execution ID."
      });
    }

    return res.json({
      success: true,
      message: "Call request accepted by Bolna.",
      execution_id: executionId
    });

  } catch (error) {
    console.error("Call error:", error);

    if (error.name === "TimeoutError" ||
        error.name === "AbortError") {
      return res.status(504).json({
        error: "Bolna took too long to respond. Please try again."
      });
    }

    return res.status(500).json({
      error: "Unable to connect to Bolna."
    });
  }
});