// Blog page: shows the list of posts from blogs.json,
// or a single post when the address is blogs.html?post=<file name without .md>

const BLOG_FOLDER = 'blogs/';

document.addEventListener('DOMContentLoaded', function() {
  fetch('blogs.json')
    .then(response => {
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      const posts = (data.blogs || []).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      const postName = new URLSearchParams(window.location.search).get('post');

      if (postName) {
        const post = posts.find(p => fileToName(p.file) === postName);
        if (post) {
          showPost(post);
        } else {
          showMessage('Sorry, this blog post was not found.');
        }
      } else {
        showList(posts);
      }
    })
    .catch(error => {
      console.error('Error loading blogs:', error);
      showMessage('Error loading blogs.');
    });
});

// "my-first-post.md" -> "my-first-post"
function fileToName(file) {
  return (file || '').replace(/\.md$/i, '');
}

// "2026-12-24" -> "24 Dec 2026"
function formatDate(dateText) {
  if (!dateText) return '';
  const parts = dateText.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return dateText;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${parts[2]} ${months[parts[1] - 1]} ${parts[0]}`;
}

function createTags(tags) {
  const tagBox = document.createElement('div');
  tagBox.className = 'blog-tags';
  (tags || []).forEach(tag => {
    const span = document.createElement('span');
    span.textContent = tag;
    tagBox.appendChild(span);
  });
  return tagBox;
}

function showMessage(text) {
  document.getElementById('blog-list').innerHTML = '';
  const p = document.createElement('p');
  p.className = 'blog-empty';
  p.textContent = text;
  document.getElementById('blog-list').appendChild(p);
}

// List of all posts
function showList(posts) {
  const list = document.getElementById('blog-list');
  list.innerHTML = '';

  if (posts.length === 0) {
    showMessage('Blogs coming soon.');
    return;
  }

  posts.forEach(post => {
    const item = document.createElement('div');
    item.className = 'blog-item';

    const title = document.createElement('a');
    title.className = 'blog-item-title';
    title.href = `blogs.html?post=${encodeURIComponent(fileToName(post.file))}`;
    title.textContent = post.title;
    item.appendChild(title);

    const meta = document.createElement('div');
    meta.className = 'blog-meta';
    meta.textContent = formatDate(post.date);
    item.appendChild(meta);

    if (post.summary) {
      const summary = document.createElement('p');
      summary.className = 'blog-summary';
      summary.textContent = post.summary;
      item.appendChild(summary);
    }

    if (post.tags && post.tags.length > 0) {
      item.appendChild(createTags(post.tags));
    }

    list.appendChild(item);
  });
}

// One full post
function showPost(post) {
  document.getElementById('blog-list-section').style.display = 'none';
  document.getElementById('blog-post').style.display = 'block';
  document.title = `${post.title} | Deepak Srivastava`;

  document.getElementById('post-title').textContent = post.title;

  const meta = document.getElementById('post-meta');
  meta.textContent = formatDate(post.date);
  if (post.tags && post.tags.length > 0) {
    meta.appendChild(createTags(post.tags));
  }

  const content = document.getElementById('post-content');
  fetch(BLOG_FOLDER + post.file)
    .then(response => {
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }
      return response.text();
    })
    .then(markdown => {
      content.innerHTML = marked.parse(markdown);

      // Pictures written as images/xyz.jpg inside a post live in blogs/images/
      content.querySelectorAll('img').forEach(img => {
        const src = img.getAttribute('src') || '';
        if (!/^(https?:|data:|\/|blogs\/)/i.test(src)) {
          img.setAttribute('src', BLOG_FOLDER + src);
        }
        img.loading = 'lazy';
      });

      // Links to other websites open in a new tab
      content.querySelectorAll('a[href^="http"]').forEach(link => {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      });
    })
    .catch(error => {
      console.error('Error loading post:', error);
      content.textContent = 'Error loading this blog post.';
    });
}
