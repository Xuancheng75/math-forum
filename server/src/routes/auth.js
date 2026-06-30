const express = require("express");
const bcrypt = require("bcryptjs");
const prisma = require("../lib/prisma");
const { generateToken } = require("../middleware/auth");
const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { username, password, email, ageGroup } = req.body;
    if (!username || !password || !email || !ageGroup) {
      return res.status(400).json({ error: "缺少必填字段" });
    }
    if (!['6-12', '13-18', '18-22', '22+'].includes(ageGroup)) {
      return res.status(400).json({ error: "无效的年龄段" });
    }
    const existing = await prisma.user.findFirst({
      where: { OR: [{ username }, { email }] }
    });
    if (existing) return res.status(400).json({ error: "用户名或邮箱已存在" });
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { username, password: hashed, email, ageGroup }
    });
    const token = generateToken(user);
    res.status(201).json({ token, user: { id: user.id, username: user.username, role: user.role, ageGroup: user.ageGroup } });
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) return res.status(400).json({ error: "用户名或密码错误" });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: "用户名或密码错误" });
    const token = generateToken(user);
    res.json({ token, user: { id: user.id, username: user.username, role: user.role, ageGroup: user.ageGroup } });
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.get('/me', require('../middleware/auth').authenticate, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true, username: true, email: true, ageGroup: true, role: true, createdAt: true } });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

module.exports = router;
