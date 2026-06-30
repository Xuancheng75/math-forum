const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate } = require("../middleware/auth");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();

const ALLOWED_TYPES = ['.pdf', '.jpg', '.jpeg', '.png', '.gif', '.zip', '.rar', '.7z'];
const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, Date.now() + '-' + Math.random().toString(36).slice(2) + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_TYPES.includes(ext)) {
      return cb(new Error("不支持的文件类型，允许：PDF、图片、压缩包"));
    }
    cb(null, true);
  }
});

router.get('/', async (req, res) => {
  try {
    const { ageGroup, type } = req.query;
    const where = {};
    if (ageGroup) where.ageGroup = ageGroup;
    if (type) where.type = type;
    const resources = await prisma.resource.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { author: { select: { id: true, username: true } } }
    });
    res.json(resources);
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { title, type, content, url, ageGroup } = req.body;
    if (!title || !type || !ageGroup) {
      return res.status(400).json({ error: "缺少必填字段" });
    }
    const resource = await prisma.resource.create({
      data: { title, type, content, url, ageGroup, authorId: req.user.id }
    });
    res.status(201).json(resource);
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.post('/upload', authenticate, (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: "文件大小不能超过 10MB" });
      }
      return res.status(400).json({ error: err.message || "上传失败" });
    }
    try {
      if (!req.file) return res.status(400).json({ error: "请选择文件" });
      const { title, ageGroup } = req.body;
      const resource = await prisma.resource.create({
        data: {
          title: title || req.file.originalname,
          type: "file",
          filePath: req.file.filename,
          ageGroup: ageGroup || "18-22",
          authorId: req.user.id
        }
      });
      res.status(201).json(resource);
    } catch (e) {
      res.status(500).json({ error: "服务器错误" });
    }
  });
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const resource = await prisma.resource.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!resource) return res.status(404).json({ error: "资料不存在" });
    if (resource.authorId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: "无权限删除" });
    }
    if (resource.filePath) {
      const filePath = path.join(__dirname, '../../uploads', resource.filePath);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    await prisma.resource.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

module.exports = router;
