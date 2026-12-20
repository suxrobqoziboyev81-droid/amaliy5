// frontend/js/tashqi-api.js — Tashqi ochiq API (REST Countries) bilan ishlash
// Kalitsiz ochiq API: https://restcountries.com/v3.1/name/{davlat}

const API_MANZIL = "https://restcountries.com/v3.1/name/";

document.addEventListener("DOMContentLoaded", () => {
  const forma = document.getElementById("davlat-qidiruv-forma");
  const kiritish = document.getElementById("davlat-input");
  const tugma = document.getElementById("davlat-qidir-tugma");
  const holatQuti = document.getElementById("api-holat");
  const natijaKonteyner = document.getElementById("api-natija");
  const tezkorTugmalar = document.getElementById("tezkor-davlatlar");

  if (!forma || !kiritish || !tugma || !holatQuti || !natijaKonteyner) {
    return;
  }

  function holatKorsat(matn, turi = "oddiy") {
    holatQuti.replaceChildren();
    holatQuti.className = "api-holat " + turi;

    if (turi === "yuklanmoqda") {
      const spinner = document.createElement("span");
      spinner.className = "spinner";
      spinner.setAttribute("aria-hidden", "true");
      const span = document.createElement("span");
      span.textContent = matn;
      holatQuti.append(spinner, span);
    } else {
      holatQuti.textContent = matn;
    }
  }

  function davlatlarniChiqar(davlatlar) {
    natijaKonteyner.replaceChildren();

    davlatlar.forEach((davlat) => {
      const karta = document.createElement("article");
      karta.className = "karta";

      // 1-maydon: Bayroq rasmi
      if (davlat.flags && davlat.flags.png) {
        const bayroq = document.createElement("img");
        bayroq.className = "karta-rasm";
        bayroq.src = davlat.flags.png;
        bayroq.alt = (davlat.name && davlat.name.common ? davlat.name.common : "Davlat") + " bayrog'i";
        karta.append(bayroq);
      }

      // 2-maydon: Davlat nomi
      const sarlavha = document.createElement("h3");
      sarlavha.textContent = davlat.name && davlat.name.common ? davlat.name.common : "Noma'lum";

      // 3-maydon: Poytaxti
      const poytaxt = document.createElement("p");
      const poytaxtNomi = Array.isArray(davlat.capital) && davlat.capital.length > 0
        ? davlat.capital.join(", ")
        : "Ko'rsatilmagan";
      poytaxt.textContent = "Poytaxt: " + poytaxtNomi;

      // 4-maydon: Mintaqa
      const mintaqa = document.createElement("p");
      mintaqa.textContent = "Mintaqa: " + (davlat.region || "—") + (davlat.subregion ? " (" + davlat.subregion + ")" : "");

      // 5-maydon: Aholi soni
      const aholi = document.createElement("p");
      const aholiSoni = typeof davlat.population === "number"
        ? davlat.population.toLocaleString("uz-UZ").replace(/,/g, " ") + " kishi"
        : "—";
      aholi.textContent = "Aholi soni: " + aholiSoni;

      // 6-maydon: Maydoni va tillari
      const tillar = document.createElement("p");
      const tillarRoyxati = davlat.languages ? Object.values(davlat.languages).join(", ") : "—";
      tillar.textContent = "Rasmiy tillar: " + tillarRoyxati;

      karta.append(sarlavha, poytaxt, mintaqa, aholi, tillar);
      natijaKonteyner.append(karta);
    });
  }

  async function davlatQidir(nom) {
    const tozaNom = nom.trim();
    if (!tozaNom) {
      holatKorsat("Iltimos, davlat nomini ingliz tilida kiriting (masalan: Uzbekistan).", "xato");
      return;
    }

    // A3. Yuklanish holati va tugmani vaqtincha o'chirish
    tugma.disabled = true;
    holatKorsat("Yuklanmoqda...", "yuklanmoqda");
    natijaKonteyner.replaceChildren();

    try {
      const res = await fetch(API_MANZIL + encodeURIComponent(tozaNom));
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error("«" + tozaNom + "» nomli davlat topilmadi (404).");
        }
        throw new Error("Server xatosi: " + res.status);
      }

      const malumot = await res.json();
      davlatlarniChiqar(malumot);
      holatKorsat("Topilgan natijalar soni: " + malumot.length + " ta.", "muvaffaqiyat");
    } catch (xato) {
      if (xato.name === "TypeError") {
        holatKorsat("Tarmoq xatosi: internet aloqasini tekshiring.", "xato");
      } else {
        holatKorsat("Xatolik: " + xato.message, "xato");
      }
    } finally {
      tugma.disabled = false;
    }
  }

  forma.addEventListener("submit", (e) => {
    e.preventDefault();
    davlatQidir(kiritish.value);
  });

  if (tezkorTugmalar) {
    tezkorTugmalar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-davlat]");
      if (!btn) return;
      kiritish.value = btn.dataset.davlat;
      davlatQidir(btn.dataset.davlat);
    });
  }

  // Sahifa ochilganda Uzbekistan bo'yicha boshlang'ich misolni yuklash
  kiritish.value = "Uzbekistan";
  davlatQidir("Uzbekistan");
});
