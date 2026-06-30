const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate } = require("../middleware/auth");
const router = express.Router();

router.post('/:postId', authenticate, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: "内容不能为空" });
    const post = await prisma.post.findUnique({ where: { id: parseInt(req.params.postId) } });
    if (!post) return res.status(404).json({ error: "帖子不存在" });
    const comment = await prisma.comment.create({
      data: { content, postId: parseInt(req.params.postId), authorId: req.user.id }
    });
    if (post.authorId !== req.user.id) {
      await prisma.notification.create({
        data: {
          userId: post.authorId,
          type: "reply",
          message: req.user.username + ' 回复了你的帖子',
          relatedPostId: post.id
        }
      });
    }
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.delete('/:commentId', authenticate, async (req, res) => {
  try {
    const comment = await prisma.comment.findUnique({ where: { id: parseInt(req.params.commentId) } });
    if (!comment) return res.status(404).json({ error: "评论不存在" });
    if (comment.authorId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: "无权限删除" });
    }
    await prisma.comment.delete({ where: { id: parseInt(req.params.commentId) } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

module.exports = router;
