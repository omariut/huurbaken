import { createServer, type Server } from "node:http";

export type CapturedEmail = {
  from: string;
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  reply_to?: string | string[];
};

/**
 * A stand-in for api.resend.com. The app's real email code runs (templates,
 * translations, escaping, after()), but the POST lands here and is stored.
 * Tests read captured emails over HTTP: GET /__captured, DELETE to clear.
 */
export function startMockResend(port: number): Promise<Server> {
  let captured: CapturedEmail[] = [];
  const server = createServer((req, res) => {
    const json = (status: number, body: unknown) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(body));
    };
    if (req.url === "/__captured" && req.method === "GET") return json(200, captured);
    if (req.url === "/__captured" && req.method === "DELETE") {
      captured = [];
      return json(200, { ok: true });
    }
    if (req.url === "/emails" && req.method === "POST") {
      let body = "";
      req.on("data", (chunk) => (body += chunk));
      req.on("end", () => {
        captured.push(JSON.parse(body));
        json(200, { id: `mock_${captured.length}` });
      });
      return;
    }
    json(404, { message: "not found" });
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve(server)));
}
