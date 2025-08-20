function checkLogin() {
  if (!localStorage.getItem('username')) {
    window.location.href = 'index.html';
  }
}

function logout() {
  localStorage.clear();
  window.location.href = 'index.html';
}

function loadProfile() {
  checkLogin();
  const user = localStorage.getItem('username');
  const friends = localStorage.getItem('friends');
  document.getElementById('userInfo').innerText = `User: ${user} | Friends: ${friends}`;
}

function createPost() {
  const caption = document.getElementById('caption').value;
  const file = document.getElementById('media').files[0];
  const reader = new FileReader();
  const postsToday = parseInt(localStorage.getItem('postsToday')) || 0;
  const friends = parseInt(localStorage.getItem('friends'));

  let maxPosts = 1;
  if (friends >= 2) maxPosts = 2;
  if (friends > 10) maxPosts = Infinity;

  if (postsToday >= maxPosts) {
    alert('Post limit reached for today.');
    return;
  }

  reader.onload = function () {
    const post = {
      username: localStorage.getItem('username'),
      caption: caption,
      media: reader.result,
      type: file.type.startsWith('video') ? 'video' : 'image',
    };

    let posts = JSON.parse(localStorage.getItem('posts') || '[]');
    posts.unshift(post);
    localStorage.setItem('posts', JSON.stringify(posts));

    localStorage.setItem('postsToday', postsToday + 1);
    alert('Post added!');
    window.location.href = 'home.html';
  };

  if (file) {
    reader.readAsDataURL(file);
  } else {
    alert('Please upload a file.');
  }
}

function loadFeed() {
  const feed = document.getElementById('feed');
  const posts = JSON.parse(localStorage.getItem('posts') || '[]');

  if (posts.length === 0) {
    feed.innerHTML = '<p>No posts yet.</p>';
    return;
  }

  feed.innerHTML = '';
  posts.forEach(post => {
    const div = document.createElement('div');
    div.className = 'post';
    div.innerHTML = `
      <h4>${post.username}</h4>
      <p>${post.caption}</p>
      ${
        post.type === 'video'
          ? `<video controls src="${post.media}"></video>`
          : `<img src="${post.media}" />`
      }
    `;
    feed.appendChild(div);
  });
}
