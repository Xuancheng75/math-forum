const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate, requireAdmin } = require("../middleware/auth");
const router = express.Router();

router.delete('/posts/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.post.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.put('/users/:id/ban', authenticate, requireAdmin, async (req, res) => {
  try {
    await prisma.user.update({ where: { id: parseInt(req.params.id) }, data: { role: 'banned' } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.get('/users', authenticate, requireAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({ select: { id: true, username: true, email: true, ageGroup: true, role: true, createdAt: true } });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

module.exports = router;
