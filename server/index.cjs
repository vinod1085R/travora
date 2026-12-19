javascript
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
      return res.status(500).json({
        error: "Bolna credentials are not configured."
      });
    }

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
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Bolna error:", data);

      return res.status(response.status).json({
        error: "Bolna could not initiate the call.",
        details: data
      });
    }

    const executionId =
      data.execution_id || data.id || data.execution?.id;

    if (!executionId) {
      console.error("Unexpected Bolna response:", data);

      return res.status(502).json({
        error: "Bolna responded, but no execution ID was returned."
      });
    }

    res.json({
      success: true,
      message: "Call request accepted by Bolna.",
      execution_id: executionId
    });

  } catch (error) {
    console.error("Call error:", error);

    res.status(500).json({
      error: "Unable to connect to Bolna."
    });
  }
});

app.post("/api/feedback", (req, res) => {
  try {
    const { execution_id, rating, review } = req.body;

    if (!execution_id || !rating || !review) {
      return res.status(400).json({
        error: "Feedback details are incomplete."
      });
    }

    const feedback = fs.existsSync(feedbackFile)
      ? JSON.parse(fs.readFileSync(feedbackFile, "utf8"))
      : [];

    feedback.push({
      execution_id,
      rating,
      review,
      created_at: new Date().toISOString()
    });

    fs.writeFileSync(
      feedbackFile,
      JSON.stringify(feedback, null, 2)
    );

    res.json({
      success: true,
      message: "Feedback saved successfully."
    });

  } catch (error) {
    console.error("Feedback error:", error);

    res.status(500).json({
      error: "Could not save feedback."
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`TRAVORA backend running on port ${PORT}`);
});
