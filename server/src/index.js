const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv/config");
const authRoutes = require("./routes/auth");
const postRoutes = require("./routes/posts");
const commentRoutes = require("./routes/comments");
const resourceRoutes = require("./routes/resources");
const notificationRoutes = require("./routes/notifications");
const adminRoutes = require("./routes/admin");
const searchRoutes = require("./routes/search");
const likeRoutes = require("./routes/likes");
const userRoutes = require("./routes/users");
const followRoutes = require("./routes/follow");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/likes', likeRoutes);
app.use('/api/users', userRoutes);
app.use('/api/follow', followRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});
