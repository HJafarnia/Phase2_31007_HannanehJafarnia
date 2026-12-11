document.addEventListener("DOMContentLoaded", function() {
    
    // ================= 1. کدهای صفحه ورود (login.html) =================
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function(event) {
            event.preventDefault();
            const emailInput = document.getElementById("email").value.trim();
            const passwordInput = document.getElementById("password").value.trim();
            const messageBox = document.getElementById("loginMessage");
            
            fetch("https://hjafarnia.github.io/Phase2_web/data.json")
                .then(response => response.json())
                .then(data => {
                    let user = data.users.find(u => u.email === emailInput && u.password === passwordInput);
                    if (!user) {
                        const newUsers = JSON.parse(localStorage.getItem("newRegisteredUsers")) || [];
                        user = newUsers.find(u => u.email === emailInput && u.password === passwordInput);
                    }

                    if (user) {
                        messageBox.innerHTML = `<div class="alert alert-success">ورود موفقیت‌آمیز بود! خوش آمدید</div>`;
                        localStorage.setItem("loggedInUser", JSON.stringify(user));
                        setTimeout(() => { window.location.href = "dashboard.html"; }, 1000);
                    } else {
                        messageBox.innerHTML = `<div class="alert alert-danger">ایمیل یا رمز عبور اشتباه است!</div>`;
                    }
                });
        });
    }

    // ================= 2. کدهای صفحه ثبت‌نام (register.html) =================
    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", function(event) {
            event.preventDefault();
            const fullName = document.getElementById("fullName").value.trim();
            const email = document.getElementById("regEmail").value.trim();
            const password = document.getElementById("regPassword").value.trim();
            const messageBox = document.getElementById("registerMessage");

            let newUsers = JSON.parse(localStorage.getItem("newRegisteredUsers")) || [];

            if (newUsers.find(u => u.email === email)) {
                messageBox.innerHTML = `<div class="alert alert-danger">این ایمیل قبلاً ثبت شده است!</div>`;
                return;
            }

            const newUser = {
                id: newUsers.length > 0 ? newUsers[newUsers.length - 1].id + 1 : 5,
                fullName: fullName,
                email: email,
                password: password,
                role: "researcher"
            };

            newUsers.push(newUser);
            localStorage.setItem("newRegisteredUsers", JSON.stringify(newUsers));

            messageBox.innerHTML = `<div class="alert alert-success">ثبت‌نام با موفقیت انجام شد! در حال انتقال...</div>`;
            setTimeout(() => { window.location.href = "login.html"; }, 1500);
        });
    }

    // ================= 3. کدهای داشبورد (dashboard.html) =================
    const welcomeMessage = document.getElementById("welcomeMessage");
    if (welcomeMessage) {
        const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
        if (!loggedInUser) {
            window.location.href = "login.html";
            return;
        }
        
        welcomeMessage.innerText = "سلام، کاربر گرامی خوش آمدید!";

        fetch("https://hjafarnia.github.io/Phase2_web/data.json")
            .then(response => response.json())
            .then(data => {
                const userReadingList = data.readingLists.filter(item => item.userId === loggedInUser.id);
                let toReadCount = 0;
                let inProgressCount = 0;
                let completedCount = 0;
                
                userReadingList.forEach(item => {
                    if (item.status === "to_read") toReadCount++;
                    if (item.status === "in_progress") inProgressCount++;
                    if (item.status === "completed") completedCount++;
                });

                if(document.getElementById("statToRead")) {
                    document.getElementById("statToRead").innerText = toReadCount;
                    document.getElementById("statInProgress").innerText = inProgressCount;
                    document.getElementById("statCompleted").innerText = completedCount;
                }

                // نمایش مقالات به اشتراک گذاشته شده در داشبورد
                const sharedTableBody = document.getElementById("sharedArticlesTable");
                if (sharedTableBody) {
                    const userShares = data.shares ? data.shares.filter(s => s.ownerId === loggedInUser.id) : [];
                    sharedTableBody.innerHTML = "";
                    if (userShares.length === 0) {
                        sharedTableBody.innerHTML = `<tr><td colspan="3" class="text-center text-muted py-4">هنوز مقاله‌ای را به اشتراک نگذاشته‌اید.</td></tr>`;
                    } else {
                        userShares.forEach(share => {
                            const article = data.articles.find(a => a.id === share.articleId);
                            const receiver = data.users.find(u => u.id === share.receiverId);
                            if (article) {
                                sharedTableBody.innerHTML += `
                                    <tr>
                                        <td class="fw-bold">${article.title}</td>
                                        <td>${receiver ? receiver.fullName : 'کاربر ناشناس'}</td>
                                        <td>${share.sharedAt}</td>
                                    </tr>
                                `;
                            }
                        });
                    }
                }
            });
    }

    // ================= 4. کدهای مقالات (articles.html) =================
    const articlesTable = document.getElementById("articlesTable");
    if (articlesTable) {
        let allArticles = [];
        let allCategories = [];

        function renderArticles(articles) {
            articlesTable.innerHTML = "";
            if (articles.length === 0) {
                articlesTable.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">مقاله‌ای یافت نشد.</td></tr>`;
                return;
            }
            articles.forEach(article => {
                const category = allCategories.find(c => c.id === article.categoryId);
                const authorsString = article.authors ? article.authors.join("، ") : "";
                articlesTable.innerHTML += `
                    <tr>
                        <td class="fw-bold">${article.title}</td>
                        <td>${authorsString}</td>
                        <td>${article.year}</td>
                        <td><span class="badge bg-secondary">${category ? category.name : 'نامشخص'}</span></td>
                        <td><a href="article-details.html?id=${article.id}" class="btn btn-sm btn-outline-info">جزئیات</a></td>
                    </tr>
                `;
            });
        }

        fetch("https://hjafarnia.github.io/Phase2_web/data.json")
            .then(response => response.json())
            .then(data => {
                let savedArticles = JSON.parse(localStorage.getItem("newSavedArticles")) || [];
                allArticles = data.articles.concat(savedArticles);
                allCategories = data.categories;

                const newCategorySelect = document.getElementById("newCategory");
                const filterSelect = document.getElementById("categoryFilter");
                
                allCategories.forEach(cat => {
                    if(newCategorySelect) newCategorySelect.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
                    if(filterSelect) filterSelect.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
                });

                renderArticles(allArticles);

                if(filterSelect) {
                    document.getElementById("searchInput").addEventListener("input", function(e) {
                        filterAndRender(e.target.value.toLowerCase(), filterSelect.value);
                    });
                    filterSelect.addEventListener("change", function(e) {
                        filterAndRender(document.getElementById("searchInput").value.toLowerCase(), e.target.value);
                    });
                }

                function filterAndRender(term, catId) {
                    let filtered = allArticles;
                    if (term) filtered = filtered.filter(a => a.title.toLowerCase().includes(term));
                    if (catId) filtered = filtered.filter(a => a.categoryId == catId);
                    renderArticles(filtered);
                }

                const addArticleForm = document.getElementById("addArticleForm");
                if(addArticleForm) {
                    addArticleForm.addEventListener("submit", function(e) {
                        e.preventDefault();
                        const newArticle = {
                            id: Date.now(),
                            title: document.getElementById("newTitle").value,
                            authors: document.getElementById("newAuthors").value.split(",").map(s => s.trim()),
                            year: document.getElementById("newYear").value,
                            doi: document.getElementById("newDoi").value,
                            categoryId: parseInt(document.getElementById("newCategory").value),
                            abstract: document.getElementById("newAbstract").value,
                            file: document.getElementById("newFile").files[0] ? document.getElementById("newFile").files[0].name : "",
                            link: document.getElementById("newLink").value,
                            ownerId: JSON.parse(localStorage.getItem("loggedInUser")).id
                        };
                        allArticles.unshift(newArticle);
                        let savedArticlesToSave = JSON.parse(localStorage.getItem("newSavedArticles")) || [];
                        savedArticlesToSave.push(newArticle);
                        localStorage.setItem("newSavedArticles", JSON.stringify(savedArticlesToSave));
                        
                        renderArticles(allArticles);
                        const modal = bootstrap.Modal.getInstance(document.getElementById('addArticleModal'));
                        modal.hide();
                        this.reset();
                        alert("مقاله با موفقیت ثبت شد (شبیه‌سازی)");
                    });
                }
            });
    }

    // ================= 5. کدهای جزئیات مقاله (article-details.html) =================
    const articleTitle = document.getElementById("articleTitle");
    if (articleTitle) {
        const urlParams = new URLSearchParams(window.location.search);
        const articleId = parseInt(urlParams.get('id'));

        if (!articleId) {
            articleTitle.innerText = "مقاله‌ای انتخاب نشده است.";
        } else {
            fetch("https://hjafarnia.github.io/Phase2_web/data.json")
                .then(response => response.json())
                .then(data => {
                    let article = data.articles.find(a => a.id === articleId);
                    if (!article) {
                        const newSavedArticles = JSON.parse(localStorage.getItem("newSavedArticles")) || [];
                        article = newSavedArticles.find(a => a.id === articleId);
                    }
                    
                    if (!article) {
                        articleTitle.innerText = "مقاله پیدا نشد.";
                        return;
                    }

                    const category = data.categories.find(c => c.id === article.categoryId);

                    articleTitle.innerText = article.title;
                    document.getElementById("articleAuthors").innerText = article.authors ? article.authors.join("، ") : "";
                    document.getElementById("articleYear").innerText = article.year;
                    document.getElementById("articleDoi").innerText = article.doi;
                    document.getElementById("articleCategory").innerText = category ? category.name : "نامشخص";
                    document.getElementById("articleAbstract").innerText = article.abstract;
                    // بررسی دسترسی برای نوشتن خلاصه (BR-17)
const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
let canWriteSummary = false;

if (loggedInUser) {
    if (article.ownerId === loggedInUser.id) {
        canWriteSummary = true;
    } else {
        const userReadingList = data.readingLists || [];
        const isInReadingList = userReadingList.some(item => item.userId === loggedInUser.id && item.articleId === article.id);
        if (isInReadingList) {
            canWriteSummary = true;
        }
    }
}
// بررسی وضعیت دکمه افزودن به فهرست مطالعه
const addToReadingListBtn = document.getElementById("addToReadingListBtn");
if (addToReadingListBtn && loggedInUser) {
    const userReadingList = data.readingLists || [];
    const isAlreadyInList = userReadingList.some(item => item.userId === loggedInUser.id && item.articleId === article.id);
    
    if (isAlreadyInList) {
        addToReadingListBtn.innerText = "✓ در فهرست مطالعه شما وجود دارد";
        addToReadingListBtn.classList.remove("btn-success");
        addToReadingListBtn.classList.add("btn-secondary");
        addToReadingListBtn.disabled = true;
    }
}
const summaryTextarea = document.getElementById("summaryText");
const saveSummaryBtn = document.querySelector("button[onclick*='خلاصه']");

if (!canWriteSummary && summaryTextarea) {
    summaryTextarea.disabled = true;
    summaryTextarea.placeholder = "شما مجاز به نوشتن خلاصه برای این مقاله نیستید (ابتدا مقاله را به فهرست مطالعه اضافه کنید).";
    summaryTextarea.classList.add("bg-light");
    
    if (saveSummaryBtn) {
        saveSummaryBtn.disabled = true;
    }
}

                    const commentsList = document.getElementById("commentsList");
                    const articleComments = data.comments ? data.comments.filter(c => c.articleId === articleId) : [];
                    
                    if (articleComments.length === 0) {
                        commentsList.innerHTML = "<p class='text-muted'>هنوز نظری برای این مقاله ثبت نشده است.</p>";
                    } else {
                        commentsList.innerHTML = "";
                       articleComments.forEach(comment => {
    const user = data.users.find(u => u.id === comment.userId);
    const userName = user ? user.fullName : "کاربر ناشناس";
    
    // چک میکنیم که آیا کاربری که لاگین کرده، صاحب این نظر است یا خیر
    const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
    const isMyComment = loggedInUser && loggedInUser.id === comment.userId;

    // اگر نظر مال خودش بود، دکمه حذف نمایش داده میشه
   let deleteBtn = "";
if (isMyComment) {
    deleteBtn = `<button class="btn btn-sm btn-outline-danger" onclick="deleteMyComment(${comment.id})">حذف نظر</button>`;
}

commentsList.innerHTML += `
    <div class="comment-box d-flex justify-content-between align-items-center">
        <div>
            <strong class="text-primary">${userName}</strong>
            <p class="mb-0 mt-1">${comment.content}</p>
        </div>
        ${deleteBtn}
    </div>
`;
});
                    }

                    document.getElementById("submitCommentBtn").addEventListener("click", function() {
                        const newComment = document.getElementById("newCommentText").value;
                        if (newComment.trim() !== "") {
                            const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
                            const userName = loggedInUser ? loggedInUser.fullName : "کاربر";
                            
                            commentsList.innerHTML += `
                                <div class="comment-box border border-primary">
                                    <strong class="text-primary">${userName} (نظر جدید)</strong>
                                    <p class="mb-0 mt-1">${newComment}</p>
                                </div>
                            `;
                            document.getElementById("newCommentText").value = "";
                            alert("نظر شما با موفقیت ثبت شد (شبیه‌سازی)");
                        }
                    });
                });
        }
    }

   // ================= 6. کدهای پنل ادمین (admin-panel.html و admin-users.html) =================
const usersTable = document.getElementById("usersTable");
const totalUsers = document.getElementById("totalUsers");

// اگر در یکی از صفحات پنل ادمین هستیم
if (usersTable || totalUsers) {
    fetch("https://hjafarnia.github.io/Phase2_web/data.json")
        .then(response => response.json())
        .then(data => {
            const newUsers = JSON.parse(localStorage.getItem("newRegisteredUsers")) || [];
            const allUsers = data.users.concat(newUsers);

          // 1. پر کردن جدول کاربران (فقط برای صفحه admin-users.html)
if (usersTable) {
    function renderUserTable(usersToRender) {
        usersTable.innerHTML = "";
        if (usersToRender.length === 0) {
            usersTable.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">کاربری با این مشخصات یافت نشد.</td></tr>`;
            return;
        }
        usersToRender.forEach(user => {
            let roleBadge = user.role === 'admin' ? '<span class="badge bg-danger">ادمین</span>' : '<span class="badge bg-info text-dark">پژوهشگر</span>';
            usersTable.innerHTML += `
                <tr>
                    <td>${user.id}</td>
                    <td class="fw-bold">${user.fullName}</td>
                    <td>${user.email}</td>
                    <td>${roleBadge}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteUser(${user.id})">حذف</button>
                    </td>
                </tr>
            `;
        });
    }

    // نمایش اولیه همه کاربران
    renderUserTable(allUsers);

    // کدهای مربوط به جستجو
    const searchInput = document.getElementById("userSearchInput");
    if (searchInput) {
        searchInput.addEventListener("input", function(e) {
            const searchTerm = e.target.value.toLowerCase().trim();
            // فیلتر کردن بر اساس نام یا ایمیل
            const filteredUsers = allUsers.filter(user => 
                user.fullName.toLowerCase().includes(searchTerm) || 
                user.email.toLowerCase().includes(searchTerm)
            );
            renderUserTable(filteredUsers);
        });
    }
}

            // 2. پر کردن آمار و گزارش‌ها (فقط برای صفحه admin-panel.html)
            if (totalUsers) {
                totalUsers.innerText = allUsers.length;
                document.getElementById("totalArticles").innerText = data.articles.length;
                document.getElementById("totalComments").innerText = data.comments ? data.comments.length : 0;

                // گزارش کاربران فعال
                const activeUsersList = document.getElementById("activeUsersReport");
                if (activeUsersList) {
                    const userArticleCounts = data.users.map(user => {
                        const count = data.articles.filter(a => a.ownerId === user.id).length;
                        return { name: user.fullName, count: count };
                    });
                    userArticleCounts.sort((a, b) => b.count - a.count);
                    const topUsers = userArticleCounts.slice(0, 5);

                    activeUsersList.innerHTML = "";
                    topUsers.forEach((u, index) => {
                        activeUsersList.innerHTML += `
                            <li class="list-group-item d-flex justify-content-between align-items-center">
                                <span>${index + 1}. ${u.name}</span>
                                <span class="badge bg-primary rounded-pill">${u.count} مقاله</span>
                            </li>
                        `;
                    });
                }

                // گزارش دسته‌بندی‌ها
                const categoriesDiv = document.getElementById("categoriesReport");
                if (categoriesDiv) {
                    categoriesDiv.innerHTML = "";
                    const totalArticles = data.articles.length;
                    
                    data.categories.forEach(cat => {
                        const catArticleCount = data.articles.filter(a => a.categoryId === cat.id).length;
                        const percentage = totalArticles > 0 ? Math.round((catArticleCount / totalArticles) * 100) : 0;
                        
                        categoriesDiv.innerHTML += `
                            <div class="mb-3">
                                <div class="d-flex justify-content-between mb-1">
                                    <span class="fw-bold">${cat.name}</span>
                                    <span class="text-muted">${catArticleCount} مقاله (${percentage}%)</span>
                                </div>
                                <div class="progress" style="height: 10px;">
                                    <div class="progress-bar bg-success" role="progressbar" style="width: ${percentage}%"></div>
                                </div>
                            </div>
                        `;
                    });
                  // 3. گزارش اشتراک‌گذاری‌ها
if (document.getElementById("totalSharesCount")) {
    const totalShares = data.shares ? data.shares.length : 0;
    document.getElementById("totalSharesCount").innerText = totalShares;
    
    if (data.shares && data.shares.length > 0) {
        const shareCounts = {};
        data.shares.forEach(s => {
            shareCounts[s.articleId] = (shareCounts[s.articleId] || 0) + 1;
        });
        let maxShareId = null;
        let maxShareCount = 0;
        for (const id in shareCounts) {
            if (shareCounts[id] > maxShareCount) {
                maxShareCount = shareCounts[id];
                maxShareId = id;
            }
        }
        const topSharedArticle = data.articles.find(a => a.id == maxShareId);
        if (topSharedArticle) {
            document.getElementById("topSharedArticle").innerText = `${topSharedArticle.title} (${maxShareCount} بار)`;
        }
    }
}

// 4. گزارش نظرات و بازخوردها (مدیریت نظرات)
if (document.getElementById("totalCommentsCount")) {
    const totalComments = data.comments ? data.comments.length : 0;
    document.getElementById("totalCommentsCount").innerText = totalComments;
    
    const commentsManagementList = document.getElementById("commentsManagementList");
    const searchInputAdmin = document.getElementById("adminCommentSearch");
    
    if (commentsManagementList) {
        // تابع برای نمایش نظرات (با فیلتر)
        function renderAdminComments(searchTerm = "") {
            commentsManagementList.innerHTML = "";
            if (data.comments && data.comments.length > 0) {
                
                // فیلتر کردن نظرات بر اساس متن نظر یا نام کاربر
                const filteredComments = data.comments.filter(comment => {
                    const user = data.users.find(u => u.id === comment.userId);
                    const userName = user ? user.fullName : 'کاربر ناشناس';
                    return comment.content.includes(searchTerm) || userName.includes(searchTerm);
                }).slice(-10).reverse(); // نمایش ۱۰ نظر آخر فیلتر شده

                if (filteredComments.length === 0) {
                    commentsManagementList.innerHTML = "<li class='text-muted text-center py-2'>نظری با این مشخصات یافت نشد.</li>";
                    return;
                }

                filteredComments.forEach(comment => {
                    const article = data.articles.find(a => a.id === comment.articleId);
                    const user = data.users.find(u => u.id === comment.userId);
                    const articleTitle = article ? article.title : 'مقاله نامشخص';
                    const userName = user ? user.fullName : 'کاربر ناشناس';
                    
                    commentsManagementList.innerHTML += `
                        <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                            <div class="text-truncate" style="max-width: 70%;">
                                <small class="text-primary fw-bold">${userName}</small> روی 
                                <small class="text-muted">${articleTitle}</small>
                                <br>
                                <small class="text-dark">"${comment.content}"</small>
                            </div>
                            <div class="d-flex gap-1">
                                <button class="btn btn-sm btn-outline-info" onclick="alert('متن کامل نظر: ${comment.content}')">مشاهده</button>
                                <button class="btn btn-sm btn-outline-danger" onclick="deleteAdminComment(${comment.id})">حذف</button>
                            </div>
                        </li>
                    `;
                });
            } else {
                commentsManagementList.innerHTML = "<li class='text-muted text-center py-2'>نظری ثبت نشده است.</li>";
            }
        }

        // اجرای اولیه (نمایش همه)
        renderAdminComments();

        // گوش دادن به کادر جستجو
        if (searchInputAdmin) {
            searchInputAdmin.addEventListener("input", function(e) {
                renderAdminComments(e.target.value.trim());
            });
        }
    }
}
// 5. گزارش وضعیت مطالعه
if (document.getElementById("statusToReadCount")) {
    let toReadCount = 0;
    let inProgressCount = 0;
    let completedCount = 0;
    
    if (data.readingLists) {
        data.readingLists.forEach(item => {
            if (item.status === "to_read") toReadCount++;
            if (item.status === "in_progress") inProgressCount++;
            if (item.status === "completed") completedCount++;
        });
    }
    
    document.getElementById("statusToReadCount").innerText = toReadCount;
    document.getElementById("statusInProgressCount").innerText = inProgressCount;
    document.getElementById("statusCompletedCount").innerText = completedCount;
}  
                }
            }
        });
}


    // ================= 7. کدهای صفحه مدیریت دسته‌بندی‌ها (admin-categories.html) =================
    const categoriesListAdmin = document.getElementById("categoriesList");
    if (categoriesListAdmin) {
        fetch("https://hjafarnia.github.io/Phase2_web/data.json")
            .then(res => res.json())
            .then(data => {
                categoriesListAdmin.innerHTML = "";
                data.categories.forEach(cat => {
                    categoriesListAdmin.innerHTML += `
                        <li class="list-group-item d-flex justify-content-between align-items-center">
                            <div>
                                <h6 class="mb-0 fw-bold">${cat.name}</h6>
                                <small class="text-muted">${cat.description}</small>
                            </div>
                            <div>
                                <button class="btn btn-sm btn-outline-primary ms-1" onclick="alert('ویرایش دسته‌بندی: ${cat.name} (شبیه‌سازی)')">ویرایش</button>
                                <button class="btn btn-sm btn-outline-danger" onclick="alert('حذف دسته‌بندی شبیه‌سازی شد')">حذف</button>
                            </div>
                        </li>
                    `;
                });
            });
    }

    // ================= 8. کدهای صفحه فهرست مطالعه (reading-list.html) =================
    const readingTableBody = document.getElementById("readingListTable");
    if (readingTableBody) {
        const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
        if (!loggedInUser) window.location.href = "login.html";

        fetch("https://hjafarnia.github.io/Phase2_web/data.json")
            .then(res => res.json())
            .then(data => {
                const userReadingList = data.readingLists.filter(item => item.userId === loggedInUser.id);
                readingTableBody.innerHTML = "";
                
                if (userReadingList.length === 0) {
                    readingTableBody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">هنوز مقاله‌ای به فهرست مطالعه خود اضافه نکرده‌اید.</td></tr>`;
                }

                userReadingList.forEach(item => {
                    const article = data.articles.find(a => a.id === item.articleId);
                    if(!article) return;
                    const category = data.categories.find(c => c.id === article.categoryId);
                    
                    let statusBadge = "";
                    if (item.status === "to_read") statusBadge = `<span class="badge bg-primary">در صف مطالعه</span>`;
                    if (item.status === "in_progress") statusBadge = `<span class="badge bg-warning text-dark">در حال مطالعه</span>`;
                    if (item.status === "completed") statusBadge = `<span class="badge bg-success">تمام‌شده</span>`;

                    readingTableBody.innerHTML += `
                        <tr>
                            <td class="fw-bold">${article.title}</td>
                            <td>${category ? category.name : 'نامشخص'}</td>
                            <td>${statusBadge}</td>
                            <td>
                                <a href="article-details.html?id=${article.id}" class="btn btn-sm btn-outline-primary">مشاهده</a>
                                <button class="btn btn-sm btn-outline-success" onclick="shareArticle(${article.id})">اشتراک‌گذاری</button>
                            </td>
                        </tr>
                    `;
                });
            });
    }

    // ================= 9. کدهای صفحه مقالات من (my-articles.html) =================
    const myArticlesTableNew = document.getElementById("myArticlesTable");
    if (myArticlesTableNew) {
        const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
        if (!loggedInUser) window.location.href = "login.html";

        fetch("https://hjafarnia.github.io/Phase2_web/data.json")
            .then(res => res.json())
            .then(data => {
                const savedArticles = JSON.parse(localStorage.getItem("newSavedArticles")) || [];
                const myArticles = savedArticles.filter(a => a.ownerId === loggedInUser.id);
                
                myArticlesTableNew.innerHTML = "";
                if (myArticles.length === 0) {
                    myArticlesTableNew.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">هنوز مقاله‌ای ثبت نکرده‌اید.</td></tr>`;
                } else {
                    myArticles.forEach(article => {
                        const category = data.categories.find(c => c.id === article.categoryId);
                        myArticlesTableNew.innerHTML += `
                            <tr>
                                <td class="fw-bold">${article.title}</td>
                                <td><span class="badge bg-secondary">${category ? category.name : 'نامشخص'}</span></td>
                                <td>${article.year}</td>
                                <td>
                                    <a href="article-details.html?id=${article.id}" class="btn btn-sm btn-outline-info">مشاهده</a>
                                    <button class="btn btn-sm btn-outline-warning" onclick="alert('ویرایش مقاله (شبیه‌سازی)')">ویرایش</button>
                                    <button class="btn btn-sm btn-outline-danger" onclick="deleteMyArticle(${article.id})">حذف</button>
                                </td>
                            </tr>
                        `;
                    });
                }
            });
    }

    // ================= 10. کدهای صفحه مقالات اشتراکی (shared-articles.html) =================
    const sharedArticlesList = document.getElementById("sharedArticlesList");
    if (sharedArticlesList) {
        const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
        if (!loggedInUser) window.location.href = "login.html";

        fetch("https://hjafarnia.github.io/Phase2_web/data.json")
            .then(res => res.json())
            .then(data => {
                const receivedShares = data.shares ? data.shares.filter(s => s.receiverId === loggedInUser.id) : [];
                
                sharedArticlesList.innerHTML = "";
                if (receivedShares.length === 0) {
                    sharedArticlesList.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">هیچ مقاله‌ای برای شما به اشتراک گذاشته نشده است.</td></tr>`;
                } else {
                    receivedShares.forEach(share => {
                        const article = data.articles.find(a => a.id === share.articleId);
                        const owner = data.users.find(u => u.id === share.ownerId);
                        
                        if (article) {
                            sharedArticlesList.innerHTML += `
                                <tr>
                                    <td class="fw-bold">${article.title}</td>
                                    <td>${owner ? owner.fullName : 'کاربر ناشناس'}</td>
                                    <td>${share.sharedAt}</td>
                                    <td>
                                        <a href="article-details.html?id=${article.id}" class="btn btn-sm btn-outline-primary">مشاهده</a>
                                    </td>
                                </tr>
                            `;
                        }
                    });
                }
            });
    }
});

// ================= توابع سراسری =================
window.deleteUser = function(userId) {
    if (!confirm("آیا از حذف این کاربر مطمئن هستید؟")) return;
    let newUsers = JSON.parse(localStorage.getItem("newRegisteredUsers")) || [];
    const filteredUsers = newUsers.filter(u => u.id !== userId);
    localStorage.setItem("newRegisteredUsers", JSON.stringify(filteredUsers));
    window.location.reload();
};

window.deleteMyArticle = function(articleId) {
    if (!confirm("آیا از حذف این مقاله مطمئن هستید؟")) return;
    let savedArticles = JSON.parse(localStorage.getItem("newSavedArticles")) || [];
    const filteredArticles = savedArticles.filter(a => a.id !== articleId);
    localStorage.setItem("newSavedArticles", JSON.stringify(filteredArticles));
    alert("مقاله با موفقیت حذف شد.");
    window.location.reload();
};

window.shareArticle = function(articleId) {
    const receiverEmail = prompt("ایمیل کاربری که می‌خواهید مقاله را با او به اشتراک بگذارید را وارد کنید:");
    if (receiverEmail) {
        alert(`مقاله با موفقیت برای ${receiverEmail} ارسال شد (شبیه‌سازی).`);
    }
};
// ================= تابع حذف نظر توسط خود کاربر (شبیه‌سازی) =================
window.deleteMyComment = function(commentId) {
    if (!confirm("آیا از حذف نظر خود مطمئن هستید؟")) return;
    
    // شبیه‌سازی حذف موفق
    alert("نظر شما با موفقیت حذف شد (شبیه‌سازی).");
    
    // در یک پروژه واقعی، اینجا یک درخواست به سرور (Fetch) ارسال میشد
    // و بعد از موفقیت، صفحه رفرش میشد تا نظر از لیست حذف شود.
    // window.location.reload(); 
};
// ================= تابع افزودن به فهرست مطالعه (شبیه‌سازی) =================
window.addToReadingList = function() {
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = parseInt(urlParams.get('id'));
    const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

    if (!loggedInUser) {
        alert("برای افزودن به فهرست مطالعه باید ابتدا وارد شوید.");
        return;
    }

    if (!articleId) {
        alert("خطا: مقاله یافت نشد.");
        return;
    }

    // شبیه‌سازی موفقیت‌آمیز بودن افزودن
    alert("مقاله با موفقیت به فهرست مطالعه شما اضافه شد (شبیه‌سازی).");
    
    // برای اینکه کاربر ببینه چطور شد، دکمه رو غیرفعال می‌کنیم
    const btn = document.getElementById("addToReadingListBtn");
    if (btn) {
        btn.innerText = "✓ در فهرست مطالعه شماست";
        btn.classList.remove("btn-success");
        btn.classList.add("btn-secondary");
        btn.disabled = true;
    }
};