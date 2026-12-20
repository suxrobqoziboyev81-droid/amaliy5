// frontend/js/ui.js — Modal oyna, Event delegation, Forma tekshiruvi, Tungi rejim, Sevimlilar va Mobil menyu

const SEVIMLILAR_KALITI = "sevimli_atamalar";
const MAVZU_KALITI = "loyiha_mavzu";

function sevimlilarniOl() {
  try {
    const saqlangan = localStorage.getItem(SEVIMLILAR_KALITI);
    return saqlangan ? JSON.parse(saqlangan) : [];
  } catch (xato) {
    return [];
  }
}

function sevimlilarniSaqla(royxat) {
  try {
    localStorage.setItem(SEVIMLILAR_KALITI, JSON.stringify(royxat));
  } catch (xato) {
    // localStorage bloklangan holat
  }
}

function sevimliHisoblagichniYangila() {
  const hisoblagich = document.getElementById("sevimli-soni");
  if (hisoblagich) {
    hisoblagich.textContent = sevimlilarniOl().length;
  }
}

function sevimliniAlmashtir(id) {
  let sevimlilar = sevimlilarniOl();
  if (sevimlilar.includes(id)) {
    sevimlilar = sevimlilar.filter((itemId) => itemId !== id);
  } else {
    sevimlilar.push(id);
  }
  sevimlilarniSaqla(sevimlilar);
  sevimliHisoblagichniYangila();
  if (typeof katalogniYangila === "function") {
    katalogniYangila();
  }
}

function tungiRejimniBoshla() {
  const tugma = document.getElementById("mavzu-tugma");
  let saqlanganMavzu = "yorug";
  try {
    saqlanganMavzu = localStorage.getItem(MAVZU_KALITI) || "yorug";
  } catch (xato) {
    saqlanganMavzu = "yorug";
  }

  if (saqlanganMavzu === "tungi") {
    document.body.classList.add("tungi-rejim");
    if (tugma) tugma.textContent = "☀ Yorug' rejim";
  }

  if (tugma) {
    tugma.addEventListener("click", () => {
      const tungiYoqildi = document.body.classList.toggle("tungi-rejim");
      tugma.textContent = tungiYoqildi ? "☀ Yorug' rejim" : "☾ Tungi rejim";
      try {
        localStorage.setItem(MAVZU_KALITI, tungiYoqildi ? "tungi" : "yorug");
      } catch (xato) {
        // Xatoni e'tiborsiz qoldirish
      }
    });
  }
}

function mobilMenyuniBoshla() {
  const hamburger = document.getElementById("mobil-menyu-tugma");
  const menyuRoyxati = document.getElementById("nav-royxat");
  if (!hamburger || !menyuRoyxati) return;

  hamburger.addEventListener("click", () => {
    const ochildi = menyuRoyxati.classList.toggle("ochiq");
    hamburger.setAttribute("aria-expanded", String(ochildi));
    hamburger.textContent = ochildi ? "✕" : "☰";
  });
}

function modalniBoshla() {
  const konteyner = document.getElementById("katalog-konteyner");
  const modal = document.getElementById("batafsil-modal");
  const yopishTugma = document.getElementById("modal-yopish");

  if (!konteyner || !modal) return;

  const modalRasm = document.getElementById("modal-rasm");
  const modalSarlavha = document.getElementById("modal-sarlavha");
  const modalKategoriya = document.getElementById("modal-kategoriya");
  const modalNarx = document.getElementById("modal-narx");
  const modalHolat = document.getElementById("modal-holat");
  const modalIzoh = document.getElementById("modal-izoh");
  const modalTeglar = document.getElementById("modal-teglar");

  function modalOch(modulId) {
    const royxat = window.atamalarRoyxati || [];
    const modul = royxat.find((el) => el.id === modulId);
    if (!modul) return;

    modalRasm.src = modul.rasm || "rasmlar/js-dom.png";
    modalRasm.alt = modul.nomi + " rasmi";
    modalSarlavha.textContent = modul.nomi;
    modalKategoriya.textContent =
      ((typeof kategoriyaNomlari !== "undefined" && kategoriyaNomlari[modul.kategoriya]) || modul.kategoriya) +
      " · " + (modul.daraja || "O'rta");
    modalNarx.textContent = typeof narxFormatla === "function" ? narxFormatla(modul.narx) : modul.narx;
    modalHolat.textContent = modul.mavjud ? "Holati: Hozir mavjud" : "Holati: Tez kunda ochiladi";
    modalIzoh.textContent = modul.izoh || "";

    modalTeglar.replaceChildren();
    if (Array.isArray(modul.teglar)) {
      modul.teglar.forEach((teg) => {
        const span = document.createElement("span");
        span.className = "teg-badge";
        span.textContent = "#" + teg;
        modalTeglar.append(span);
      });
    }

    modal.classList.add("ochiq");
    modal.setAttribute("aria-hidden", "false");
  }

  function modalYop() {
    modal.classList.remove("ochiq");
    modal.setAttribute("aria-hidden", "true");
  }

  // Event delegation: barcha karta tugmalari (Batafsil, Sevimli, O'chirish) uchun bitta tinglovchi
  konteyner.addEventListener("click", (e) => {
    const batafsilBtn = e.target.closest(".batafsil-tugma");
    if (batafsilBtn) {
      modalOch(Number(batafsilBtn.dataset.id));
      return;
    }

    const sevimliBtn = e.target.closest(".sevimli-tugma");
    if (sevimliBtn) {
      sevimliniAlmashtir(Number(sevimliBtn.dataset.id));
      return;
    }

    const ochirishBtn = e.target.closest(".ochirish-tugma");
    if (ochirishBtn && typeof elementniOchir === "function") {
      elementniOchir(Number(ochirishBtn.dataset.id));
    }
  });

  if (yopishTugma) yopishTugma.addEventListener("click", modalYop);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modalYop();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("ochiq")) modalYop();
  });
}

function formaTekshiruviniBoshla() {
  const forma = document.getElementById("ariza-forma");
  if (!forma) return;

  const ismInput = document.getElementById("ism");
  const pochtaInput = document.getElementById("pochta");
  const telefonInput = document.getElementById("telefon");
  const bosqichInput = document.getElementById("bosqich");
  const sanaInput = document.getElementById("sana");
  const xabarInput = document.getElementById("xabar");
  const rozilikInput = document.getElementById("rozilik");
  const muvaffaqiyatQuti = document.getElementById("forma-muvaffaqiyat");

  function xatoKorsat(maydonId, matn) {
    const xatoEl = document.getElementById("xato-" + maydonId);
    const inputEl = document.getElementById(maydonId);
    if (xatoEl) xatoEl.textContent = matn;
    if (inputEl) {
      if (matn) inputEl.classList.add("xato-maydon");
      else inputEl.classList.remove("xato-maydon");
    }
  }

  forma.addEventListener("input", (e) => {
    if (e.target && e.target.id) xatoKorsat(e.target.id, "");
    if (muvaffaqiyatQuti) {
      muvaffaqiyatQuti.textContent = "";
      muvaffaqiyatQuti.classList.remove("korinadi");
    }
  });

  forma.addEventListener("submit", (e) => {
    e.preventDefault();
    ["ism", "pochta", "telefon", "bosqich", "sana", "xabar", "rozilik"].forEach((id) => xatoKorsat(id, ""));

    let hammasiTogri = true;
    const emailAndoza = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const telefonAndoza = /^\+998[0-9]{9}$/;

    const ism = ismInput.value.trim();
    if (ism.length < 3) {
      xatoKorsat("ism", "Ism-sharif kamida 3 ta belgidan iborat bo'lsin.");
      hammasiTogri = false;
    }

    const pochta = pochtaInput.value.trim();
    if (!emailAndoza.test(pochta)) {
      xatoKorsat("pochta", "Email formati noto'g'ri (masalan: talaba@urdu.uz).");
      hammasiTogri = false;
    }

    const telefon = telefonInput.value.trim();
    if (!telefonAndoza.test(telefon)) {
      xatoKorsat("telefon", "Telefon formati +998XXXXXXXXX ko'rinishida bo'lishi shart.");
      hammasiTogri = false;
    }

    const bosqich = Number(bosqichInput.value);
    if (!bosqichInput.value || bosqich < 1 || bosqich > 4) {
      xatoKorsat("bosqich", "Bosqich 1 dan 4 gacha bo'lishi kerak.");
      hammasiTogri = false;
    }

    if (!sanaInput.value) {
      xatoKorsat("sana", "Sanani tanlang.");
      hammasiTogri = false;
    }

    const xabar = xabarInput.value.trim();
    if (xabar.length < 10) {
      xatoKorsat("xabar", "Matn kamida 10 ta belgidan iborat bo'lsin.");
      hammasiTogri = false;
    }

    if (!rozilikInput.checked) {
      xatoKorsat("rozilik", "Qoidalarga rozilik belgisini qo'ying.");
      hammasiTogri = false;
    }

    if (hammasiTogri) {
      if (muvaffaqiyatQuti) {
        muvaffaqiyatQuti.textContent = "Rahmat, " + ism + "! Arizangiz qabul qilindi.";
        muvaffaqiyatQuti.classList.add("korinadi");
      }
      forma.reset();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  tungiRejimniBoshla();
  mobilMenyuniBoshla();
  sevimliHisoblagichniYangila();
  modalniBoshla();
  formaTekshiruviniBoshla();
});
