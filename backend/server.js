const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// ===== DATABASE (Memory) =====
let users = [];
let posts = [];
let postIdCounter = 1;

// Sample posts
posts = [
  { id: postIdCounter++, userId: 'alex_dev', userName: 'Alex Dev', avatar: '🧑‍💻', text: 'Just shipped my first full-stack app! Used React + Node.js 🚀 #webdev #coding', time: '2h ago', likes: 42, likedBy: [], comments: [] },
  { id: postIdCounter++, userId: 'priya_design', userName: 'Priya Design', avatar: '👩‍🎨', text: 'The key to great UI is knowing what to REMOVE, not add. Simplicity wins! ✨ #design #ux', time: '3h ago', likes: 89, likedBy: [], comments: [] },
  { id: postIdCounter++, userId: 'rahul_fit', userName: 'Rahul Fitness', avatar: '💪', text: 'Day 100 of fitness journey! Lost 15kg. Consistency beats intensity every time 💪 #fitness', time: '5h ago', likes: 156, likedBy: [], comments: [] },
];

// ===== AUTH ROUTES =====

// Register
app.post('/api/register', (req, res) => {
  const { name, username, password, avatar, bio } = req.body;
  if (!name || !username || !password) {
    return res.status(400).json({ success: false, message: 'Please fill all fields' });
  }
  if (users.find(u => u.username === username)) {
    return res.status(400).json({ success: false, message: 'Username already taken!' });
  }
  const newUser = {
    id: username,
    name,
    username,
    password,
    avatar: avatar || '😊',
    bio: bio || '',
    followers: [],
    following: [],
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  const { password: _, ...safeUser } = newUser;
  res.json({ success: true, message: 'Account created!', user: safeUser });
});

// Login
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid username or password' });
  }
  const { password: _, ...safeUser } = user;
  res.json({ success: true, message: 'Login successful!', user: safeUser });
});

// Get all users
app.get('/api/users', (req, res) => {
  const safeUsers = users.map(({ password, ...u }) => u);
  res.json({ success: true, users: safeUsers });
});

// Get single user
app.get('/api/users/:username', (req, res) => {
  const user = users.find(u => u.username === req.params.username);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  const { password, ...safeUser } = user;
  res.json({ success: true, user: safeUser });
});

// ===== FOLLOW ROUTES =====

// Follow / Unfollow
app.post('/api/follow', (req, res) => {
  const { followerId, followingId } = req.body;
  const follower = users.find(u => u.id === followerId);
  const following = users.find(u => u.id === followingId);
  if (!follower || !following) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  const isFollowing = follower.following.includes(followingId);
  if (isFollowing) {
    follower.following = follower.following.filter(id => id !== followingId);
    following.followers = following.followers.filter(id => id !== followerId);
    res.json({ success: true, action: 'unfollowed', message: `Unfollowed ${following.name}` });
  } else {
    follower.following.push(followingId);
    following.followers.push(followerId);
    res.json({ success: true, action: 'followed', message: `Following ${following.name}!` });
  }
});

// ===== POST ROUTES =====

// Get all posts
app.get('/api/posts', (req, res) => {
  const sorted = [...posts].sort((a, b) => b.id - a.id);
  res.json({ success: true, posts: sorted });
});

// Create post
app.post('/api/posts', (req, res) => {
  const { userId, userName, avatar, text } = req.body;
  if (!text || !userId) {
    return res.status(400).json({ success: false, message: 'Post text required' });
  }
  const post = {
    id: postIdCounter++,
    userId,
    userName,
    avatar,
    text,
    time: 'just now',
    likes: 0,
    likedBy: [],
    comments: [],
    createdAt: new Date().toISOString()
  };
  posts.unshift(post);
  res.json({ success: true, message: 'Post created!', post });
});

// Like / Unlike post
app.post('/api/posts/:id/like', (req, res) => {
  const { userId } = req.body;
  const post = posts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
  const isLiked = post.likedBy.includes(userId);
  if (isLiked) {
    post.likedBy = post.likedBy.filter(id => id !== userId);
    post.likes = Math.max(0, post.likes - 1);
    res.json({ success: true, action: 'unliked', likes: post.likes });
  } else {
    post.likedBy.push(userId);
    post.likes += 1;
    res.json({ success: true, action: 'liked', likes: post.likes });
  }
});

// Add comment
app.post('/api/posts/:id/comment', (req, res) => {
  const { userId, userName, avatar, text } = req.body;
  const post = posts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ success: false, message: 'Post not found' });
  if (!text) return res.status(400).json({ success: false, message: 'Comment text required' });
  const comment = {
    id: Date.now(),
    userId,
    user: userName,
    avatar,
    text,
    time: 'just now'
  };
  post.comments.push(comment);
  res.json({ success: true, message: 'Comment added!', comment });
});

// Delete post
app.delete('/api/posts/:id', (req, res) => {
  const { userId } = req.body;
  const postIndex = posts.findIndex(p => p.id === parseInt(req.params.id));
  if (postIndex === -1) return res.status(404).json({ success: false, message: 'Post not found' });
  if (posts[postIndex].userId !== userId) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  posts.splice(postIndex, 1);
  res.json({ success: true, message: 'Post deleted!' });
});

// Get posts by user
app.get('/api/posts/user/:username', (req, res) => {
  const userPosts = posts.filter(p => p.userId === req.params.username);
  res.json({ success: true, posts: userPosts });
});

// ===== HOME =====
app.get('/', (req, res) => {
  res.json({
    message: '🌐 ConnectSphere API is running!',
    status: 'success',
    routes: {
      register: 'POST /api/register',
      login: 'POST /api/login',
      posts: 'GET /api/posts',
      createPost: 'POST /api/posts',
      likePost: 'POST /api/posts/:id/like',
      comment: 'POST /api/posts/:id/comment',
      follow: 'POST /api/follow'
    }
  });
});

app.listen(PORT, () => {
  console.log(`✅ ConnectSphere API chal raha hai: http://localhost:${PORT}`);
  console.log(`📝 Posts API:    http://localhost:${PORT}/api/posts`);
  console.log(`👤 Users API:    http://localhost:${PORT}/api/users`);
  console.log(`❤️  Like API:     http://localhost:${PORT}/api/posts/:id/like`);
  console.log(`💬 Comment API:  http://localhost:${PORT}/api/posts/:id/comment`);
  console.log(`👥 Follow API:   http://localhost:${PORT}/api/follow`);
});