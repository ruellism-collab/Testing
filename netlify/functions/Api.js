
exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };

  const response = (statusCode, data) => ({
    statusCode,
    headers,
    body: JSON.stringify(data)
  });

  if (event.httpMethod === "OPTIONS") {
    return response(200, { ok: true });
  }

  if (event.httpMethod !== "POST") {
    return response(405, {
      ok: false,
      error: "Method not allowed."
    });
  }

  try {
    const body = JSON.parse(event.body || "{}");

    // Check tutor password
    const dashboardPassword =
      process.env.DASHBOARD_PASSWORD;

    if (!dashboardPassword ||
        body.password !== dashboardPassword) {
      return response(401, {
        ok: false,
        error: "Invalid password."
      });
    }

    // Check environment variables
    const appsScriptUrl = process.env.APPS_SCRIPT_URL;
    const apiSecret = process.env.APPS_SCRIPT_API_SECRET;

    if (!appsScriptUrl || !apiSecret) {
      throw new Error("API environment variables are missing.");
    }

    // Send request to Google Apps Script
    const upstream = await fetch(appsScriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        secret: apiSecret,
        action: body.action,
        args: Array.isArray(body.args) ? body.args : []
      }),
      redirect: "follow"
    });

    const rawText = await upstream.text();

    let result;

    try {
      result = JSON.parse(rawText);
    } catch (error) {
      throw new Error(
        "Apps Script returned invalid JSON. HTTP " +
        upstream.status + ": " +
        rawText.substring(0, 250)
      );
    }

    return response(
      upstream.ok ? 200 : upstream.status,
      result
    );

  } catch (error) {
    return response(500, {
      ok: false,
      error: error.message || String(error)
    });
  }
};
