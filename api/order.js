export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "RESEND_API_KEY is not configured" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const {
      customerName = "Customer",
      source = "Order",
      policyAgreed = false,
      summary = "",
      items = [],
      total = "",
      type = "",
      occasionDate = "",
      measurements = "",
      notes = ""
    } = body;

    if (!policyAgreed) {
      return res.status(400).json({ error: "Customer policies must be agreed to before ordering" });
    }

    const toEmail = process.env.ORDER_TO_EMAIL || "edeninspiration28@gmail.com";
    const fromEmail = process.env.RESEND_FROM || "Eden Fashion Treasures <onboarding@resend.dev>";

    const lines = [
      `New ${source} from ${customerName}`,
      `Policy Agreement: Confirmed (read, understood & agreed to abide)`,
      type ? `Category: ${type}` : "",
      occasionDate ? `Occasion Date: ${occasionDate}` : "",
      measurements ? `Measurements: ${measurements}` : "",
      notes ? `Details/Notes: ${notes}` : "",
      items.length ? `\nItems:\n${items.map((i) => `- ${i.name} | Size ${i.size} | Qty ${i.qty}${i.note ? ` | Note: ${i.note}` : ""}`).join("\n")}` : "",
      total ? `\nTotal: ${total}` : "",
      summary ? `\nWhatsApp Message:\n${summary}` : ""
    ].filter(Boolean).join("\n");

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: `New ${source} — ${customerName} | Eden Fashion Treasures`,
        text: lines
      })
    });

    const data = await resendRes.json();
    if (!resendRes.ok) {
      return res.status(resendRes.status).json({ error: data?.message || "Failed to send email" });
    }

    return res.status(200).json({ ok: true, id: data.id });
  } catch (err) {
    return res.status(500).json({ error: err?.message || "Unexpected server error" });
  }
}
