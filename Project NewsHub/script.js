const API_KEY = "de19cdc7f95c9430189a790e11b3c7f4";

const newsContainer = document.getElementById("newsContainer");
const loader = document.getElementById("loader");
const errorBox = document.getElementById("error");
const searchInput = document.getElementById("searchInput");
const categoryButtons = document.querySelectorAll(".category-btn");
const themeToggle = document.getElementById("themeToggle");

let currentCategory = "general";

// ====================
// Theme Functions
// ====================

function loadTheme() {
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️ Light Mode";
  }
}

loadTheme();

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    localStorage.setItem("theme", "dark");
    themeToggle.textContent = "☀️ Light Mode";
  } else {
    localStorage.setItem("theme", "light");
    themeToggle.textContent = "🌙 Dark Mode";
  }
});

// ====================
// Loader Functions
// ====================

function showLoader() {
  loader.classList.remove("hidden");
}

function hideLoader() {
  loader.classList.add("hidden");
}

// ====================
// Error Functions
// ====================

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

function hideError() {
  errorBox.classList.add("hidden");
}

// ====================
// Cache Functions
// ====================

function saveCache(data) {
  localStorage.setItem("cachedNews", JSON.stringify(data));
}

function loadCache() {
  const cache = localStorage.getItem("cachedNews");

  if (!cache) return;

  renderArticles(JSON.parse(cache));
}

// ====================
// Fetch Headlines
// ====================

async function fetchTopHeadlines(category = "general") {
  const url =
    `https://gnews.io/api/v4/top-headlines?category=${category}&lang=en&country=us&max=10&apikey=${API_KEY}`;

  try {
    showLoader();
    hideError();

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Request Failed: ${response.status}`);
    }

    const data = await response.json();

    if (!data.articles || data.articles.length === 0) {
      throw new Error("No news found.");
    }

    saveCache(data.articles);
    renderArticles(data.articles);

  } catch (error) {
    showError(error.message);
  } finally {
    hideLoader();
  }
}

// ====================
// Search News
// ====================

async function searchNews(keyword) {
  const url =
    `https://gnews.io/api/v4/search?q=${encodeURIComponent(
      keyword
    )}&lang=en&max=10&apikey=${API_KEY}`;

  try {
    showLoader();
    hideError();

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Request Failed: ${response.status}`);
    }

    const data = await response.json();

    if (!data.articles || data.articles.length === 0) {
      throw new Error("No matching articles found.");
    }

    renderArticles(data.articles);

  } catch (error) {
    showError(error.message);
  } finally {
    hideLoader();
  }
}

// ====================
// Render Articles
// ====================

function renderArticles(articles) {
  newsContainer.innerHTML = "";

  articles.forEach((article) => {
    const card = document.createElement("div");

    card.classList.add("card");

    card.innerHTML = `
      <img
        src="${
          article.image ||
          "https://via.placeholder.com/400x250?text=No+Image"
        }"
        alt="news image"
      >

      <div class="card-content">

        <h3>${article.title || "No Title"}</h3>

        <p>
          ${article.description || "No description available"}
        </p>

        <div class="meta">
          <strong>
            ${article.source?.name || "Unknown"}
          </strong>
          <br>
          ${new Date(article.publishedAt).toLocaleString()}
        </div>

        <a
          href="${article.url}"
          target="_blank"
          class="read-more"
        >
          Read More
        </a>

      </div>
    `;

    newsContainer.appendChild(card);
  });
}

// ====================
// Category Buttons
// ====================

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    categoryButtons.forEach((btn) =>
      btn.classList.remove("active")
    );

    button.classList.add("active");

    currentCategory = button.dataset.category;

    searchInput.value = "";

    fetchTopHeadlines(currentCategory);
  });
});

// ====================
// Search Debounce
// ====================

let debounceTimer;

searchInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);

  debounceTimer = setTimeout(() => {
    const keyword = searchInput.value.trim();

    if (keyword) {
      searchNews(keyword);
    } else {
      fetchTopHeadlines(currentCategory);
    }
  }, 500);
});

// ====================
// Initial Load
// ====================

loadCache();
fetchTopHeadlines();

