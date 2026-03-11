const express = require("express");
const path = require("path");

const app = express();
app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Proxy endpoint to avoid CORS issues
app.post("/api/compress", async (req, res) => {
  const { endpoint, apiKey, input, model, aggressiveness } = req.body;

  if (!endpoint || !apiKey || !input) {
    return res.status(400).json({ error: "Missing endpoint, apiKey, or input" });
  }

  try {
    const url = endpoint.replace(/\/+$/, "") + "/v1/compress";
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model || "bear-1.2",
        input,
        compression_settings: {
          aggressiveness: aggressiveness ?? 0.5,
        },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json(data);
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Dashboard running at http://localhost:${PORT}`);
});
