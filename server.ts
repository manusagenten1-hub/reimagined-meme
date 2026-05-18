import express from "express";
import path from "path";
import fs from "fs/promises";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
app.use(express.json());

const DATA_FILE = path.join(process.cwd(), "links-data.json");
const ADMIN_PASSWORD = "dhgn812irgb489rtc8rg743gt3gt76t76t762tbf75872gu4yighbfdohnfdçajçjVGFCRDFred5er568y8--)(*&";

// Initial defaults
let db = {
  links: [
    { id: "1", label: "Nexora Web", url: "https://nexoraweb-ten.vercel.app/", icon: "Globe", clicks: 0 },
    { id: "2", label: "Canal do Discord", url: "https://discord.gg/DGP85ew96", icon: "MessageCircle", clicks: 0 },
    { id: "3", label: "TrackFlow - CRM", url: "https://trackflow-web-pt.vercel.app/", icon: "BarChart3", clicks: 0 },
    { id: "4", label: "Código da Execução", url: "https://codigodaexecucao-web-dp.vercel.app/", icon: "Zap", clicks: 0 },
    { id: "5", label: "Instagram The Marketing Triad", url: "https://www.instagram.com/ocodigo_daevolucao?igsh=MmJubzBjeGpxZnVw", icon: "Instagram", clicks: 0 }
  ],
  whatsappClicks: 0
};

// Load existing data
async function loadData() {
  try {
    const data = await fs.readFile(DATA_FILE, "utf-8");
    db = JSON.parse(data);
  } catch (err) {
    // If file doesn't exist, use write defaults
    await saveData();
  }
}

// Save data
async function saveData() {
  await fs.writeFile(DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
}

// Middleware to check admin password
function requireAdmin(req, res, next) {
  const pwd = req.headers["x-admin-password"];
  if (pwd !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// API Routes
app.get("/api/links", (req, res) => {
  res.json(db.links);
});

app.get("/api/stats", requireAdmin, (req, res) => {
  res.json({ links: db.links, whatsappClicks: db.whatsappClicks });
});

app.post("/api/links", requireAdmin, async (req, res) => {
  const { label, url, icon } = req.body;
  const newLink = {
    id: Date.now().toString(),
    label,
    url,
    icon: icon || "Globe",
    clicks: 0
  };
  db.links.push(newLink);
  await saveData();
  res.json(newLink);
});

app.put("/api/links/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { label, url, icon } = req.body;
  const linkIndex = db.links.findIndex((l) => l.id === id);
  
  if (linkIndex >= 0) {
    db.links[linkIndex] = { ...db.links[linkIndex], label, url, icon };
    await saveData();
    res.json(db.links[linkIndex]);
  } else {
    res.status(404).json({ error: "Link not found" });
  }
});

app.delete("/api/links/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  db.links = db.links.filter((l) => l.id !== id);
  await saveData();
  res.json({ success: true });
});

app.post("/api/links/:id/click", async (req, res) => {
  const { id } = req.params;
  if (id === "whatsapp") {
    db.whatsappClicks += 1;
    await saveData();
    return res.json({ success: true });
  }

  const link = db.links.find((l) => l.id === id);
  if (link) {
    link.clicks = (link.clicks || 0) + 1;
    await saveData();
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Link not found" });
  }
});

async function startServer() {
  await loadData();

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
