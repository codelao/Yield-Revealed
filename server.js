const path = require("path");
const express = require("express");
const messages = require('./messages.json');


const app = express();
const PORT = process.env.PORT || 3000;
const PREDICT_URL = process.env.PREDICT_URL || "http://127.0.0.1:8000/predict";
const PREDICT_TIMEOUT_MS = 15000;

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/predict", async (req, res) => {
  const { state, crop, year, annualRainfall, monsoonRainfall, previousYearYield } = req.body ?? {};
  if (
    typeof state !== "string" || state.trim() === "" || state.length > 100 ||
    typeof crop !== "string" || crop.trim() === "" || crop.length > 100 ||
    !Number.isInteger(year) || year < 1998 || year > 2100 ||
    !Number.isFinite(annualRainfall) || annualRainfall < 200.0 || annualRainfall > 4000.0 ||
    !Number.isFinite(monsoonRainfall) || monsoonRainfall < 200.0 || monsoonRainfall > 2500.0 ||
    !Number.isFinite(previousYearYield) || previousYearYield < 0.0 || previousYearYield > 500.0
  ) {
    return res.status(400).json({ error: messages.errors.invalid_input });
  }

  try {
    const response = await fetch(
      PREDICT_URL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          state: state.trim(),
          crop: crop.trim(),
          year,
          annualRainfall,
          monsoonRainfall,
          previousYearYield,
        }),
        signal: AbortSignal.timeout(PREDICT_TIMEOUT_MS),
      }
    );

    if (!response.ok) {
      console.error(response.status, await response.text());
      return res.status(500).json({ error: messages.errors.script_results });
    }
    let result;
    try {
      result = await response.json();
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: messages.errors.parsing });
    }
    res.json(result);

  } catch (error) {
    console.error(error);
    const status = error.name === "TimeoutError" ? 504 : 502;
    res.status(status).json({ error: messages.errors.script_exec });
  }
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed" || err.type === "entity.too.large") {
    return res.status(400).json({ error: messages.errors.invalid_input });
  }
  next(err);
});


app.listen(PORT, "127.0.0.1", () => {
  console.log(`Server is up on http://127.0.0.1:${PORT}`);
});
