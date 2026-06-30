const express = require("express");
const prisma = require("../lib/prisma");
const { authenticate } = require("../middleware/auth");
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { ageGroup, page = 1, limit = 20 } = req.query;
    const where = ageGroup ? { ageGroup } : {};
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          author: { select: { id: true, username: true, ageGroup: true } },
          _count: { select: { comments: true, likes: true } }
        }
      }),
      prisma.post.count({ where })
    ]);

    const postIds = posts.map(p => p.id);

    const topComments = await prisma.comment.findMany({
      where: { postId: { in: postIds } },
      include: {
        author: { select: { id: true, username: true, ageGroup: true } },
        _count: { select: { likes: true } }
      }
    });

    const topCommentMap = {};
    for (const c of topComments) {
      const key = c.postId;
      const likes = c._count.likes;
      if (!topCommentMap[key] || likes > topCommentMap[key]._count.likes) {
        topCommentMap[key] = c;
      }
    }

    let currentUserId = null;
    if (req.headers.authorization) {
      try {
        const jwt = require("jsonwebtoken");
        const { JWT_SECRET } = require("../middleware/auth");
        const token = req.headers.authorization.split(" ")[1];
        currentUserId = jwt.verify(token, JWT_SECRET).id;
      } catch {}
    }

    let followMap = {};
    if (currentUserId) {
      const authorIds = [...new Set(posts.map(p => p.authorId))];
      const follows = await prisma.follow.findMany({
        where: { followerId: currentUserId, followingId: { in: authorIds } }
      });
      for (const f of follows) followMap[f.followingId] = true;
    }

    const result = posts.map(post => ({
      ...post,
      contentSnippet: post.content.replace(/[#*`\[\]()>|~_\\]/g, '').trim().slice(0, 200),
      likesCount: post._count.likes,
      commentCount: post._count.comments,
      isFollowing: currentUserId ? followMap[post.authorId] || false : false,
      topComment: topCommentMap[post.id] ? {
        contentSnippet: topCommentMap[post.id].content.replace(/[#*`\[\]()>|~_\\]/g, '').trim().slice(0, 100),
        likesCount: topCommentMap[post.id]._count.likes,
        author: topCommentMap[post.id].author
      } : null
    }));

    res.json({ posts: result, total, page: parseInt(page), limit: take });
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        author: { select: { id: true, username: true, ageGroup: true } },
        _count: { select: { likes: true, comments: true } },
        comments: {
          orderBy: { createdAt: "asc" },
          include: {
            author: { select: { id: true, username: true, ageGroup: true } },
            _count: { select: { likes: true } }
          }
        }
      }
    });
    if (!post) return res.status(404).json({ error: "帖子不存在" });

    let currentUserId = null;
    if (req.headers.authorization) {
      try {
        const jwt = require("jsonwebtoken");
        const { JWT_SECRET } = require("../middleware/auth");
        const token = req.headers.authorization.split(" ")[1];
        currentUserId = jwt.verify(token, JWT_SECRET).id;
      } catch {}
    }

    let likedByMe = false;
    if (currentUserId) {
      const existing = await prisma.postLike.findUnique({
        where: { userId_postId: { userId: currentUserId, postId } }
      });
      likedByMe = !!existing;
    }

    let isFollowing = false;
    if (currentUserId && currentUserId !== post.authorId) {
      const follow = await prisma.follow.findUnique({
        where: { followerId_followingId: { followerId: currentUserId, followingId: post.authorId } }
      });
      isFollowing = !!follow;
    }

    const commentsWithLikes = await Promise.all(post.comments.map(async (c) => {
      let commentLikedByMe = false;
      if (currentUserId) {
        const existing = await prisma.commentLike.findUnique({
          where: { userId_commentId: { userId: currentUserId, commentId: c.id } }
        });
        commentLikedByMe = !!existing;
      }
      return { ...c, likesCount: c._count.likes, likedByMe: commentLikedByMe };
    }));

    res.json({
      ...post,
      likesCount: post._count.likes,
      likedByMe,
      isFollowing,
      comments: commentsWithLikes
    });
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { title, content, ageGroup } = req.body;
    if (!title || !content || !ageGroup) {
      return res.status(400).json({ error: "缺少必填字段" });
    }
    const post = await prisma.post.create({
      data: { title, content, ageGroup, authorId: req.user.id }
    });
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const post = await prisma.post.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!post) return res.status(404).json({ error: "帖子不存在" });
    if (post.authorId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: "无权限删除" });
    }
    await prisma.post.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "服务器错误" });
  }
});

module.exports = router;
