/*
  =========================================
  BUM MADRASA LIBRARY - JAVASCRIPT LOGIC
  =========================================
*/

// --- CONFIGURATION ---
// താങ്കളുടെ ലൈബ്രേറിയന്റെയും ഉസ്താദിന്റെയും വാട്സാപ്പ് നമ്പർ താഴെ കൊടുക്കാവുന്നതാണ്. 
// ഉദാഹരണത്തിന്: "919876543210" (രാജ്യത്തിന്റെ കോഡ് സഹിതം വേണം, ചിഹ്നങ്ങൾ ഒന്നും ഇടരുത്)
// നമ്പർ നൽകിയിട്ടില്ലെങ്കിൽ, വാട്സാപ്പിൽ ആർക്കാണോ അയക്കേണ്ടത് എന്ന് ഉപയോക്താവിന് തിരഞ്ഞെടുക്കാം.
const LIBRARIAN_NUMBER = ""; 
const USTHAD_NUMBER = ""; 

// --- LIBRARIAN ADMIN CONFIGURATION ---
// അഡ്മിൻ പാനലിൽ ലോഗിൻ ചെയ്യാനുള്ള പാസ്‌വേഡ്
const ADMIN_PASSWORD = "bum"; 
// ഗൂഗിൾ ആപ്സ് സ്ക്രിപ്റ്റ് വെബ് ആപ്പ് ലിങ്ക് (സംഭാവന / ഇടപാടുകൾ തത്സമയം അപ്‌ഡേറ്റ് ചെയ്യാൻ)
const APPS_SCRIPT_URL = ""; 

// ഗൂഗിൾ ഷീറ്റ് എപിഐ ലിങ്ക്
const url = "https://opensheet.elk.sh/16oZz4whGb7wzoklEuqFlRmySJCHkulMcrwdFDXQRbfI/Sheet1";
const borrowUrl = "https://opensheet.elk.sh/16oZz4whGb7wzoklEuqFlRmySJCHkulMcrwdFDXQRbfI/Sheet2";

let books = [];
let borrows = [];
let activeCategory = "";
let currentView = "category"; // Views: "category", "books", "search", "borrow"

// പേജ് ആദ്യമായി ലോഡ് ചെയ്യുമ്പോൾ ഡാറ്റ എടുക്കുക
document.addEventListener("DOMContentLoaded", () => {
    fetchBooks();
    setupSearch();
});

// ഡാറ്റ ലോഡിംഗ്
function fetchBooks() {
    Promise.all([
        fetch(url).then(res => res.json()),
        fetch(borrowUrl).then(res => res.json()).catch(err => {
            console.warn("Sheet2 (Borrow List) load failed. Using empty list:", err);
            return [];
        })
    ])
    .then(([booksData, borrowData]) => {
        books = booksData;
        borrows = borrowData;
        
        // ഗൂഗിൾ ഷീറ്റിൽ നിന്നു ലഭിച്ച പുസ്തകങ്ങൾ പ്രോസസ് ചെയ്യുക
        initializeLibrary();
    })
    .catch(error => {
        console.error("Error loading library data:", error);
        showErrorState();
    });
}

// ലൈബ്രറി ഇനീഷ്യലൈസ് ചെയ്യുക
function initializeLibrary() {
    renderCategories();
    // ആദ്യം കാറ്റഗറി വ്യൂ ആണ് കാണിക്കുക
    showCategoryView();
}

// 1. കാറ്റഗറികൾ വേർതിരിച്ചു കാണിക്കുക
function renderCategories() {
    const container = document.getElementById("categories-grid");
    if (!container) return;

    // ഷീറ്റിൽ ഉള്ള കാറ്റഗറികൾ വേർതിരിച്ചെടുക്കുക
    // category അല്ലെങ്കിൽ കാറ്റഗറി കോളം നോക്കുക. ഇല്ലെങ്കിൽ "മറ്റുള്ളവ" എന്ന് കൊടുക്കുക
    const categoriesMap = {};
    
    books.forEach(book => {
        let cat = book.category || book.കാറ്റഗറി || book.Category;
        if (!cat || cat.trim() === "") {
            cat = "മറ്റുള്ളവ";
        }
        cat = cat.trim();
        categoriesMap[cat] = (categoriesMap[cat] || 0) + 1;
    });

    const categoryList = Object.keys(categoriesMap);

    container.innerHTML = "";

    if (categoryList.length === 0) {
        container.innerHTML = `
            <div class="empty-results">
                <div class="empty-icon">📖</div>
                <div class="empty-text">പുസ്തകങ്ങൾ ഒന്നും കണ്ടെത്താനായില്ല.</div>
            </div>
        `;
        return;
    }

    categoryList.forEach(catName => {
        const count = categoriesMap[catName];
        const emoji = getCategoryEmoji(catName);
        
        container.innerHTML += `
            <div class="category-card" onclick="selectCategory('${catName}')">
                <div class="category-icon">${emoji}</div>
                <div class="category-name">${catName}</div>
                <div class="category-count">${count} പുസ്തകങ്ങൾ</div>
            </div>
        `;
    });
}

// കാറ്റഗറികൾക്ക് അനുയോജ്യമായ ഇമോജി കണ്ടെത്തൽ
function getCategoryEmoji(category) {
    const lowerCat = category.toLowerCase();
    
    if (lowerCat.includes("novel") || lowerCat.includes("നോവൽ")) return "📚";
    if (lowerCat.includes("katha") || lowerCat.includes("കഥ") || lowerCat.includes("story") || lowerCat.includes("stories")) return "✍️";
    if (lowerCat.includes("islam") || lowerCat.includes("ഇസ്ലാം") || lowerCat.includes("ഇസ്‌ലാം") || lowerCat.includes("മതം")) return "🕌";
    if (lowerCat.includes("poem") || lowerCat.includes("കവിത") || lowerCat.includes("പാട്ടുകൾ")) return "📝";
    if (lowerCat.includes("history") || lowerCat.includes("ചരിത്രം")) return "🏛️";
    if (lowerCat.includes("biography") || lowerCat.includes("ജീവചരിത്രം")) return "👤";
    if (lowerCat.includes("child") || lowerCat.includes("കുട്ടി") || lowerCat.includes("ബാല")) return "🎈";
    if (lowerCat.includes("science") || lowerCat.includes("ശാസ്ത്രം")) return "🔬";
    
    return "📖"; // Fallback
}

// 2. ഒരു കാറ്റഗറി തിരഞ്ഞെടുത്തു അവിടുത്തെ ബുക്കുകൾ കാണിക്കുക
function selectCategory(categoryName) {
    activeCategory = categoryName;
    showBooksView();
    
    const container = document.getElementById("books-grid");
    document.getElementById("active-category-title").textContent = categoryName;
    
    // ഫിൽട്ടർ ചെയ്യുക
    const filteredBooks = books.filter(book => {
        let cat = book.category || book.കാറ്റഗറി || book.Category;
        if (!cat || cat.trim() === "") {
            cat = "മറ്റുള്ളവ";
        }
        return cat.trim() === categoryName;
    });

    renderBookList(filteredBooks, container);
}

// 3. പുസ്തകങ്ങളുടെ ലിസ്റ്റ് കാർഡുകൾ രൂപത്തിൽ തയ്യാറാക്കുക
function renderBookList(bookData, containerElement) {
    containerElement.innerHTML = "";

    if (bookData.length === 0) {
        containerElement.innerHTML = `
            <div class="empty-results">
                <div class="empty-icon">📂</div>
                <div class="empty-text">ഈ കാറ്റഗറിയിൽ പുസ്തകങ്ങൾ ലഭ്യമല്ല.</div>
            </div>
        `;
        return;
    }

    bookData.forEach((book, index) => {
        const title = book.title || "തലക്കെട്ടില്ല";
        const author = book.author || "എഴുത്തുകാരൻ അജ്ഞാതൻ";
        
        // വിതരണം ചെയ്തവ പരിശോധിക്കുക (ഇടപാട് ഡാറ്റയുമായി ഒത്തുനോക്കുക)
        const borrowEntry = borrows.find(b => {
            const bTitle = b.title || b.book || b.പുസ്തകം || b.Book || "";
            return bTitle.toString().toLowerCase().trim() === title.toLowerCase().trim();
        });

        // ലഭ്യത അറിയിപ്പ് മലയാളത്തിൽ
        let isAvailable = true;
        let availabilityText = "ലഭ്യമാണ്";
        let statusClass = "status-available";
        
        if (borrowEntry) {
            isAvailable = false;
            const borrowerName = borrowEntry.name || borrowEntry.borrower || borrowEntry.പേര് || borrowEntry.Name || borrowEntry.ആളുടെ_പേര് || borrowEntry.ആളുടെപേര് || "മറ്റൊരാൾ";
            const retDate = borrowEntry.return_date || borrowEntry.returnDate || borrowEntry.തിരികെ_നൽകേണ്ട_തീയതി || borrowEntry.തിരികെ || "";
            const retText = retDate ? ` (തിരികെ: ${retDate.trim()})` : "";
            availabilityText = `🔴 ${borrowerName.trim()}-ന്റെ പക്കൽ${retText}`;
            statusClass = "status-borrowed";
        } else if (book.available) {
            const availLower = book.available.toString().toLowerCase().trim();
            if (availLower === "no" || availLower === "not" || availLower === "ലഭ്യമല്ല" || availLower === "false") {
                isAvailable = false;
                availabilityText = "ലഭ്യമല്ല";
                statusClass = "status-unavailable";
            }
        }
        
        // ഇമേജ് അഡ്രസ് പ്രോസസ് ചെയ്യുക (ഗൂഗിൾ ഡ്രൈവ് തമ്പ്നെയിൽ ഉൾപ്പെടെ)
        const processedImage = getGoogleDriveThumbnail(book.image);

        // പുസ്തക കവർ html സെഷൻ
        let coverHtml = "";
        
        if (processedImage && processedImage.trim() !== "" && processedImage !== "No Image") {
            // കവർ ഇമേജ് ഉണ്ടെങ്കിൽ
            coverHtml = `
                <div class="book-cover-container" onclick="openImageModal('${processedImage}')">
                    <img class="book-image" src="${processedImage}" alt="${title}" loading="lazy" onerror="handleImageError(this, '${title}', '${author}')">
                </div>
            `;
        } else {
            // കവർ ഇമേജ് ഇല്ലാത്ത സാഹചര്യത്തിൽ മനോഹരമായ 3D ലതർ ബുക്ക് കവർ (CSS Fallback Jacket)
            const jacketColor = getBookJacketGradient(index);
            coverHtml = `
                <div class="book-cover-container">
                    <div class="book-jacket" style="background: ${jacketColor}">
                        <div class="jacket-frame"></div>
                        <div class="jacket-spine-line"></div>
                        <div class="jacket-icon">📖</div>
                        <div class="jacket-title">${title}</div>
                        <div class="jacket-author">${author}</div>
                    </div>
                </div>
            `;
        }

        // വാട്സാപ്പ് ലിങ്ക് ജനറേഷൻ
        const shareLink = generateWhatsAppLink(title, author, availabilityText, processedImage);

        containerElement.innerHTML += `
            <div class="card">
                ${coverHtml}
                <div class="book-content">
                    <div class="book-title-badge-container">
                        <div class="book-title">${title}</div>
                        <span class="status-badge ${statusClass}">${availabilityText}</span>
                    </div>
                    <div class="book-author">
                        ✍️ <span>${author}</span>
                    </div>
                    <a class="whatsapp-btn" href="${shareLink}" target="_blank">
                        <span class="whatsapp-btn-icon">💬</span> ലൈബ്രേറിയന് ഓർഡർ ചെയ്യുക
                    </a>
                </div>
            </div>
        `;
    });
}

// കവർ ഇമേജ് ലോഡ് ചെയ്യുമ്പോൾ എന്തെങ്കിലും എറർ വന്നാൽ 3D ബുക്ക് കവർ സജ്ജീകരിക്കാനുള്ള fallback ഹാൻഡ്‌ലർ
function handleImageError(imgElement, title, author) {
    const container = imgElement.parentElement;
    if (!container) return;
    
    const jacketColor = getBookJacketGradient(Math.floor(Math.random() * 5));
    
    container.innerHTML = `
        <div class="book-jacket" style="background: ${jacketColor}">
            <div class="jacket-frame"></div>
            <div class="jacket-spine-line"></div>
            <div class="jacket-icon">📖</div>
            <div class="jacket-title">${title}</div>
            <div class="jacket-author">${author}</div>
        </div>
    `;
    // തടസ്സമില്ലാതെ സൂം ക്ലിക്ക് ഇവന്റ് ഒഴിവാക്കാൻ സൂം ആട്രിബ്യൂട്ട് ക്ലിയർ ചെയ്യുന്നു
    container.removeAttribute("onclick");
}

// 4. വാട്സാപ്പ് സന്ദേശ ലിങ്ക് നിർമ്മാണം
function generateWhatsAppLink(title, author, availability, imageUrl) {
    let messageText = `📚 *BUM MADRASA LIBRARY* 📚\n\n`;
    messageText += `*അസ്സലാമു അലൈക്കും എനിക്ക് താഴെ പറയുന്ന പുസ്തകം ആവശ്യമായിരുന്നു. അവിടെ ഉണ്ടെങ്കിൽ കൊടുത്തയക്കണേ.....*\n\n`;
    messageText += `📖 *പുസ്തകം:* ${title}\n`;
    messageText += `✍️ *എഴുത്തുകാരൻ:* ${author}\n`;
    messageText += `📌 *ലഭ്യത:* ${availability}`;
    
    // ഫോട്ടോ ഉള്ളതാണെങ്കിൽ ലിങ്ക് കൂടി ചേർക്കുക (വാട്സാപ്പിൽ തനിയെ പ്രിവ്യൂ കാണിക്കും)
    if (imageUrl && imageUrl.trim() !== "" && imageUrl !== "No Image") {
        messageText += `\n\n📷 *ചിത്രം:* ${imageUrl}`;
    }

    const encodedText = encodeURIComponent(messageText);
    
    if (LIBRARIAN_NUMBER && LIBRARIAN_NUMBER.trim() !== "") {
        // ലൈബ്രേറിയൻ നമ്പർ കോൺഫിഗർ ചെയ്തിട്ടുണ്ടെങ്കിൽ
        return `https://api.whatsapp.com/send?phone=${LIBRARIAN_NUMBER.trim()}&text=${encodedText}`;
    } else {
        // ഇല്ലെങ്കിൽ കോൺടാക്ട് തിരഞ്ഞെടുക്കാം
        return `https://api.whatsapp.com/send?text=${encodedText}`;
    }
}

// 5. ഫോട്ടോ ഇല്ലാത്ത പുസ്തകങ്ങൾക്ക് നൽകാനുള്ള ക്ലാസ്സിക് ഗ്രേഡിയന്റുകൾ
function getBookJacketGradient(index) {
    const gradients = [
        "linear-gradient(135deg, #094025 0%, #031c10 100%)", // Forest Emerald
        "linear-gradient(135deg, #4c0f0f 0%, #200404 100%)", // Crimson Leather
        "linear-gradient(135deg, #0f234c 0%, #040d20 100%)", // Royal Navy
        "linear-gradient(135deg, #262a2d 0%, #0f1011 100%)", // Obsidian Black
        "linear-gradient(135deg, #3d0c42 0%, #17021a 100%)"  // Deep Plum
    ];
    return gradients[index % gradients.length];
}

// 6. ഗൂഗിൾ ഫോം അപ്‌ലോഡ് ഡ്രൈവ് ലിങ്കുകൾ നേരിട്ട് കാണിക്കാനുള്ള ഡ്രൈവ് പ്ലാറ്റ്ഫോം കൺവെർട്ടർ
function getGoogleDriveThumbnail(url) {
    if (!url) return "";
    
    // ശൂന്യമായ ലിങ്കുകൾ നോക്കുക
    const trimmed = url.trim();
    if (trimmed === "" || trimmed === "No Image" || !trimmed.startsWith("http")) {
        return "";
    }

    // ഗൂഗിൾ ഡ്രൈവ് ഐഡി തിരിച്ചറിയാനുള്ള പാറ്റേൺ
    if (trimmed.includes("drive.google.com")) {
        const idRegex = /[-\w]{25,}/;
        const matches = trimmed.match(idRegex);
        if (matches && matches[0]) {
            const fileId = matches[0];
            // lh3.googleusercontent.com വഴി പരമാവധി വേഗതയിൽ ഫോട്ടോസ് ചിത്രങ്ങളായി നേരിട്ട് വെബ്‌സൈറ്റിൽ കാണിക്കാം
            return `https://lh3.googleusercontent.com/d/${fileId}`;
        }
    }
    
    return trimmed;
}

// 7. തിരച്ചിൽ സംവിധാനം (Search Handler)
function setupSearch() {
    const searchInput = document.getElementById("search");
    if (!searchInput) return;

    searchInput.addEventListener("input", function() {
        const query = this.value.trim().toLowerCase();

        if (query === "") {
            // തിരച്ചിൽ ഒഴിവാക്കിയാൽ പഴയ വ്യൂവിലേക്ക് തിരികെ പോകുക
            if (activeCategory !== "") {
                showBooksView();
            } else {
                showCategoryView();
            }
            return;
        }

        // സെർച്ച് വ്യൂ സജ്ജമാക്കുക
        showSearchView();
        
        // എല്ലാ പുസ്തകങ്ങളിലും ഒരുമിച്ച് തിരയുക
        const searchResults = books.filter(book => {
            const title = (book.title || "").toLowerCase();
            const author = (book.author || "").toLowerCase();
            const category = (book.category || book.കാറ്റഗറി || book.Category || "").toLowerCase();
            
            return title.includes(query) || author.includes(query) || category.includes(query);
        });

        // റിസൾട്ട് കൗണ്ട് കാണിക്കുക
        const info = document.getElementById("search-results-info");
        info.textContent = `"${query}" എന്ന് തിരഞ്ഞതിൽ ${searchResults.length} ഫലങ്ങൾ കണ്ടെത്താനായി`;

        const grid = document.getElementById("search-results-grid");
        renderBookList(searchResults, grid);
    });
}

// സെർച്ച് റദ്ദാക്കി ഹോമിലേക്ക് പോകുക
function clearSearchAndReturn() {
    const searchInput = document.getElementById("search");
    if (searchInput) searchInput.value = "";
    showCategoryView();
}

// 8. വ്യൂകൾ സ്വിച്ച് ചെയ്യാനുള്ള ഫംഗ്ഷനുകൾ (View State Switches)
function showCategoryView() {
    currentView = "category";
    activeCategory = "";
    
    document.getElementById("category-panel").classList.remove("hidden");
    document.getElementById("books-panel").classList.add("hidden");
    document.getElementById("search-panel").classList.add("hidden");
    document.getElementById("borrow-panel").classList.add("hidden");
    
    const searchInput = document.getElementById("search");
    if (searchInput) searchInput.value = "";

    // പേജിന്റെ മുകളിലേക്ക് സ്ക്രോൾ ചെയ്യുക
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showBooksView() {
    currentView = "books";
    
    document.getElementById("category-panel").classList.add("hidden");
    document.getElementById("books-panel").classList.remove("hidden");
    document.getElementById("search-panel").classList.add("hidden");
    document.getElementById("borrow-panel").classList.add("hidden");
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showSearchView() {
    currentView = "search";
    
    document.getElementById("category-panel").classList.add("hidden");
    document.getElementById("books-panel").classList.add("hidden");
    document.getElementById("search-panel").classList.remove("hidden");
    document.getElementById("borrow-panel").classList.add("hidden");
}

function showBorrowView() {
    currentView = "borrow";
    
    document.getElementById("category-panel").classList.add("hidden");
    document.getElementById("books-panel").classList.add("hidden");
    document.getElementById("search-panel").classList.add("hidden");
    document.getElementById("borrow-panel").classList.remove("hidden");
    
    renderBorrowList();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 8.5 വിതരണം ചെയ്ത പുസ്തകങ്ങളുടെ ലിസ്റ്റ് കാണിക്കുക
function renderBorrowList() {
    const container = document.getElementById("borrow-list-grid");
    if (!container) return;
    
    container.innerHTML = "";
    
    if (!borrows || borrows.length === 0) {
        container.innerHTML = `
            <div class="empty-results">
                <div class="empty-icon">🤝</div>
                <div class="empty-text">നിലവിൽ ആളുകൾ വായിക്കാൻ കൊണ്ടുപോയ പുസ്തകങ്ങൾ ഒന്നും തന്നെയില്ല.</div>
            </div>
        `;
        return;
    }
    
    borrows.forEach(entry => {
        const bookTitle = entry.title || entry.book || entry.പുസ്തകം || entry.Book || "അജ്ഞാത പുസ്തകം";
        const borrowerName = entry.name || entry.borrower || entry.പേര് || entry.Name || entry.ആളുടെ_പേര് || entry.ആളുടെപേര് || "ആളുടെ പേര് ലഭ്യമല്ല";
        const date = entry.date || entry.തീയതി || entry.Date || "";
        const returnDate = entry.return_date || entry.returnDate || entry.തിരികെ_നൽകേണ്ട_തീയതി || entry.തിരികെ || "";
        
        let dateHtml = "";
        if (date && date.trim() !== "") {
            dateHtml += `
                <div class="borrow-detail-row">
                    📅 <span>വാങ്ങിയ തീയതി: <b>${date}</b></span>
                </div>
            `;
        }
        if (returnDate && returnDate.trim() !== "") {
            dateHtml += `
                <div class="borrow-detail-row">
                    ⏳ <span style="color: #ffd700;">തിരികെ നൽകേണ്ടത്: <b>${returnDate}</b></span>
                </div>
            `;
        }
        
        container.innerHTML += `
            <div class="borrow-card">
                <div class="borrow-card-title">${bookTitle}</div>
                <div class="borrow-card-details">
                    <div class="borrow-detail-row">
                        👤 <span>ആളുടെ പേര്: <b>${borrowerName}</b></span>
                    </div>
                    ${dateHtml}
                </div>
            </div>
        `;
    });
}

// 9. ഇമേജ് സൂം ചെയ്ത് കാണിക്കുന്ന മോഡൽ (Photo Zoom Modal)
function openImageModal(imgSrc) {
    const modal = document.getElementById("image-modal");
    const modalImg = document.getElementById("modal-img");
    
    if (modal && modalImg) {
        modalImg.src = imgSrc;
        modal.classList.add("active");
    }
}

function closeImageModal() {
    const modal = document.getElementById("image-modal");
    if (modal) {
        modal.classList.remove("active");
    }
}

// നെറ്റ്‌വർക്ക് പരാജയം സംഭവിച്ചാൽ വിവരങ്ങൾ കാണിക്കാനുള്ള ഫംഗ്ഷൻ
function showErrorState() {
    const catGrid = document.getElementById("categories-grid");
    if (catGrid) {
        catGrid.innerHTML = `
            <div class="empty-results" style="grid-column: span 2; border-color: rgba(239, 68, 68, 0.3);">
                <div class="empty-icon" style="color: #ef4444;">⚠️</div>
                <div class="empty-text" style="color: #f87171;">
                    പുസ്തകങ്ങൾ ലോഡ് ചെയ്യാൻ കഴിഞ്ഞില്ല.<br>
                    ഇന്റർനെറ്റ് കണക്ഷൻ പരിശോധിക്കുക.
                </div>
            </div>
        `;
    }
}

// 10. സംഭാവന മോഡൽ സംവിധാനം (Donation Modal Logic)
function openDonateModal() {
    const modal = document.getElementById("donate-modal");
    if (modal) {
        modal.classList.add("active");
        setupDonationLink();
    }
}

function closeDonateModal() {
    const modal = document.getElementById("donate-modal");
    if (modal) {
        modal.classList.remove("active");
    }
}

function setupDonationLink() {
    const donateLink = document.getElementById("donate-whatsapp-btn");
    if (!donateLink) return;
    
    const messageText = `📚 *BUM MADRASA LIBRARY DONATION* 📚\n\n*അസ്സലാമു അലൈക്കും ഉസ്താദ്,*\nബി.യു.എം മദ്രസ ലൈബ്രറിയിലേക്ക് പുസ്തകം / ക്യാഷ് സംഭാവനയായി നൽകാൻ എനിക്ക് താത്പര്യമുണ്ട്. ദയവായി വിവരങ്ങൾ അറിയിക്കാമോ?`;
    const encodedText = encodeURIComponent(messageText);
    
    if (typeof USTHAD_NUMBER !== "undefined" && USTHAD_NUMBER && USTHAD_NUMBER.trim() !== "") {
        donateLink.href = `https://api.whatsapp.com/send?phone=${USTHAD_NUMBER.trim()}&text=${encodedText}`;
    } else {
        donateLink.href = `https://api.whatsapp.com/send?text=${encodedText}`;
    }
}

// 11. അഡ്മിൻ പാനൽ സംവിധാനം (Librarian Admin Panel Logic)
let isAdminLoggedIn = false;
let activeAdminTab = "issue";

function openAdminModal() {
    const modal = document.getElementById("admin-modal");
    if (!modal) return;
    
    modal.classList.add("active");
    
    // അഡ്മിൻ ലോഗിൻ സ്റ്റേറ്റ് അനുസരിച്ച് കാണിപ്പിക്കുക
    if (isAdminLoggedIn) {
        document.getElementById("admin-auth").classList.add("hidden");
        document.getElementById("admin-dashboard").classList.remove("hidden");
        populateAdminForms();
    } else {
        document.getElementById("admin-auth").classList.remove("hidden");
        document.getElementById("admin-dashboard").classList.add("hidden");
        document.getElementById("admin-pass").value = "";
    }
}

function closeAdminModal() {
    const modal = document.getElementById("admin-modal");
    if (modal) {
        modal.classList.remove("active");
    }
}

function checkAdminPassword() {
    const passInput = document.getElementById("admin-pass");
    if (!passInput) return;
    
    if (passInput.value.trim() === ADMIN_PASSWORD) {
        isAdminLoggedIn = true;
        document.getElementById("admin-auth").classList.add("hidden");
        document.getElementById("admin-dashboard").classList.remove("hidden");
        populateAdminForms();
    } else {
        alert("⚠️ തെറ്റായ പാസ്‌വേഡ്! ദയവായി വീണ്ടും ശ്രമിക്കുക.");
        passInput.value = "";
        passInput.focus();
    }
}

function logoutAdmin() {
    isAdminLoggedIn = false;
    document.getElementById("admin-auth").classList.remove("hidden");
    document.getElementById("admin-dashboard").classList.add("hidden");
    document.getElementById("admin-pass").value = "";
}

function switchAdminTab(tabName) {
    activeAdminTab = tabName;
    
    const issueTab = document.getElementById("admin-issue-tab");
    const returnTab = document.getElementById("admin-return-tab");
    const issueBtn = document.getElementById("tab-issue-btn");
    const returnBtn = document.getElementById("tab-return-btn");
    
    if (tabName === "issue") {
        issueTab.classList.remove("hidden");
        returnTab.classList.add("hidden");
        issueBtn.classList.add("active");
        returnBtn.classList.remove("active");
    } else {
        issueTab.classList.add("hidden");
        returnTab.classList.remove("hidden");
        issueBtn.classList.remove("active");
        returnBtn.classList.add("active");
        renderAdminReturnList();
    }
}

// അഡ്മിൻ ഫോം വിവരങ്ങൾ സജ്ജീകരിക്കുക (Populate values)
function populateAdminForms() {
    // 1. പുസ്തകങ്ങളുടെ ലിസ്റ്റ് സെലക്ട് ഡ്രോപ്പ് ഡൗണിൽ നൽകുക
    const select = document.getElementById("issue-book-select");
    if (select) {
        select.innerHTML = '<option value="" disabled selected>പുസ്തകം തിരഞ്ഞെടുക്കുക</option>';
        
        books.forEach(book => {
            const title = book.title || "തലക്കെട്ടില്ല";
            // വിതരണം ചെയ്ത വിവരങ്ങൾ ഉണ്ടോ എന്ന് നോക്കാം
            const isBorrowed = borrows.some(b => {
                const bTitle = b.title || b.book || b.പുസ്തകം || b.Book || "";
                return bTitle.toString().toLowerCase().trim() === title.toLowerCase().trim();
            });
            
            const badge = isBorrowed ? " (നിലവിൽ വിതരണം ചെയ്തത്)" : "";
            select.innerHTML += `<option value="${title}" ${isBorrowed ? 'disabled' : ''}>${title}${badge}</option>`;
        });
    }
    
    // 2. വാങ്ങിയ തീയതിയും തിരികെ നൽകേണ്ട തീയതിയും തനിയെ സജ്ജമാക്കുക (Today & Today + 14 days)
    const today = new Date();
    const returnDate = new Date();
    returnDate.setDate(today.getDate() + 14);
    
    const formatDate = (date) => {
        const dd = String(date.getDate()).padStart(2, '0');
        const mm = String(date.getMonth() + 1).padStart(2, '0'); // January is 0!
        const yyyy = date.getFullYear();
        return `${dd}/${mm}/${yyyy}`;
    };
    
    const borrowDateInput = document.getElementById("borrow-date");
    const returnDateInput = document.getElementById("return-date");
    
    if (borrowDateInput) borrowDateInput.value = formatDate(today);
    if (returnDateInput) returnDateInput.value = formatDate(returnDate);
    
    // 3. ആപ്സ് സ്ക്രിപ്റ്റ് യുആർഎൽ മുന്നറിയിപ്പ് കാണിക്കുക
    const warning = document.getElementById("script-url-warning");
    if (warning) {
        if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.trim() === "") {
            warning.classList.remove("hidden");
        } else {
            warning.classList.add("hidden");
        }
    }
}

// തിരികെ സ്വീകരിക്കേണ്ട പുസ്തകങ്ങളുടെ ലിസ്റ്റ് ലോഡ് ചെയ്യുക
function renderAdminReturnList() {
    const container = document.getElementById("admin-return-list");
    if (!container) return;
    
    container.innerHTML = "";
    
    if (!borrows || borrows.length === 0) {
        container.innerHTML = `
            <div style="color: var(--text-muted); text-align: center; padding: 20px; font-family: 'Noto Serif Malayalam', sans-serif; font-size: 13px;">
                നിലവിൽ വിതരണം ചെയ്ത പുസ്തകങ്ങൾ ഒന്നും തന്നെയില്ല.
            </div>
        `;
        return;
    }
    
    borrows.forEach(entry => {
        const bookTitle = entry.title || entry.book || entry.പുസ്തകം || entry.Book || "അജ്ഞാത പുസ്തകം";
        const borrowerName = entry.name || entry.borrower || entry.പേര് || entry.Name || entry.ആളുടെ_പേര് || entry.ആളുടെപേര് || "പേര് ലഭ്യമല്ല";
        
        container.innerHTML += `
            <div class="admin-return-item">
                <div class="admin-return-info">
                    <div class="admin-return-title">${bookTitle}</div>
                    <div class="admin-return-borrower">👤 ${borrowerName}</div>
                </div>
                <button class="admin-return-action-btn" onclick="returnBookOnline('${bookTitle.replace(/'/g, "\\'")}')">↩️ തിരികെ ലഭിച്ചു</button>
            </div>
        `;
    });
}

// ഫോം സബ്മിറ്റ് ചെയ്യുമ്പോൾ പുസ്തകം വിതരണം ചെയ്യുക
function handleIssueBookForm(event) {
    event.preventDefault();
    
    const title = document.getElementById("issue-book-select").value;
    const name = document.getElementById("borrower-name").value.trim();
    const borrowDate = document.getElementById("borrow-date").value.trim();
    const returnDate = document.getElementById("return-date").value.trim();
    
    if (!title || !name || !borrowDate || !returnDate) {
        alert("ദയവായി എല്ലാ വിവരങ്ങളും പൂരിപ്പിക്കുക!");
        return;
    }
    
    issueBookOnline(title, name, borrowDate, returnDate);
}

// ലൈവ് വിതരണ സർവീസ് (ഗൂഗിൾ ഷീറ്റ് എപിഐ ലിങ്ക് സഹിതം)
function issueBookOnline(title, name, borrowDate, returnDate) {
    showLoadingAlert("പുസ്തകം വിതരണം ചെയ്യുന്നു...");
    
    if (APPS_SCRIPT_URL && APPS_SCRIPT_URL.trim() !== "") {
        // Apps Script വഴി തത്സമയം ഗൂഗിൾ ഷീറ്റിലേക്ക് എഴുതുക (GET request with parameters)
        const fetchUrl = `${APPS_SCRIPT_URL.trim()}?action=borrow&title=${encodeURIComponent(title)}&name=${encodeURIComponent(name)}&date=${encodeURIComponent(borrowDate)}&return_date=${encodeURIComponent(returnDate)}`;
        
        fetch(fetchUrl, { mode: 'no-cors' })
            .then(() => {
                // 1.5 സെക്കൻഡ് കഴിഞ്ഞ് ഡാറ്റ റീലോഡ് ചെയ്യുക
                setTimeout(() => {
                    fetchBooks();
                    hideLoadingAlert();
                    alert("🤝 പുസ്തക വിതരണം ഗൂഗിൾ ഷീറ്റിൽ വിജയകരമായി രേഖപ്പെടുത്തി!");
                    
                    // ഫോം ക്ലിയർ ചെയ്യുക
                    document.getElementById("borrower-name").value = "";
                    populateAdminForms();
                }, 1500);
            })
            .catch(error => {
                console.error("Error issuing book:", error);
                hideLoadingAlert();
                alert("⚠️ കണക്ഷൻ പരാജയപ്പെട്ടു! ദയവായി അല്പം കഴിഞ്ഞ് ശ്രമിക്കുക.");
            });
    } else {
        // Mock Mode: Apps Script സജ്ജീകരിച്ചിട്ടില്ലെങ്കിൽ വെബ്‌സൈറ്റിൽ കാണാൻ മാത്രം ലോക്കൽ ആയി അപ്‌ഡേറ്റ് ചെയ്യുക
        setTimeout(() => {
            const newBorrow = {
                title: title,
                name: name,
                date: borrowDate,
                return_date: returnDate
            };
            
            borrows.push(newBorrow);
            
            // UI റിഫ്രഷ് ചെയ്യുക
            refreshUIAfterTransaction();
            hideLoadingAlert();
            
            alert("✅ ലോക്കൽ ആയി വിതരണം ചെയ്ത ലിസ്റ്റിലേക്ക് ചേർത്തു!\n(ഇത് തത്സമയം ഗൂഗിൾ ഷീറ്റിലും അപ്‌ഡേറ്റ് ചെയ്യാൻ script.js ഫയലിൽ Apps Script വെബ് ലിങ്ക് ചേർക്കേണ്ടതുണ്ട്).");
            
            document.getElementById("borrower-name").value = "";
            populateAdminForms();
        }, 800);
    }
}

// ലൈവ് പുസ്തകം തിരികെ സ്വീകരിക്കൽ സർവീസ്
function returnBookOnline(title) {
    if (!confirm(`"${title}" തിരികെ ലൈബ്രറിയിൽ ലഭിച്ചതായി രേഖപ്പെടുത്തണമെന്നുറപ്പാണോ?`)) return;
    
    showLoadingAlert("തിരികെ സ്വീകരിക്കുന്നു...");
    
    if (APPS_SCRIPT_URL && APPS_SCRIPT_URL.trim() !== "") {
        const fetchUrl = `${APPS_SCRIPT_URL.trim()}?action=return&title=${encodeURIComponent(title)}`;
        
        fetch(fetchUrl, { mode: 'no-cors' })
            .then(() => {
                setTimeout(() => {
                    fetchBooks();
                    hideLoadingAlert();
                    alert("↩️ പുസ്തകം തിരികെ ലഭിച്ചത് ഗൂഗിൾ ഷീറ്റിൽ അപ്‌ഡേറ്റ് ചെയ്തു!");
                    
                    if (activeAdminTab === "return") {
                        // റീ-റെൻഡർ
                        setTimeout(renderAdminReturnList, 300);
                    }
                }, 1500);
            })
            .catch(error => {
                console.error("Error returning book:", error);
                hideLoadingAlert();
                alert("⚠️ കണക്ഷൻ പരാജയപ്പെട്ടു! ദയവായി അല്പം കഴിഞ്ഞ് ശ്രമിക്കുക.");
            });
    } else {
        // Mock Mode: ലോക്കൽ ആയി ഒഴിവാക്കുക
        setTimeout(() => {
            borrows = borrows.filter(b => {
                const bTitle = b.title || b.book || b.പുസ്തകം || b.Book || "";
                return bTitle.toString().toLowerCase().trim() !== title.toLowerCase().trim();
            });
            
            // UI റിഫ്രഷ് ചെയ്യുക
            refreshUIAfterTransaction();
            hideLoadingAlert();
            
            alert("↩️ ലിസ്റ്റിൽ നിന്നും ഒഴിവാക്കി!\n(ഗൂഗിൾ ഷീറ്റിലും ഇത് തത്സമയം അപ്‌ഡേറ്റ് ചെയ്യാൻ script.js ഫയലിൽ Apps Script വെബ് ലിങ്ക് ചേർക്കേണ്ടതുണ്ട്).");
            
            if (activeAdminTab === "return") {
                renderAdminReturnList();
            } else {
                populateAdminForms();
            }
        }, 800);
    }
}

// ലോക്കൽ ഇടപാടുകൾ നടക്കുമ്പോൾ യുഐ റിഫ്രഷ് ചെയ്യുക
function refreshUIAfterTransaction() {
    renderCategories();
    if (activeCategory !== "") {
        selectCategory(activeCategory);
    }
    if (currentView === "borrow") {
        renderBorrowList();
    }
}

// ലോഡിംഗ് അലേർട്ടുകൾ
let loadingOverlay = null;

function showLoadingAlert(message) {
    loadingOverlay = document.createElement("div");
    loadingOverlay.style.position = "fixed";
    loadingOverlay.style.top = "0";
    loadingOverlay.style.left = "0";
    loadingOverlay.style.width = "100%";
    loadingOverlay.style.height = "100%";
    loadingOverlay.style.background = "rgba(2, 17, 10, 0.85)";
    loadingOverlay.style.zIndex = "200";
    loadingOverlay.style.display = "flex";
    loadingOverlay.style.flexDirection = "column";
    loadingOverlay.style.justifyContent = "center";
    loadingOverlay.style.alignItems = "center";
    loadingOverlay.style.color = "#ffd700";
    loadingOverlay.style.fontFamily = "'Noto Serif Malayalam', sans-serif";
    loadingOverlay.style.fontSize = "16px";
    loadingOverlay.style.gap = "15px";
    
    const spinner = document.createElement("div");
    spinner.className = "spinner";
    loadingOverlay.appendChild(spinner);
    
    const textNode = document.createElement("p");
    textNode.textContent = message;
    loadingOverlay.appendChild(textNode);
    
    document.body.appendChild(loadingOverlay);
}

function hideLoadingAlert() {
    if (loadingOverlay && loadingOverlay.parentElement) {
        loadingOverlay.parentElement.removeChild(loadingOverlay);
    }
    loadingOverlay = null;
}