// frontend/js/katalog.js — Katalog ma'lumotlarini o'z REST API'imizdan (localhost:3000) o'qish,
// yangi element qo'shish (POST) va o'chirish (DELETE)

const SERVER_API = "http://localhost:3000/api/atamalar";

const kategoriyaNomlari = {
  frontend: "Frontend",
  backend: "Backend",
  algoritm: "Algoritmlar",
  baza: "Ma'lumotlar bazasi"
};

// Serverdan kelgan joriy ro'yxat (modal va filtrlar uchun)
window.atamalarRoyxati = [];

function narxFormatla(summa) {
  return Math.round(summa).toLocaleString("uz-UZ").replace(/,/g, " ") + " so'm";
}

function serverXatosiniKorsat(matn) {
  const xatoQuti = document.getElementById("server-xato");
  if (!xatoQuti) return;
  if (matn) {
    xatoQuti.textContent = matn;
    xatoQuti.classList.add("korinadi");
  } else {
    xatoQuti.textContent = "";
    xatoQuti.classList.remove("korinadi");
  }
}

// Statistika blokini reduce va find bilan hisoblash
function statistikaChiqar(royxat) {
  const jamiEl = document.getElementById("stat-jami");
  const ortachaEl = document.getElementById("stat-ortacha");
  const engQimmatEl = document.getElementById("stat-qimmat");

  if (!jamiEl || !ortachaEl || !engQimmatEl) return;

  if (royxat.length === 0) {
    jamiEl.textContent = "0 ta modul";
    ortachaEl.textContent = "0 so'm";
    engQimmatEl.textContent = "—";
    return;
  }

  const jamiNarx = royxat.reduce((yigindi, modul) => yigindi + modul.narx, 0);
  const ortachaNarx = jamiNarx / royxat.length;
  const maksimalNarx = royxat.reduce(
    (engKatta, modul) => (modul.narx > engKatta ? modul.narx : engKatta),
    royxat[0].narx
  );
  const engQimmatModul = royxat.find((modul) => modul.narx === maksimalNarx);

  jamiEl.textContent = royxat.length + " ta modul";
  ortachaEl.textContent = narxFormatla(ortachaNarx);
  engQimmatEl.textContent = engQimmatModul
    ? engQimmatModul.nomi + " (" + narxFormatla(engQimmatModul.narx) + ")"
    : "—";
}

function kategoriyaFiltriniToldir(royxat) {
  const kategoriyaSelect = document.getElementById("kategoriya-filtr");
  if (!kategoriyaSelect) return;

  const eskiQiymat = kategoriyaSelect.value || "barchasi";
  kategoriyaSelect.replaceChildren();

  const barchasiOption = document.createElement("option");
  barchasiOption.value = "barchasi";
  barchasiOption.textContent = "Barcha kategoriyalar";
  kategoriyaSelect.append(barchasiOption);

  const barchaKat = royxat.map((m) => m.kategoriya);
  const noyobKat = barchaKat.filter((k, idx) => barchaKat.indexOf(k) === idx);

  noyobKat.forEach((kat) => {
    const option = document.createElement("option");
    option.value = kat;
    option.textContent = kategoriyaNomlari[kat] || kat;
    kategoriyaSelect.append(option);
  });

  if (noyobKat.includes(eskiQiymat)) {
    kategoriyaSelect.value = eskiQiymat;
  }
}

// Kartalarni DOM orqali yaratish (har bir kartada «O'chirish» tugmasi bilan)
function katalogChiqar(royxat) {
  const konteyner = document.getElementById("katalog-konteyner");
  const natijaSoni = document.getElementById("natija-soni");
  if (!konteyner) return;

  konteyner.replaceChildren();

  if (natijaSoni) {
    natijaSoni.textContent = "Ko'rsatilmoqda: " + royxat.length + " ta element";
  }

  if (royxat.length === 0) {
    const boshXabar = document.createElement("p");
    boshXabar.className = "bosh-natija";
    boshXabar.textContent = "Hech narsa topilmadi";
    konteyner.append(boshXabar);
    return;
  }

  const sevimlilar = typeof sevimlilarniOl === "function" ? sevimlilarniOl() : [];

  royxat.forEach((modul) => {
    const karta = document.createElement("article");
    karta.className = "karta katalog-karta";
    karta.dataset.id = modul.id;

    const belgi = document.createElement("span");
    belgi.className = modul.mavjud ? "karta-belgi yashil" : "karta-belgi";
    belgi.textContent = modul.mavjud ? "Mavjud" : "Tez kunda";

    const rasm = document.createElement("img");
    rasm.className = "karta-rasm";
    rasm.src = modul.rasm || "rasmlar/js-dom.png";
    rasm.alt = modul.nomi + " sxemasi";
    rasm.loading = "lazy";

    const meta = document.createElement("p");
    meta.className = "karta-meta";
    meta.textContent = (kategoriyaNomlari[modul.kategoriya] || modul.kategoriya) + " · " + (modul.daraja || "O'rta");

    const sarlavha = document.createElement("h3");
    sarlavha.textContent = modul.nomi;

    const tavsif = document.createElement("p");
    tavsif.className = "karta-tavsif";
    tavsif.textContent = modul.izoh || "";

    const teglarQuti = document.createElement("div");
    teglarQuti.className = "teglar-quti";
    if (Array.isArray(modul.teglar)) {
      const tegEl = modul.teglar.map((teg) => {
        const span = document.createElement("span");
        span.className = "teg-badge";
        span.textContent = "#" + teg;
        return span;
      });
      teglarQuti.append(...tegEl);
    }

    const narx = document.createElement("p");
    narx.className = "karta-narx";
    narx.textContent = narxFormatla(modul.narx);

    const tugmalar = document.createElement("div");
    tugmalar.className = "karta-tugmalar";

    const batafsilBtn = document.createElement("button");
    batafsilBtn.type = "button";
    batafsilBtn.className = "tugma-asosiy batafsil-tugma";
    batafsilBtn.dataset.id = modul.id;
    batafsilBtn.textContent = "Batafsil";

    const sevimliBtn = document.createElement("button");
    sevimliBtn.type = "button";
    const sevimlimi = sevimlilar.includes(modul.id);
    sevimliBtn.className = sevimlimi ? "tugma-sevimli faol sevimli-tugma" : "tugma-sevimli sevimli-tugma";
    sevimliBtn.dataset.id = modul.id;
    sevimliBtn.textContent = sevimlimi ? "★" : "☆";
    sevimliBtn.title = "Sevimlilarga qo'shish";

    // C3. Har bir kartada «O'chirish» tugmasi (DELETE so'rov uchun)
    const ochirishBtn = document.createElement("button");
    ochirishBtn.type = "button";
    ochirishBtn.className = "tugma-ochirish ochirish-tugma";
    ochirishBtn.dataset.id = modul.id;
    ochirishBtn.textContent = "O'chirish";

    tugmalar.append(batafsilBtn, sevimliBtn, ochirishBtn);
    karta.append(belgi, rasm, meta, sarlavha, tavsif, teglarQuti, narx, tugmalar);
    konteyner.append(karta);
  });
}

function katalogniYangila() {
  const qidiruvInput = document.getElementById("qidiruv-input");
  const kategoriyaSelect = document.getElementById("kategoriya-filtr");
  const saralashSelect = document.getElementById("saralash-tanlov");
  const faqatSevimliCheckbox = document.getElementById("faqat-sevimli");

  const qidiruvMatni = qidiruvInput ? qidiruvInput.value.trim().toLowerCase() : "";
  const tanlanganKategoriya = kategoriyaSelect ? kategoriyaSelect.value : "barchasi";
  const saralashUsuli = saralashSelect ? saralashSelect.value : "standart";
  const faqatSevimli = faqatSevimliCheckbox ? faqatSevimliCheckbox.checked : false;
  const sevimlilar = typeof sevimlilarniOl === "function" ? sevimlilarniOl() : [];

  let natija = window.atamalarRoyxati.filter((modul) => {
    const nomMos = modul.nomi.toLowerCase().includes(qidiruvMatni);
    const katMos = tanlanganKategoriya === "barchasi" || modul.kategoriya === tanlanganKategoriya;
    const sevimliMos = !faqatSevimli || sevimlilar.includes(modul.id);
    return nomMos && katMos && sevimliMos;
  });

  natija = [...natija];
  if (saralashUsuli === "narx-osish") {
    natija.sort((a, b) => a.narx - b.narx);
  } else if (saralashUsuli === "narx-kamayish") {
    natija.sort((a, b) => b.narx - a.narx);
  } else if (saralashUsuli === "nom-alifbo") {
    natija.sort((a, b) => a.nomi.localeCompare(b.nomi, "uz"));
  }

  katalogChiqar(natija);
}

// C1 & C4. Serverdan GET so'rov orqali ma'lumotlarni yuklash
async function serverdanYukla() {
  const konteyner = document.getElementById("katalog-konteyner");
  if (konteyner) {
    konteyner.replaceChildren();
    const yuklanish = document.createElement("p");
    yuklanish.className = "bosh-natija";
    yuklanish.textContent = "Serverdan ma'lumotlar yuklanmoqda...";
    konteyner.append(yuklanish);
  }

  serverXatosiniKorsat("");

  try {
    const res = await fetch(SERVER_API);
    if (!res.ok) {
      throw new Error("Server xatosi: " + res.status);
    }
    const data = await res.json();
    window.atamalarRoyxati = Array.isArray(data) ? data : [];
    statistikaChiqar(window.atamalarRoyxati);
    kategoriyaFiltriniToldir(window.atamalarRoyxati);
    katalogniYangila();
  } catch (xato) {
    window.atamalarRoyxati = [];
    statistikaChiqar([]);
    if (konteyner) {
      konteyner.replaceChildren();
    }
    serverXatosiniKorsat(
      "Serverga ulanib bo'lmadi (http://localhost:3000). Iltimos, backend papkasida 'node server.js' buyrug'ini ishga tushiring va sahifani yangilang."
    );
  }
}

// C2. Yangi element qo'shish (POST so'rov)
function qoshishFormasiniBoshla() {
  const forma = document.getElementById("yangi-modul-forma");
  const holatEl = document.getElementById("qoshish-holat");
  const tugma = document.getElementById("qoshish-tugma");

  if (!forma || !holatEl) return;

  forma.addEventListener("submit", async (e) => {
    e.preventDefault();
    holatEl.textContent = "";
    holatEl.className = "api-holat";

    const yangi = {
      nomi: document.getElementById("yangi-nomi").value.trim(),
      kategoriya: document.getElementById("yangi-kategoriya").value,
      narx: Number(document.getElementById("yangi-narx").value),
      daraja: document.getElementById("yangi-daraja").value,
      teglar: document.getElementById("yangi-teglar").value,
      izoh: document.getElementById("yangi-izoh").value.trim(),
      mavjud: document.getElementById("yangi-mavjud").checked
    };

    if (tugma) tugma.disabled = true;

    try {
      const res = await fetch(SERVER_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(yangi)
      });

      const javob = await res.json();
      if (!res.ok) {
        // 400 xatoda server xabarini ko'rsatish
        holatEl.textContent = "Xatolik (" + res.status + "): " + (javob.xato || "Ma'lumot noto'g'ri");
        holatEl.classList.add("xato");
        return;
      }

      holatEl.textContent = "«" + javob.nomi + "» muvaffaqiyatli qo'shildi (201 Created)!";
      holatEl.classList.add("muvaffaqiyat");
      forma.reset();
      await serverdanYukla();
    } catch (xato) {
      holatEl.textContent = "Serverga ulanib bo'lmadi. Backend ishlab turganini tekshiring.";
      holatEl.classList.add("xato");
    } finally {
      if (tugma) tugma.disabled = false;
    }
  });
}

// C3. Elementni o'chirish (tasdiqlashdan keyin DELETE so'rov)
async function elementniOchir(id) {
  const modul = window.atamalarRoyxati.find((m) => m.id === id);
  const nom = modul ? modul.nomi : "ushbu element";
  if (!window.confirm("«" + nom + "» modulini o'chirishni tasdiqlaysizmi?")) {
    return;
  }

  try {
    const res = await fetch(SERVER_API + "/" + id, { method: "DELETE" });
    const javob = await res.json();
    if (!res.ok) {
      serverXatosiniKorsat("O'chirishda xatolik: " + (javob.xato || res.status));
      return;
    }
    await serverdanYukla();
  } catch (xato) {
    serverXatosiniKorsat("O'chirib bo'lmadi: serverga ulanish yo'q.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const katalogKonteyner = document.getElementById("katalog-konteyner");
  if (!katalogKonteyner) return;

  serverdanYukla();
  qoshishFormasiniBoshla();

  const qidiruvInput = document.getElementById("qidiruv-input");
  const kategoriyaSelect = document.getElementById("kategoriya-filtr");
  const saralashSelect = document.getElementById("saralash-tanlov");
  const faqatSevimliCheckbox = document.getElementById("faqat-sevimli");
  const tozalashBtn = document.getElementById("filtr-tozalash");

  if (qidiruvInput) qidiruvInput.addEventListener("input", katalogniYangila);
  if (kategoriyaSelect) kategoriyaSelect.addEventListener("change", katalogniYangila);
  if (saralashSelect) saralashSelect.addEventListener("change", katalogniYangila);
  if (faqatSevimliCheckbox) faqatSevimliCheckbox.addEventListener("change", katalogniYangila);
  if (tozalashBtn) {
    tozalashBtn.addEventListener("click", () => {
      if (qidiruvInput) qidiruvInput.value = "";
      if (kategoriyaSelect) kategoriyaSelect.value = "barchasi";
      if (saralashSelect) saralashSelect.value = "standart";
      if (faqatSevimliCheckbox) faqatSevimliCheckbox.checked = false;
      katalogniYangila();
    });
  }
});
