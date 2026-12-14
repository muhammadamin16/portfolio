import assert from "node:assert/strict";
import contact from "../api/contact.ts";
const body = {
  name: "Tester",
  email: "test@example.com",
  subject: "Test",
  message: "Body",
};
let counter = 0;
async function request(data = body, origin = "https://example.com") {
  let status, state;
  await contact(
    {
      method: "POST",
      body: data,
      socket: { remoteAddress: String(counter++) },
      headers: {
        host: "example.com",
        origin,
        "content-type": "application/json",
      },
    },
    {
      writeHead(code) {
        status = code;
      },
      end(result) {
        state = JSON.parse(result).state;
      },
    },
  );
  return [status, state];
}
delete process.env.RESEND_API_KEY;
assert.deepEqual(await request(), [503, "offline"]);
Object.assign(process.env, {
  RESEND_API_KEY: "mock",
  CONTACT_FROM: "mock",
  CONTACT_TO: "mock",
});
assert.deepEqual(await request(body, "https://other.example"), [403, "error"]);
assert.deepEqual(await request({ ...body, email: "invalid" }), [400, "error"]);
assert.deepEqual(await request({ ...body, subject: "a\nb" }), [400, "error"]);
for (const [event, expected] of [
  ["delivered", [200, "success"]],
  ["bounced", [502, "error"]],
  ["sent", [202, "pending"]],
]) {
  global.fetch = async (_, options) =>
    Response.json(
      options.method === "POST" ? { id: "1" } : { last_event: event },
    );
  assert.deepEqual(await request(), expected);
}
console.log("Contact checks passed with mocked provider");
