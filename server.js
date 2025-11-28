const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Agar bisa menerima JSON dari frontend
app.use(express.json());
app.use(cors());

// Penyimpanan sementara di memori (hilang jika server restart)
// Nanti kalau mau bisa diganti database
let results = [];

/*
  Format data yang dikirim frontend (POST /submit):
  {
    nama: "Siswa A",
    kelas: "Suginami",
    bab: "Bab12" / "Fukushu 9-11" / dll,
    skor: 20,
    total: 25,
    nilai: 80,
    penalti: 0,
    keterangan: "Lulus",
    waktu: "2025-11-28 10:30"
  }
*/

// Endpoint menerima nilai dari quiz
app.post("/submit", (req, res) => {
    const data = req.body;

    if (!data || !data.nama || !data.kelas) {
        return res.status(400).json({
            message: "Data tidak lengkap"
        });
    }

    // Tambahkan timestamp server juga
    const record = {
        ...data,
        serverTime: new Date().toISOString()
    };

    results.push(record);
    res.json({
        message: "Data tersimpan",
        count: results.length
    });
});

// Endpoint melihat data mentah (opsional, untuk debug guru)
app.get("/results", (req, res) => {
    res.json(results);
});

// Endpoint download CSV
app.get("/results.csv", (req, res) => {
    if (results.length === 0) {
        return res.status(200).send("nama,kelas,bab,skor,total,nilai,penalti,keterangan,waktu,serverTime\n");
    }

    const header = [
        "nama",
        "kelas",
        "bab",
        "skor",
        "total",
        "nilai",
        "penalti",
        "keterangan",
        "waktu",
        "serverTime"
    ];

    const lines = [header.join(",")];

    results.forEach(r => {
        const row = [
                r.nama,
                r.kelas,
                r.bab || "",
                r.skor,
                r.total,
                r.nilai,
                r.penalti || 0,
                r.keterangan || "",
                r.waktu || "",
                r.serverTime || ""
            ]
            .map(v => (typeof v === "string" ? `"${v.replace(/"/g, '""')}"` : v))
            .join(",");

        lines.push(row);
    });

    const csv = lines.join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=\"hasil-kuis.csv\"");
    res.status(200).send(csv);
});

// Endpoint reset (opsional, untuk guru reset data)
app.delete("/results", (req, res) => {
    results = [];
    res.json({
        message: "Data dihapus",
        count: results.length
    });
});

// Root info
app.get("/", (req, res) => {
    res.send("Jayadi Daichi Backend berjalan.");
});

app.listen(PORT, () => {
    // Di Render tidak perlu console, tapi lokal ini berguna
    // console.log(`Server running on port ${PORT}`);
});