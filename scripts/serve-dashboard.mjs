#!/usr/bin/env node
// Serve this repo over plain HTTP on localhost so the dashboard runs from a
// real origin (http://localhost:PORT/dashboard/index.html) instead of file://.
// Cross-model consensus 2026-12-01: file:// (Origin: null) is an anti-pattern —
// the HyperNexus kernel echoes CORS for localhost origins but not null, and
// CDP probes read honestly from a served page. No dependencies. Ctrl-C to stop.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = normalize(fileURLToPath(new URL("..", import.meta.url))).replace(
	/[\\/]+$/,
	"",
);
const PORT = Number(process.env.PORT || 4199);
const MIME = {
	".html": "text/html",
	".js": "text/javascript",
	".mjs": "text/javascript",
	".css": "text/css",
	".json": "application/json",
	".svg": "image/svg+xml",
	".png": "image/png",
	".pdf": "application/pdf",
};

createServer(async (req, res) => {
	try {
		const rel = decodeURIComponent(new URL(req.url, "http://x").pathname);
		// Redirect "/" to the canonical path so relative asset refs (styles.css,
		// app.js) resolve under /dashboard/ instead of 404ing at the root.
		if (rel === "/" || rel === "") {
			res.writeHead(302, { location: "/dashboard/index.html" });
			return res.end();
		}
		const file = normalize(join(ROOT, rel));
		if (!file.startsWith(ROOT + sep) && file !== ROOT) {
			res.writeHead(403);
			return res.end("forbidden");
		}
		const body = await readFile(file);
		res.writeHead(200, {
			"content-type": MIME[extname(file)] || "application/octet-stream",
			"cache-control": "no-store",
		});
		res.end(body);
	} catch {
		res.writeHead(404);
		res.end("not found");
	}
}).listen(PORT, "127.0.0.1", () => {
	console.log(
		`UnitedCore dashboard: http://localhost:${PORT}/dashboard/index.html`,
	);
});
