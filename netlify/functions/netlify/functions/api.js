const crypto = require("crypto");

function json(statusCode, payload) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload)
  };
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return json(405, { ok: false, error: "Method not allowed." });
  }

  const appsScriptUrl = process.env.APPS_SCRIPT_URL;
  const apiSecret = process.env.APPS_SCRIPT_API_SECRET;
  const dashboardPassword = process.env.DASHBOARD_PASSWORD;

  if (!appsScriptUrl || !apiSecret || !dashboardPassword) {
    return json(500, { ok: false, error: "Netlify environment variables are not configured." });
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch (_) {
    return json(400, { ok: false, error: "Invalid request body." });
  }

  if (!safeEqual(body.password, dashboardPassword)) {
    return json(401, { ok: false, error: "Password salah. Periksa kembali password akses." });
  }

  const allowedActions = new Set([
    "getInitialData",
    "getDashboardData",
    "getCampData",
    "getMonthlyRecapOptions",
    "getMonthlyRecapData"
  ]);

  if (!allowedActions.has(body.action)) {
    return json(400, { ok: false, error: "Unknown action." });
  }

  try {
    const upstream = await fetch(appsScriptUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: apiSecret,
        action: body.action,
        args: Array.isArray(body.args) ? body.args : []
      }),
      redirect: "follow"
    });

    const raw = await upstream.text();
    let result;
    try {
      result = JSON.parse(raw);
    } catch (_) {
      return json(502, {
        ok: false,
        error: "Apps Script returned an unreadable response. Check its Web App deployment."
      });
    }

    if (!upstream.ok || !result.ok) {
      return json(502, { ok: false, error: result.error || "Apps Script request failed." });
    }

    return json(200, { ok: true, data: result.data });
  } catch (error) {
    return json(502, { ok: false, error: "Could not connect to Apps Script: " + error.message });
  }
};
