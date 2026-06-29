const API_KEY = "69dd60058489444fa7abc571f3b0e4c2";

const newsContainer = document.getElementById("newsContainer");
const loader = document.getElementById("loader");
const error = document.getElementById("error");
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const categoryButtons = document.querySelectorAll(".category");
const themeToggle = document.getElementById("themeToggle");

const BASE_URL = "https://newsapi.org/v2";

window.onload = () => {
    loadTopHeadlines();
};

// Fetch News
async function fetchNews(url){

    try{

        showLoader();

        error.textContent="";

        const response=await fetch(url);

        if(!response.ok){
            throw new Error("Failed to fetch news.");
        }

        const data=await response.json();

        if(data.articles.length===0){
            showError("No articles found.");
            return;
        }

        displayNews(data.articles);

        localStorage.setItem(
            "cachedNews",
            JSON.stringify(data.articles)
        );

    }

    catch(err){

        const cache=localStorage.getItem("cachedNews");

        if(cache){

            displayNews(JSON.parse(cache));

            showError("Showing cached news.");

        }

        else{

            showError(err.message);

        }

    }

    finally{

        hideLoader();

    }

}

// Headlines
function loadTopHeadlines(category="general"){

    const url=`${BASE_URL}/top-headlines?country=us&category=${category}&apiKey=${API_KEY}`;

    fetchNews(url);

}

// Search
function searchNews(keyword){

    const url=`${BASE_URL}/everything?q=${keyword}&sortBy=publishedAt&apiKey=${API_KEY}`;

    fetchNews(url);

}

// Display Cards
function displayNews(articles){

    newsContainer.innerHTML="";

    articles.forEach(article=>{

        const card=document.createElement("div");

        card.className="card";

        card.innerHTML=`

        <img src="${article.urlToImage || 'assets/no-image.png'}">

        <div class="content">

            <h2>${article.title}</h2>

            <p class="source">${article.source.name}</p>

            <p>${new Date(article.publishedAt).toLocaleDateString()}</p>

            <p>${article.description || ""}</p>

            <a href="${article.url}" target="_blank">Read More →</a>

        </div>

        `;

        newsContainer.appendChild(card);

    });

}

// Search Button
searchBtn.addEventListener("click",()=>{

    const keyword=searchInput.value.trim();

    if(keyword){

        searchNews(keyword);

    }

});

// Category Buttons
categoryButtons.forEach(button=>{

    button.addEventListener("click",()=>{

        loadTopHeadlines(button.dataset.category);

    });

});

// Loader
function showLoader(){

    loader.classList.remove("hidden");

}

function hideLoader(){

    loader.classList.add("hidden");

}

function showError(message){

    error.textContent=message;

}


const savedTheme = localStorage.getItem("theme");

if(savedTheme === "light"){
    document.body.classList.add("light");
    themeToggle.textContent = "🌙 Dark Mode";
}else{
    themeToggle.textContent = "☀️ Light Mode";
}

themeToggle.addEventListener("click",()=>{

    document.body.classList.toggle("light");

    if(document.body.classList.contains("light")){

        themeToggle.textContent="🌙 Dark Mode";
        localStorage.setItem("theme","light");

    }else{

        themeToggle.textContent="☀️ Light Mode";
        localStorage.setItem("theme","dark");

    }

});