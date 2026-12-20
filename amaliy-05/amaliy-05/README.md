# 5-amaliy ish — Tashqi API va o'z REST API'imiz

**Talaba:** Qo'ziboyev Suxrob Alisher o'g'li  
**Guruh:** 941-24  
**Loyiha mavzusi:** «Dasturlash Atamalari Lug'ati» (4-amaliy ish davomi)

## Loyihani ishga tushirish

1. Backend papkasiga o'ting va kerakli paketlarni (`express`, `cors`) o'rnating:
   ```bash
   cd backend
   npm install
   ```
2. Serverni ishga tushiring:
   ```bash
   node server.js
   ```
   Server `http://localhost:3000/api/atamalar` manzilida ishga tushadi.
3. `frontend/index.html`, `frontend/katalog.html` va `frontend/api-sahifa.html` fayllarini brauzerda (yoki VS Code Live Server orqali) oching.

## REST API endpointlar jadvali (`/api/atamalar`)

| Metod | URL | Tavsif | Javob kodlari |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/atamalar` | Barcha dasturlash modullari ro'yxatini qaytaradi | `200 OK` |
| `GET` | `/api/atamalar?q=matn` | Nom, kategoriya, izoh yoki teglar bo'yicha qidiruv | `200 OK` |
| `GET` | `/api/atamalar/:id` | Berilgan `id` bo'yicha bitta modulni qaytaradi | `200 OK`, `404 Not Found` |
| `POST` | `/api/atamalar` | Yangi modul qo'shadi (`nomi`, `kategoriya`, `narx > 0` majburiy) | `201 Created`, `400 Bad Request` |
| `PUT` | `/api/atamalar/:id` | Mavjud modul ma'lumotlarini yangilaydi | `200 OK`, `400 Bad Request`, `404 Not Found` |
| `DELETE` | `/api/atamalar/:id` | Berilgan `id` li modulni `data.json` dan o'chiradi | `200 OK`, `404 Not Found` |

## `curl` orqali tekshirish namunalari

```bash
# 1. Ro'yxatni olish
curl http://localhost:3000/api/atamalar

# 2. Qidiruv (?q=python)
curl "http://localhost:3000/api/atamalar?q=python"

# 3. ID bo'yicha olish
curl http://localhost:3000/api/atamalar/1

# 4. Yangi modul qo'shish (POST)
curl -X POST http://localhost:3000/api/atamalar ^
  -H "Content-Type: application/json" ^
  -d "{\"nomi\":\"TypeScript Asoslari\",\"kategoriya\":\"frontend\",\"narx\":330000}"

# 5. Yangilash (PUT)
curl -X PUT http://localhost:3000/api/atamalar/1 ^
  -H "Content-Type: application/json" ^
  -d "{\"nomi\":\"HTML5 Semantik Tuzilma\",\"kategoriya\":\"frontend\",\"narx\":250000}"

# 6. O'chirish (DELETE)
curl -X DELETE http://localhost:3000/api/atamalar/12
```

## Tashqi ochiq API (A qism)

`frontend/api-sahifa.html` sahifasida kalitsiz **REST Countries API** (`https://restcountries.com/v3.1/name/{nom}`) ishlatilgan:
- `async/await` va `fetch`, `response.ok` tekshiruvi;
- Yuklanish vaqtida spinner va tugmani vaqtincha o'chirish (`disabled`);
- `try/catch` orqali 404 va tarmoq xatolarini ko'rsatish;
- Natijalarni 5+ maydonli kartalar ko'rinishida (`createElement` + `textContent`) chiqarish.
