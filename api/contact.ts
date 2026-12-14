import type { IncomingMessage, ServerResponse } from "node:http";
const calls = new Map<string, number>();
export default async function contact(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse,
) {
  function reply(status: number, state: string) {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify({ state }));
  }
  if (
    req.method !== "POST" ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return reply(405, "error");
  if (
    req.headers.origin &&
    (!URL.canParse(req.headers.origin) ||
      new URL(req.headers.origin).host !== req.headers.host)
  )
    return reply(403, "error");
  const {
    RESEND_API_KEY: key,
    CONTACT_FROM: from,
    CONTACT_TO: to,
  } = process.env;
  if (!key || !from || !to) return reply(503, "offline");
  const { name, email, subject, message, site } = (req.body ?? {}) as Record<
    string,
    unknown
  >;
  if (
    site ||
    [name, email, subject, message].some(
      (v, i) =>
        typeof v !== "string" ||
        !v.trim() ||
        v.length > [100, 254, 160, 4000][i],
    ) ||
    /[\r\n]/.test(String(subject) + String(name)) ||
    !/^\S+@[^@\s]+\.\S+$/.test(String(email))
  )
    return reply(400, "error");
  const ip = String(
    req.headers["x-vercel-forwarded-for"] || req.socket.remoteAddress,
  );
  const now = Date.now();
  for (const [k, expiry] of calls) if (expiry < now) calls.delete(k);
  if (calls.has(ip)) return reply(429, "error");
  calls.set(ip, now + 30000);
  const headers = {
    Authorization: "Bearer " + key,
    "Content-Type": "application/json",
  };
  let sent = false;
  try {
    const url = "https://api.resend.com/emails";
    const result = await fetch(url, {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        from,
        to,
        subject,
        reply_to: email,
        text: name + " <" + email + ">\n\n" + message,
      }),
    });
    if (!result.ok) return reply(502, "error");
    sent = true;
    const { id } = await result.json();
    for (let i = 0; i < 3; i++) {
      await new Promise((resolve) => setTimeout(resolve, 1350));
      const check = await fetch(url + "/" + encodeURIComponent(id), {
        headers,
        signal: AbortSignal.timeout(2000),
      });
      if (!check.ok) break;
      const { last_event } = await check.json();
      if (["delivered", "opened", "clicked"].includes(last_event))
        return reply(200, "success");
      if (["bounced", "failed", "suppressed"].includes(last_event))
        return reply(502, "error");
    }
    reply(202, "pending");
  } catch {
    reply(sent ? 202 : 502, sent ? "pending" : "error");
  }
}
