
const productsContainer = document.getElementById("productsContainer");
const searchInput = document.getElementById("searchInput");
const fetchBtn = document.getElementById("fetchBtn");
const axiosBtn = document.getElementById("axiosBtn");
const message = document.getElementById("message");

let products = [];
let currentPage = 1;
let totalProducts = 0;
let currentSearch = "";
let currentMethod = "fetch";

const productsPerPage = 10;
let searchTimer;
let requestNumber = 0;


// Display products
function displayProducts(productList) {
  productsContainer.innerHTML = "";

  if (productList.length === 0) {
    message.textContent = "No products found.";
    createPagination();
    return;
  }

  message.textContent = `${totalProducts} products found.`;

  productList.forEach((product) => {
    const productCard = document.createElement("div");

    productCard.className = "product-card";

    productCard.innerHTML = `
      <img src="${product.thumbnail}" alt="${product.title}">

      <h3>${product.title}</h3>

      <p><strong>Price:</strong> $${product.price}</p>

      <p><strong>Category:</strong> ${product.category}</p>

      <p><strong>Rating:</strong> ⭐ ${product.rating}</p>

      <p><strong>Stock:</strong> ${product.stock}</p>

      <button onclick="showProductDetails(${product.id})">
        View Details
      </button>
    `;

    productsContainer.appendChild(productCard);
  });

  createPagination();
}


// Create pagination buttons
function createPagination() {
  const oldPagination = document.getElementById("pagination");

  if (oldPagination) {
    oldPagination.remove();
  }

  const totalPages = Math.ceil(totalProducts / productsPerPage);

  if (totalPages <= 1) {
    return;
  }

  const pagination = document.createElement("div");

  pagination.id = "pagination";
  pagination.style.textAlign = "center";
  pagination.style.margin = "30px";

  pagination.innerHTML = `
    <button id="previousBtn">Previous</button>

    <span style="margin: 0 15px;">
      Page ${currentPage} of ${totalPages}
    </span>

    <button id="nextBtn">Next</button>
  `;

  productsContainer.after(pagination);

  const previousBtn = document.getElementById("previousBtn");
  const nextBtn = document.getElementById("nextBtn");

  previousBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages;

  previousBtn.addEventListener("click", function () {
    if (currentPage > 1) {
      currentPage--;
      loadProducts();
    }
  });

  nextBtn.addEventListener("click", function () {
    if (currentPage < totalPages) {
      currentPage++;
      loadProducts();
    }
  });
}


// Load products using Fetch or Axios
async function loadProducts() {
  const currentRequest = ++requestNumber;

  message.textContent = "Loading products...";

  const skip = (currentPage - 1) * productsPerPage;

  let url;

  if (currentSearch === "") {
    url = `https://dummyjson.com/products?limit=${productsPerPage}&skip=${skip}`;
  } else {
    url = `https://dummyjson.com/products/search?q=${encodeURIComponent(currentSearch)}&limit=${productsPerPage}&skip=${skip}`;
  }

  try {
    let data;

    if (currentMethod === "fetch") {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch products");
      }

      data = await response.json();

    } else {
      const response = await axios.get(url);
      data = response.data;
    }

    // Ignore older requests if a newer search has started
    if (currentRequest !== requestNumber) {
      return;
    }

    products = data.products;
    totalProducts = data.total;

    displayProducts(products);

  } catch (error) {
    if (currentRequest !== requestNumber) {
      return;
    }

    message.textContent = "Error loading products.";
    console.log(error);
  }
}


// Fetch API button
function loadUsingFetch() {
  currentMethod = "fetch";
  currentPage = 1;
  currentSearch = "";
  searchInput.value = "";

  loadProducts();
}


// Axios button
function loadUsingAxios() {
  currentMethod = "axios";
  currentPage = 1;
  currentSearch = "";
  searchInput.value = "";

  loadProducts();
}


// Debounced search
searchInput.addEventListener("input", function () {
  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    currentSearch = searchInput.value.trim();
    currentPage = 1;

    loadProducts();

  }, 500);
});


// Single product details
function showProductDetails(productId) {
  window.location.href = `product.html?id=${productId}`;
}


// Button events
fetchBtn.addEventListener("click", loadUsingFetch);
axiosBtn.addEventListener("click", loadUsingAxios);
