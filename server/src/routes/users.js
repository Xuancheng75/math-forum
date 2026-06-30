const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate } = require("../middleware/auth");
const router = express.Router();

router.get('/:id/profile', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, ageGroup: true, role: true, createdAt: true }
    });
    if (!user) return res.status(404).json({ error: "用户不存在" });

    const [posts, followersCount, followingCount] = await Promise.all([
      prisma.post.findMany({
        where: { authorId: userId },
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { comments: true, likes: true } } }
      }),
      prisma.follow.count({ where: { followingId: userId } }),
      prisma.follow.count({ where: { followerId: userId } })
    ]);

    let isFollowing = false;
    if (req.headers.authorization) {
      try {
        const jwt = require("jsonwebtoken");
        const { JWT_SECRET } = require("../middleware/auth");
        const token = req.headers.authorization.split(" ")[1];
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded.id !== userId) {
          const follow = await prisma.follow.findUnique({
            where: { followerId_followingId: { followerId: decoded.id, followingId: userId } }
          });
          isFollowing = !!follow;
        }
      } catch {}
    }

    const postList = posts.map(p => ({
      id: p.id,
      title: p.title,
      ageGroup: p.ageGroup,
      createdAt: p.createdAt,
      likesCount: p._count.likes,
      commentCount: p._count.comments,
      contentSnippet: p.content.replace(/[#*`\[\]()>|~_\\]/g, '').trim().slice(0, 150)
    }));

    res.json({ user, posts: postList, followersCount, followingCount, isFollowing });
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.get('/:id/followers', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const follows = await prisma.follow.findMany({
      where: { followingId: userId },
      include: { follower: { select: { id: true, username: true, ageGroup: true } } },
      orderBy: { createdAt: "desc" }
    });
    res.json(follows.map(f => f.follower));
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.get('/:id/following', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const follows = await prisma.follow.findMany({
      where: { followerId: userId },
      include: { following: { select: { id: true, username: true, ageGroup: true } } },
      orderBy: { createdAt: "desc" }
    });
    res.json(follows.map(f => f.following));
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

module.exports = router;
