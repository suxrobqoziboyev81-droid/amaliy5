// backend/server.js — Node.js + Express REST API (/api/atamalar)
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const DATA_FAYL = path.join(__dirname, "data.json");

app.use(cors());
app.use(express.json());

// Ma'lumotlarni data.json faylidan o'qish va yozish
function oqi() {
  const matn = fs.readFileSync(DATA_FAYL, "utf8");
  return JSON.parse(matn);
}

function yoz(malumot) {
  fs.writeFileSync(DATA_FAYL, JSON.stringify(malumot, null, 2), "utf8");
}

// Kiritilgan ma'lumotlarni tekshirish (POST va PUT uchun)
function malumotniTekshir(tana) {
  const { nomi, kategoriya, narx } = tana;
  if (!nomi || typeof nomi !== "string" || nomi.trim().length < 2) {
    return "Modul nomi kiritilishi shart (kamida 2 ta belgi).";
  }
  if (!kategoriya || typeof kategoriya !== "string" || kategoriya.trim() === "") {
    return "Kategoriya tanlanishi shart.";
  }
  const sonNarx = Number(narx);
  if (!Number.isFinite(sonNarx) || sonNarx <= 0) {
    return "Narx musbat son bo'lishi shart (0 dan katta).";
  }
  return null;
}

// 1. GET /api/atamalar — barcha atamalar ro'yxati (?q=matn qidiruv parametri bilan)
app.get("/api/atamalar", (req, res) => {
  const royxat = oqi();
  const q = (req.query.q || "").trim().toLowerCase();

  if (!q) {
    return res.status(200).json(royxat);
  }

  const filtrlangan = royxat.filter((el) => {
    const nomMos = (el.nomi || "").toLowerCase().includes(q);
    const katMos = (el.kategoriya || "").toLowerCase().includes(q);
    const izohMos = (el.izoh || "").toLowerCase().includes(q);
    const tegMos = Array.isArray(el.teglar) && el.teglar.some((t) => t.toLowerCase().includes(q));
    return nomMos || katMos || izohMos || tegMos;
  });

  return res.status(200).json(filtrlangan);
});

// 2. GET /api/atamalar/:id — bitta elementni ID bo'yicha olish
app.get("/api/atamalar/:id", (req, res) => {
  const id = Number(req.params.id);
  const topilgan = oqi().find((el) => el.id === id);

  if (!topilgan) {
    return res.status(404).json({ xato: "Berilgan ID bo'yicha atama topilmadi." });
  }

  return res.status(200).json(topilgan);
});

// 3. POST /api/atamalar — yangi element qo'shish
app.post("/api/atamalar", (req, res) => {
  const xato = malumotniTekshir(req.body);
  if (xato) {
    return res.status(400).json({ xato });
  }

  const royxat = oqi();
  const teglar = Array.isArray(req.body.teglar)
    ? req.body.teglar
    : typeof req.body.teglar === "string" && req.body.teglar.trim() !== ""
      ? req.body.teglar.split(",").map((t) => t.trim()).filter(Boolean)
      : ["yangi"];

  const yangiElement = {
    id: Date.now(),
    nomi: req.body.nomi.trim(),
    kategoriya: req.body.kategoriya.trim().toLowerCase(),
    narx: Number(req.body.narx),
    mavjud: req.body.mavjud !== undefined ? Boolean(req.body.mavjud) : true,
    rasm: (req.body.rasm && req.body.rasm.trim()) || "rasmlar/js-dom.png",
    teglar,
    daraja: (req.body.daraja && req.body.daraja.trim()) || "O'rta",
    izoh: (req.body.izoh && req.body.izoh.trim()) || "Yangi qo'shilgan dasturlash moduli."
  };

  royxat.push(yangiElement);
  yoz(royxat);

  return res.status(201).json(yangiElement);
});

// 4. PUT /api/atamalar/:id — mavjud elementni to'liq yangilash
app.put("/api/atamalar/:id", (req, res) => {
  const id = Number(req.params.id);
  const royxat = oqi();
  const indeks = royxat.findIndex((el) => el.id === id);

  if (indeks === -1) {
    return res.status(404).json({ xato: "Yangilash uchun berilgan ID topilmadi." });
  }

  const xato = malumotniTekshir(req.body);
  if (xato) {
    return res.status(400).json({ xato });
  }

  const eski = royxat[indeks];
  const yangilangan = {
    ...eski,
    nomi: req.body.nomi.trim(),
    kategoriya: req.body.kategoriya.trim().toLowerCase(),
    narx: Number(req.body.narx),
    mavjud: req.body.mavjud !== undefined ? Boolean(req.body.mavjud) : eski.mavjud,
    rasm: (req.body.rasm && req.body.rasm.trim()) || eski.rasm,
    teglar: Array.isArray(req.body.teglar) ? req.body.teglar : eski.teglar,
    daraja: (req.body.daraja && req.body.daraja.trim()) || eski.daraja,
    izoh: (req.body.izoh && req.body.izoh.trim()) || eski.izoh
  };

  royxat[indeks] = yangilangan;
  yoz(royxat);

  return res.status(200).json(yangilangan);
});

// 5. DELETE /api/atamalar/:id — elementni o'chirish
app.delete("/api/atamalar/:id", (req, res) => {
  const id = Number(req.params.id);
  const royxat = oqi();
  const indeks = royxat.findIndex((el) => el.id === id);

  if (indeks === -1) {
    return res.status(404).json({ xato: "O'chirish uchun berilgan ID topilmadi." });
  }

  const [ochirilgan] = royxat.splice(indeks, 1);
  yoz(royxat);

  return res.status(200).json({
    xabar: "Atama muvaffaqiyatli o'chirildi.",
    ochirilgan
  });
});

app.listen(PORT, () => {
  console.log(`Server ishga tushdi: http://localhost:${PORT}/api/atamalar`);
});
