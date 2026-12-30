import { createRemoteJWKSet, jwtVerify } from "jose";

interface Env {
  DB: D1Database;
  ACCESS_TEAM_DOMAIN: string;
  ACCESS_AUD: string;
  ALLOWED_ORIGIN: string;
}

type CompanyInput = { name?: string; phone?: string; email?: string; address?: string; city?: string; state?: string; category?: string; notes?: string };
type WorkerInput = { company_id?: string; full_name?: string; phone?: string; email?: string; designation?: string; address?: string; notes?: string };
type CorrespondenceInput = { company_id?: string | null; worker_id?: string | null; direction?: "inbound" | "outbound" | "internal"; subject?: string; reference_number?: string; letter_date?: string; summary?: string };
type DiaryInput = { company_id?: string | null; worker_id?: string | null; title?: string; body?: string; happened_at?: string };

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });

function normalize(value: string) { return value.trim().toLocaleLowerCase("en"); }
function validText(value: unknown, max = 500): value is string { return typeof value === "string" && value.trim().length > 0 && value.length <= max; }

async function authorize(request: Request, env: Env): Promise<boolean> {
  if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return false;
  const cookie = request.headers.get("cookie") || "";
  const cookieToken = cookie.match(/(?:^|;\s*)CF_Authorization=([^;]+)/)?.[1];
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const token = cookieToken ? decodeURIComponent(cookieToken) : bearer;
  if (!token) return false;
  try {
    const issuer = `https://${env.ACCESS_TEAM_DOMAIN}`;
    const jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    await jwtVerify(token, jwks, { issuer, audience: env.ACCESS_AUD });
    return true;
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("origin");
    const headers = new Headers({
      "access-control-allow-origin": env.ALLOWED_ORIGIN || "null",
      "access-control-allow-credentials": "true",
      "vary": "Origin",
    });
    if (request.method === "OPTIONS") {
      if (!origin || origin !== env.ALLOWED_ORIGIN) return new Response(null, { status: 403 });
      headers.set("access-control-allow-methods", "GET,POST,OPTIONS");
      headers.set("access-control-allow-headers", "content-type,authorization");
      return new Response(null, { status: 204, headers });
    }
    if (origin && origin !== env.ALLOWED_ORIGIN) return json({ error: "Origin not allowed" }, 403);
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") return json({ ok: true, service: "private-business-diary-api" }, 200, origin || undefined, env.ALLOWED_ORIGIN);
    if (!await authorize(request, env)) return json({ error: "Authentication required" }, 401, origin || undefined, env.ALLOWED_ORIGIN);

    try {
      if (url.pathname === "/companies" && request.method === "GET") {
        const q = (url.searchParams.get("q") || "").trim().slice(0, 120);
        const rows = q
          ? await env.DB.prepare("SELECT id,name,phone,email,address,city,state,category,notes,created_at,updated_at FROM companies WHERE name LIKE ? OR phone LIKE ? ORDER BY name LIMIT 100").bind(`%${q}%`, `%${q}%`).all()
          : await env.DB.prepare("SELECT id,name,phone,email,address,city,state,category,notes,created_at,updated_at FROM companies ORDER BY name LIMIT 100").all();
        return json({ data: rows.results }, 200, origin || undefined, env.ALLOWED_ORIGIN);
      }
      if (url.pathname === "/companies" && request.method === "POST") {
        const body = await request.json() as CompanyInput;
        if (!validText(body.name, 200)) return json({ error: "Company name is required (max 200 characters)." }, 400, origin || undefined, env.ALLOWED_ORIGIN);
        const id = crypto.randomUUID();
        try {
          await env.DB.prepare("INSERT INTO companies (id,name,normalized_name,phone,email,address,city,state,category,notes) VALUES (?,?,?,?,?,?,?,?,?,?)")
            .bind(id, body.name.trim(), normalize(body.name), body.phone?.trim() || null, body.email?.trim() || null, body.address?.trim() || null, body.city?.trim() || null, body.state?.trim() || null, body.category?.trim() || null, body.notes?.trim() || null).run();
        } catch (error) {
          if (String(error).toLowerCase().includes("unique")) return json({ error: "A company with this normalized name already exists." }, 409, origin || undefined, env.ALLOWED_ORIGIN);
          throw error;
        }
        return json({ id }, 201, origin || undefined, env.ALLOWED_ORIGIN);
      }
      if (url.pathname === "/workers" && request.method === "GET") {
        const q = (url.searchParams.get("q") || "").trim().slice(0, 120);
        const rows = q
          ? await env.DB.prepare("SELECT w.id,w.company_id,w.full_name,w.phone,w.email,w.designation,w.address,w.notes,c.name AS company_name FROM workers w JOIN companies c ON c.id=w.company_id WHERE w.full_name LIKE ? OR w.phone LIKE ? ORDER BY w.full_name LIMIT 100").bind(`%${q}%`, `%${q}%`).all()
          : await env.DB.prepare("SELECT w.id,w.company_id,w.full_name,w.phone,w.email,w.designation,w.address,w.notes,c.name AS company_name FROM workers w JOIN companies c ON c.id=w.company_id ORDER BY w.full_name LIMIT 100").all();
        return json({ data: rows.results });
      }
      if (url.pathname === "/workers" && request.method === "POST") {
        const body = await request.json() as WorkerInput;
        if (!validText(body.full_name, 200) || !validText(body.company_id, 100)) return json({ error: "Worker name and company are required." }, 400, origin || undefined, env.ALLOWED_ORIGIN);
        const company = await env.DB.prepare("SELECT id FROM companies WHERE id=?").bind(body.company_id).first();
        if (!company) return json({ error: "Selected company was not found." }, 404, origin || undefined, env.ALLOWED_ORIGIN);
        const id = crypto.randomUUID();
        await env.DB.prepare("INSERT INTO workers (id,company_id,full_name,normalized_name,phone,email,designation,address,notes) VALUES (?,?,?,?,?,?,?,?,?)")
          .bind(id, body.company_id, body.full_name.trim(), normalize(body.full_name), body.phone?.trim() || null, body.email?.trim() || null, body.designation?.trim() || null, body.address?.trim() || null, body.notes?.trim() || null).run();
        return json({ id }, 201);
      }
      if (url.pathname === "/correspondence" && request.method === "GET") {
        const q = (url.searchParams.get("q") || "").trim().slice(0, 120);
        const rows = q
          ? await env.DB.prepare("SELECT x.*,c.name AS company_name,w.full_name AS worker_name FROM correspondence x LEFT JOIN companies c ON c.id=x.company_id LEFT JOIN workers w ON w.id=x.worker_id WHERE x.subject LIKE ? OR x.reference_number LIKE ? OR x.summary LIKE ? ORDER BY COALESCE(x.letter_date,x.created_at) DESC LIMIT 100").bind(`%${q}%`, `%${q}%`, `%${q}%`).all()
          : await env.DB.prepare("SELECT x.*,c.name AS company_name,w.full_name AS worker_name FROM correspondence x LEFT JOIN companies c ON c.id=x.company_id LEFT JOIN workers w ON w.id=x.worker_id ORDER BY COALESCE(x.letter_date,x.created_at) DESC LIMIT 100").all();
        return json({ data: rows.results }, 200, origin || undefined, env.ALLOWED_ORIGIN);
      }
      if (url.pathname === "/correspondence" && request.method === "POST") {
        const body = await request.json() as CorrespondenceInput;
        if (!validText(body.subject, 250) || !["inbound","outbound","internal"].includes(body.direction || "")) return json({ error: "Subject and a valid direction are required." }, 400, origin || undefined, env.ALLOWED_ORIGIN);
        const id = crypto.randomUUID();
        await env.DB.prepare("INSERT INTO correspondence (id,company_id,worker_id,direction,subject,reference_number,letter_date,summary) VALUES (?,?,?,?,?,?,?,?)")
          .bind(id, body.company_id || null, body.worker_id || null, body.direction, body.subject.trim(), body.reference_number?.trim() || null, body.letter_date || null, body.summary?.trim() || null).run();
        return json({ id }, 201, origin || undefined, env.ALLOWED_ORIGIN);
      }
      if (url.pathname === "/diary-notes" && request.method === "GET") {
        const q = (url.searchParams.get("q") || "").trim().slice(0, 120);
        const rows = q
          ? await env.DB.prepare("SELECT n.*,c.name AS company_name,w.full_name AS worker_name FROM diary_notes n LEFT JOIN companies c ON c.id=n.company_id LEFT JOIN workers w ON w.id=n.worker_id WHERE n.title LIKE ? OR n.body LIKE ? ORDER BY COALESCE(n.happened_at,n.created_at) DESC LIMIT 100").bind(`%${q}%`, `%${q}%`).all()
          : await env.DB.prepare("SELECT n.*,c.name AS company_name,w.full_name AS worker_name FROM diary_notes n LEFT JOIN companies c ON c.id=n.company_id LEFT JOIN workers w ON w.id=n.worker_id ORDER BY COALESCE(n.happened_at,n.created_at) DESC LIMIT 100").all();
        return json({ data: rows.results }, 200, origin || undefined, env.ALLOWED_ORIGIN);
      }
      if (url.pathname === "/diary-notes" && request.method === "POST") {
        const body = await request.json() as DiaryInput;
        if (!validText(body.title, 250) || !validText(body.body, 10000)) return json({ error: "Title and note body are required." }, 400, origin || undefined, env.ALLOWED_ORIGIN);
        const id = crypto.randomUUID();
        await env.DB.prepare("INSERT INTO diary_notes (id,company_id,worker_id,title,body,happened_at) VALUES (?,?,?,?,?,?)")
          .bind(id, body.company_id || null, body.worker_id || null, body.title.trim(), body.body.trim(), body.happened_at || null).run();
        return json({ id }, 201, origin || undefined, env.ALLOWED_ORIGIN);
      }
      return json({ error: "Not found" }, 404, origin || undefined, env.ALLOWED_ORIGIN);
    } catch {
      return json({ error: "Request could not be completed." }, 500, origin || undefined, env.ALLOWED_ORIGIN);
    }
  },
};
