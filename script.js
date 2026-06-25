let currentUser = null;
let selectedAvatar = '😊';

const samplePosts = [
  { id: 100, userId: 'alex_dev', userName: 'Alex Dev', avatar: '🧑‍💻', text: 'Just shipped my first full-stack app! Used React + Node.js and deployed on Vercel. Feels amazing 🚀 #webdev #coding', time: '2h ago', likes: 42, comments: [], liked: false, image: '💻' },
  { id: 101, userId: 'priya_design', userName: 'Priya Design', avatar: '👩‍🎨', text: 'The key to great UI design is knowing what to remove, not what to add. Simplicity is the ultimate sophistication. ✨ #design #ux', time: '3h ago', likes: 89, comments: [{avatar:'🤓', user:'techy_rajan', text:'So true! Less is more.'}], liked: false, image: null },
  { id: 102, userId: 'rahul_fitness', userName: 'Rahul Fitness', avatar: '💪', text: 'Day 100 of my fitness journey! Lost 15kg and gained so much energy. Remember: consistency beats intensity every time 💪 #fitness #motivation', time: '5h ago', likes: 156, comments: [], liked: false, image: '🏋️' },
  { id: 103, userId: 'neha_travels', userName: 'Neha Travels', avatar: '✈️', text: 'Monsoon season in Coorg is absolutely magical 🌧️ The waterfalls, the mist, the coffee estates... nothing beats this! #travel #coorg #india', time: '6h ago', likes: 203, comments: [{avatar:'😎', user:'wanderlust_vik', text:'Adding this to my bucket list!'}], liked: false, image: '🌿' },
  { id: 104, userId: 'startupguy', userName: 'StartupGuy', avatar: '🚀', text: 'Hot take: The best product idea is the one that solves YOUR own problem. Stop looking for ideas — look for pain points. #startup #entrepreneurship', time: '8h ago', likes: 78, comments: [], liked: false, image: null },
];

const sampleUsers = [
  { id: 'alex_dev', name: 'Alex Dev', avatar: '🧑‍💻', mutual: '12 mutual friends', bio: 'Full-stack developer' },
  { id: 'priya_design', name: 'Priya Design', avatar: '👩‍🎨', mutual: '8 mutual friends', bio: 'UI/UX Designer' },
  { id: 'neha_travels', name: 'Neha Travels', avatar: '✈️', mutual: '5 mutual friends', bio: 'Travel blogger' },
  { id: 'startupguy', name: 'StartupGuy', avatar: '🚀', mutual: '3 mutual friends', bio: 'Startup founder' },
];

const trending = [
  { tag: '#WebDev', count: '24.5k posts' },
  { tag: '#StartupIndia', count: '18.2k posts' },
  { tag: '#AI2025', count: '42.1k posts' },
  { tag: '#FitnessGoals', count: '11.3k posts' },
  { tag: '#TechTalk', count: '9.8k posts' },
];

function getStorage() { try { return JSON.parse(localStorage.getItem('cs_data') || '{"users":[],"posts":[]}'); } catch(e) { return {users:[], posts:[]}; } }
function setStorage(d) { localStorage.setItem('cs_data', JSON.stringify(d)); }

function pickAvatar(el) {
  document.querySelectorAll('.avatar-opt').forEach(e => e.classList.remove('selected'));
  el.classList.add('selected');
  selectedAvatar = el.textContent;
}

function toggleView() {
  const lv = document.getElementById('login-view'), rv = document.getElementById('register-view');
  lv.style.display = lv.style.display === 'none' ? 'block' : 'none';
  rv.style.display = rv.style.display === 'none' ? 'block' : 'none';
}

function demoLogin() {
  let d = getStorage();
  if (!d.users.find(u => u.id === 'demo_user')) {
    d.users.push({ id: 'demo_user', name: 'Demo User', avatar: '😎', bio: 'Just exploring!', pass: 'demo', following: [], followers: [] });
    setStorage(d);
  }
  currentUser = d.users.find(u => u.id === 'demo_user');
  launchApp();
}

function doLogin() {
  const id = document.getElementById('login-id').value.trim();
  const pass = document.getElementById('login-pass').value;
  const d = getStorage();
  const user = d.users.find(u => (u.id === id || u.email === id) && u.pass === pass);
  if (!user) { showToast('Invalid credentials!'); return; }
  currentUser = user;
  launchApp();
}

function doRegister() {
  const name = document.getElementById('reg-name').value.trim();
  const username = document.getElementById('reg-user').value.trim().replace('@','');
  const pass = document.getElementById('reg-pass').value;
  const bio = document.getElementById('reg-bio').value.trim();
  if (!name || !username || !pass) { showToast('Please fill all required fields'); return; }
  let d = getStorage();
  if (d.users.find(u => u.id === username)) { showToast('Username already taken!'); return; }
  const newUser = { id: username, name, avatar: selectedAvatar, bio, pass, following: [], followers: [] };
  d.users.push(newUser);
  setStorage(d);
  currentUser = newUser;
  launchApp();
}

function launchApp() {
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('main-app').classList.add('show');
  updateSidebar();
  renderFeed();
  renderSuggestions();
  renderTrending();
}

function doLogout() {
  currentUser = null;
  document.getElementById('auth-screen').style.display = 'flex';
  document.getElementById('main-app').classList.remove('show');
  document.getElementById('login-id').value = '';
  document.getElementById('login-pass').value = '';
}

function updateSidebar() {
  const d = getStorage();
  const myPosts = d.posts.filter(p => p.userId === currentUser.id);
  document.getElementById('sb-avatar').textContent = currentUser.avatar;
  document.getElementById('sb-name').textContent = currentUser.name;
  document.getElementById('sb-handle').textContent = '@' + currentUser.id;
  document.getElementById('sb-posts').textContent = myPosts.length;
  document.getElementById('sb-followers').textContent = (currentUser.followers || []).length;
  document.getElementById('sb-following').textContent = (currentUser.following || []).length;
  document.getElementById('create-avatar').textContent = currentUser.avatar;

  document.getElementById('profile-big-avatar').textContent = currentUser.avatar;
  document.getElementById('profile-fullname').textContent = currentUser.name;
  document.getElementById('profile-username').textContent = '@' + currentUser.id;
  document.getElementById('profile-bio-text').textContent = currentUser.bio || '';
  document.getElementById('profile-stat-posts').textContent = myPosts.length;
  document.getElementById('profile-stat-followers').textContent = (currentUser.followers || []).length;
  document.getElementById('profile-stat-following').textContent = (currentUser.following || []).length;
}

function getAllPosts() {
  const d = getStorage();
  const allPosts = [...samplePosts, ...d.posts];
  return allPosts.sort((a, b) => (b.id || 0) - (a.id || 0));
}

function renderFeed(filter = '') {
  const posts = getAllPosts().filter(p => !filter || p.text.toLowerCase().includes(filter.toLowerCase()) || p.userName.toLowerCase().includes(filter.toLowerCase()));
  document.getElementById('posts-feed').innerHTML = posts.map(p => postHTML(p)).join('') || '<p style="text-align:center;color:#aaa;padding:2rem;">No posts found</p>';
}

function renderExplore() {
  const popular = getAllPosts().sort((a,b) => (b.likes||0) - (a.likes||0)).slice(0,5);
  document.getElementById('explore-posts').innerHTML = popular.map(p => postHTML(p)).join('');
}

function renderMyPosts() {
  const d = getStorage();
  const mine = d.posts.filter(p => p.userId === currentUser.id);
  document.getElementById('my-posts-feed').innerHTML = mine.length
    ? mine.map(p => postHTML(p)).join('')
    : '<div style="text-align:center;padding:2rem;color:#aaa;">No posts yet. Share something!</div>';
}

function postHTML(p) {
  const isLiked = (p.likedBy || []).includes(currentUser ? currentUser.id : '');
  const isFollowing = currentUser && (currentUser.following || []).includes(p.userId);
  const isOwn = currentUser && p.userId === currentUser.id;
  return `
    <div class="post-card" id="post-${p.id}">
      <div class="post-header">
        <div class="post-user-avatar" onclick="showToast('Profile: ${p.userName}')">${p.avatar}</div>
        <div class="post-user-info">
          <div class="post-user-name">${p.userName}</div>
          <div class="post-meta">@${p.userId} · ${p.time || 'just now'}</div>
        </div>
        ${!isOwn ? `<span class="follow-tag" onclick="toggleFollow('${p.userId}')" id="ftag-${p.id}">${isFollowing ? '✓ Following' : '+ Follow'}</span>` : ''}
      </div>
      <div class="post-text">${p.text}</div>
      ${p.image ? `<div class="post-image">${p.image}</div>` : ''}
      <div class="post-stats">
        <span class="post-stat">❤️ ${p.likes || 0} likes</span>
        <span class="post-stat">💬 ${(p.comments||[]).length} comments</span>
        <span class="post-stat">🔁 ${Math.floor((p.likes||0)/3)} shares</span>
      </div>
      <div class="post-btns">
        <button class="action-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike(${p.id})">
          ${isLiked ? '❤️' : '🤍'} Like
        </button>
        <button class="action-btn" onclick="toggleComments(${p.id})">💬 Comment</button>
        <button class="action-btn" onclick="sharePost(${p.id})">🔁 Share</button>
      </div>
      <div class="comments-section" id="cs-${p.id}">
        <div id="comments-${p.id}">
          ${(p.comments||[]).map(c => `
            <div class="comment">
              <div class="comment-avatar">${c.avatar}</div>
              <div class="comment-bubble"><div class="comment-user">${c.user}</div><div class="comment-text">${c.text}</div></div>
            </div>
          `).join('')}
        </div>
        <div class="comment-input-row">
          <div style="font-size:1.2rem;">${currentUser ? currentUser.avatar : '😊'}</div>
          <input class="comment-input" id="ci-${p.id}" placeholder="Write a comment..." onkeydown="if(event.key==='Enter') addComment(${p.id})" />
          <button class="comment-send" onclick="addComment(${p.id})">Post</button>
        </div>
      </div>
    </div>
  `;
}

function createPost() {
  const text = document.getElementById('post-input').value.trim();
  if (!text) { showToast('Write something first!'); return; }
  let d = getStorage();
  const post = {
    id: Date.now(),
    userId: currentUser.id,
    userName: currentUser.name,
    avatar: currentUser.avatar,
    text,
    time: 'just now',
    likes: 0,
    comments: [],
    likedBy: [],
    image: null
  };
  d.posts.unshift(post);
  setStorage(d);
  document.getElementById('post-input').value = '';
  updateSidebar();
  renderFeed();
  showToast('Post shared! 🎉');
}

function toggleLike(postId) {
  let d = getStorage();
  let post = d.posts.find(p => p.id === postId);
  let sPost = samplePosts.find(p => p.id === postId);
  if (post) {
    if (!post.likedBy) post.likedBy = [];
    if (post.likedBy.includes(currentUser.id)) { post.likedBy = post.likedBy.filter(x => x !== currentUser.id); post.likes = Math.max(0, (post.likes||0)-1); }
    else { post.likedBy.push(currentUser.id); post.likes = (post.likes||0)+1; }
    setStorage(d);
  } else if (sPost) {
    if (!sPost.likedBy) sPost.likedBy = [];
    if (sPost.likedBy.includes(currentUser.id)) { sPost.likedBy = sPost.likedBy.filter(x => x !== currentUser.id); sPost.likes = Math.max(0, (sPost.likes||0)-1); }
    else { sPost.likedBy.push(currentUser.id); sPost.likes = (sPost.likes||0)+1; }
  }
  renderFeed();
}

function toggleComments(id) {
  const el = document.getElementById('cs-' + id);
  el.classList.toggle('open');
}

function addComment(postId) {
  const input = document.getElementById('ci-' + postId);
  const text = input.value.trim();
  if (!text) return;
  const comment = { avatar: currentUser.avatar, user: currentUser.name, text };
  let d = getStorage();
  let post = d.posts.find(p => p.id === postId);
  let sPost = samplePosts.find(p => p.id === postId);
  if (post) { post.comments.push(comment); setStorage(d); }
  else if (sPost) { sPost.comments.push(comment); }
  const commentsEl = document.getElementById('comments-' + postId);
  commentsEl.innerHTML += `
    <div class="comment">
      <div class="comment-avatar">${comment.avatar}</div>
      <div class="comment-bubble"><div class="comment-user">${comment.user}</div><div class="comment-text">${comment.text}</div></div>
    </div>`;
  input.value = '';
}

function toggleFollow(userId) {
  let d = getStorage();
  const myIdx = d.users.findIndex(u => u.id === currentUser.id);
  if (!currentUser.following) currentUser.following = [];
  const isFollowing = currentUser.following.includes(userId);
  if (isFollowing) { currentUser.following = currentUser.following.filter(x => x !== userId); }
  else { currentUser.following.push(userId); }
  if (myIdx !== -1) { d.users[myIdx] = currentUser; setStorage(d); }
  updateSidebar();
  renderFeed();
  renderSuggestions();
  showToast(isFollowing ? 'Unfollowed' : 'Following! 👍');
}

function sharePost(id) { navigator.clipboard && navigator.clipboard.writeText(window.location.href + '#post-' + id); showToast('Link copied! 📋'); }

function searchPosts(query) { renderFeed(query); }

function addEmoji(e) {
  const ta = document.getElementById('post-input');
  ta.value += ' ' + e;
  ta.focus();
}

function renderSuggestions() {
  const not_following = sampleUsers.filter(u => u.id !== currentUser.id && !(currentUser.following||[]).includes(u.id)).slice(0,3);
  document.getElementById('suggestions-list').innerHTML = not_following.map(u => `
    <div class="suggest-user">
      <div class="suggest-avatar">${u.avatar}</div>
      <div class="suggest-info">
        <div class="suggest-name">${u.name}</div>
        <div class="suggest-mutual">${u.mutual}</div>
      </div>
      <button class="follow-btn" onclick="toggleFollow('${u.id}'); this.textContent='✓'; this.classList.add('following');">Follow</button>
    </div>
  `).join('') || '<p style="color:#aaa;font-size:0.85rem;">No suggestions</p>';
}

function renderTrending() {
  document.getElementById('trending-list').innerHTML = trending.map(t => `
    <div class="trending-item">
      <div class="trending-tag" onclick="searchPosts('${t.tag.replace('#','')}')">${t.tag}</div>
      <div class="trending-count">${t.count}</div>
    </div>
  `).join('');
}

function switchView(view, el) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('feed-view').style.display = view === 'feed' ? 'block' : 'none';
  document.getElementById('explore-view').style.display = view === 'explore' ? 'block' : 'none';
  document.getElementById('profile-view').style.display = view === 'profile' ? 'block' : 'none';
  if (view === 'explore') renderExplore();
  if (view === 'profile') renderMyPosts();
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}