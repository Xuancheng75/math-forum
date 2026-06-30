const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate } = require("../middleware/auth");
const router = express.Router();

router.post('/posts/:id', authenticate, async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) return res.status(404).json({ error: "帖子不存在" });

    const existing = await prisma.postLike.findUnique({
      where: { userId_postId: { userId: req.user.id, postId } }
    });

    if (existing) {
      await prisma.postLike.delete({ where: { id: existing.id } });
      const count = await prisma.postLike.count({ where: { postId } });
      return res.json({ liked: false, likesCount: count });
    } else {
      await prisma.postLike.create({ data: { userId: req.user.id, postId } });
      const count = await prisma.postLike.count({ where: { postId } });
      return res.json({ liked: true, likesCount: count });
    }
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.post('/comments/:id', authenticate, async (req, res) => {
  try {
    const commentId = parseInt(req.params.id);
    const comment = await prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) return res.status(404).json({ error: "评论不存在" });

    const existing = await prisma.commentLike.findUnique({
      where: { userId_commentId: { userId: req.user.id, commentId } }
    });

    if (existing) {
      await prisma.commentLike.delete({ where: { id: existing.id } });
      const count = await prisma.commentLike.count({ where: { commentId } });
      return res.json({ liked: false, likesCount: count });
    } else {
      await prisma.commentLike.create({ data: { userId: req.user.id, commentId } });
      const count = await prisma.commentLike.count({ where: { commentId } });
      return res.json({ liked: true, likesCount: count });
    }
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

module.exports = router;
