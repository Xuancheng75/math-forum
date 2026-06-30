const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate } = require("../middleware/auth");
const router = express.Router();

router.post('/:userId', authenticate, async (req, res) => {
  try {
    const followingId = parseInt(req.params.userId);
    const followerId = req.user.id;

    if (followerId === followingId) {
      return res.status(400).json({ error: "不能关注自己" });
    }

    const targetUser = await prisma.user.findUnique({ where: { id: followingId } });
    if (!targetUser) return res.status(404).json({ error: "用户不存在" });

    const existing = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId, followingId } }
    });

    if (existing) {
      await prisma.follow.delete({ where: { id: existing.id } });
      const count = await prisma.follow.count({ where: { followingId } });
      return res.json({ isFollowing: false, followersCount: count });
    } else {
      await prisma.follow.create({ data: { followerId, followingId } });
      const count = await prisma.follow.count({ where: { followingId } });
      return res.json({ isFollowing: true, followersCount: count });
    }
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

module.exports = router;
