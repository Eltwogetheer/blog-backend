// Import library
const express = require('express');
const multer = require('multer');
const path = require('path');
const cors = require('cors');

// Buat app express
const app = express();
// Gunakan port dari environment Railway, atau port 3000 untuk local
const PORT = process.env.PORT || 3000;

// Izinkan request dari website mana pun (untuk frontend GitHub Pages)
app.use(cors());
// Terima data JSON
app.use(express.json());
// Serve file static (untuk akses gambar yang diupload)
app.use(express.static('public'));

// Konfigurasi simpan gambar
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    // Beri nama file yang unik
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'image-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Data sementara (simpan di memory)
let blogPosts = [];

// RUTE API

// 1. Ambil semua blog posts
app.get('/api/posts', (req, res) => {
  res.json(blogPosts);
});

// 2. Buat blog post baru (TEXT + GAMBAR)
app.post('/api/posts', upload.single('image'), (req, res) => {
  const { title, content } = req.body;
  const imageFile = req.file;

  if (!imageFile) {
    return res.status(400).json({ error: 'Butuh upload gambar' });
  }

  // Bangun URL untuk gambar
  const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${imageFile.filename}`;

  // Buat post baru
  const newPost = {
    id: Date.now().toString(),
    title: title,
    content: content,
    imageUrl: imageUrl,
    createdAt: new Date().toISOString()
  };

  // Simpan ke memory
  blogPosts.push(newPost);
  console.log('Post baru ditambah! Total:', blogPosts.length);

  // Beri respon ke frontend
  res.json({
    message: 'Upload berhasil!',
    post: newPost
  });
});

// Jalankan server
app.listen(PORT, () => {
  console.log(`Server jalan di port ${PORT}`);
});