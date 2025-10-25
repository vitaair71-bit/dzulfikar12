import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import bodyParser from "body-parser";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// ====== SETUP DATABASE ======
const db = new sqlite3.Database("./database.db", (err) => {
  if (err) console.error("Gagal konek DB:", err.message);
  else console.log("✅ Database siap digunakan");
});

// Buat tabel user kalau belum ada
db.run(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE,
  password TEXT
)`);

// ====== ROUTE REGISTER ======
app.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.json({ success: false, message: "Isi semua field!" });

  db.run(
    "INSERT INTO users (username, password) VALUES (?, ?)",
    [username, password],
    function (err) {
      if (err) {
        if (err.message.includes("UNIQUE"))
          return res.json({ success: false, message: "Username sudah digunakan!" });
        return res.json({ success: false, message: "Gagal daftar!" });
      }
      res.json({ success: true, message: "Pendaftaran berhasil!" });
    }
  );
});

// ====== ROUTE LOGIN ======
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  db.get(
    "SELECT * FROM users WHERE username = ? AND password = ?",
    [username, password],
    (err, row) => {
      if (err) return res.json({ success: false, message: "Kesalahan server!" });
      if (row) return res.json({ success: true, message: "Login berhasil!" });
      res.json({ success: false, message: "Username atau password salah!" });
    }
  );
});

// ====== START SERVER ======
app.listen(port, () => console.log(`✅ Server berjalan di http://localhost:${port}`));
