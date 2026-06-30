const express = require("express");
const prisma = require("../lib/prisma");
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    if (!q || !q.trim()) {
      return res.status(400).json({ error: "请输入搜索关键词" });
    }
    const keyword = q.trim();
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [posts, resources, postTotal, resourceTotal] = await Promise.all([
      prisma.post.findMany({
        where: {
          OR: [
            { title: { contains: keyword } },
            { content: { contains: keyword } }
          ]
        },
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: "desc" },
        include: {
          author: { select: { id: true, username: true } },
          _count: { select: { comments: true } }
        }
      }),
      prisma.resource.findMany({
        where: {
          OR: [
            { title: { contains: keyword } },
            { content: { contains: keyword } }
          ]
        },
        orderBy: { createdAt: "desc" },
        include: { author: { select: { id: true, username: true } } }
      }),
      prisma.post.count({
        where: {
          OR: [
            { title: { contains: keyword } },
            { content: { contains: keyword } }
          ]
        }
      }),
      prisma.resource.count({
        where: {
          OR: [
            { title: { contains: keyword } },
            { content: { contains: keyword } }
          ]
        }
      })
    ]);

    res.json({ posts, resources, postTotal, resourceTotal, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

module.exports = router;
