// =============================================
// API Configuration
// =============================================
const API_BASE_URL = 'http://localhost:3000';

// =============================================
// API Functions - Posts
// =============================================
async function fetchAllPosts() {
    const response = await fetch(`${API_BASE_URL}/posts`);
    return response.json();
}

async function fetchPostById(id) {
    const response = await fetch(`${API_BASE_URL}/posts/${id}`);
    return response.json();
}

async function createPost(postData) {
    // Lấy tất cả posts để tính maxId (bao gồm cả đã xoá)
    const posts = await fetchAllPosts();

    // Tính maxId từ tất cả posts hiện có
    let maxId = 0;
    for (const post of posts) {
        const id = parseInt(post.id);
        if (!isNaN(id) && id > maxId) {
            maxId = id;
        }
    }

    // ID mới = maxId + 1, lưu dưới dạng chuỗi
    const newId = String(maxId + 1);
    console.log('Creating post with new ID:', newId, '(maxId was:', maxId, ')');

    const response = await fetch(`${API_BASE_URL}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            id: newId,
            title: postData.title,
            body: postData.body,
            isDeleted: false
        })
    });
    return response.json();
}

async function updatePost(id, postData) {
    const response = await fetch(`${API_BASE_URL}/posts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            title: postData.title,
            body: postData.body
        })
    });
    return response.json();
}

// Xoá mềm - PATCH isDeleted: true
async function softDeletePost(id) {
    const response = await fetch(`${API_BASE_URL}/posts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDeleted: true })
    });
    return response.json();
}

// Khôi phục post
async function restorePost(id) {
    const response = await fetch(`${API_BASE_URL}/posts/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDeleted: false })
    });
    return response.json();
}

// Xoá vĩnh viễn
async function permanentDeletePost(id) {
    await fetch(`${API_BASE_URL}/posts/${id}`, { method: 'DELETE' });
    // Xoá tất cả comments của post này
    const comments = await fetchCommentsByPostId(id);
    for (const comment of comments) {
        await fetch(`${API_BASE_URL}/comments/${comment.id}`, { method: 'DELETE' });
    }
}

// =============================================
// API Functions - Comments
// =============================================
async function fetchAllComments() {
    const response = await fetch(`${API_BASE_URL}/comments`);
    return response.json();
}

async function fetchCommentsByPostId(postId) {
    const response = await fetch(`${API_BASE_URL}/comments?postId=${postId}`);
    return response.json();
}

async function fetchCommentById(id) {
    const response = await fetch(`${API_BASE_URL}/comments/${id}`);
    return response.json();
}

async function createComment(commentData) {
    // Lấy tất cả comments để tính maxId (bao gồm cả đã xoá)
    const comments = await fetchAllComments();

    // Tính maxId từ tất cả comments hiện có
    let maxId = 0;
    for (const comment of comments) {
        const id = parseInt(comment.id);
        if (!isNaN(id) && id > maxId) {
            maxId = id;
        }
    }

    // ID mới = maxId + 1, lưu dưới dạng chuỗi
    const newId = String(maxId + 1);
    console.log('Creating comment with new ID:', newId, '(maxId was:', maxId, ')');

    const response = await fetch(`${API_BASE_URL}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            id: newId,
            postId: commentData.postId,
            name: commentData.name,
            email: commentData.email,
            body: commentData.body,
            isDeleted: false
        })
    });
    return response.json();
}

async function updateComment(id, commentData) {
    const response = await fetch(`${API_BASE_URL}/comments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: commentData.name,
            email: commentData.email,
            body: commentData.body
        })
    });
    return response.json();
}

// Xoá mềm comment
async function softDeleteComment(id) {
    const response = await fetch(`${API_BASE_URL}/comments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDeleted: true })
    });
    return response.json();
}

// Khôi phục comment
async function restoreComment(id) {
    const response = await fetch(`${API_BASE_URL}/comments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDeleted: false })
    });
    return response.json();
}

// =============================================
// UI Rendering Functions
// =============================================
async function renderPosts(filter = 'all', searchTerm = '') {
    const postsContainer = document.getElementById('postsContainer');
    postsContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    try {
        let posts = await fetchAllPosts();

        // Áp dụng filter
        if (filter === 'active') {
            posts = posts.filter(post => !post.isDeleted);
        } else if (filter === 'deleted') {
            posts = posts.filter(post => post.isDeleted);
        }

        // Áp dụng search
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            posts = posts.filter(post =>
                post.title.toLowerCase().includes(term) ||
                post.body.toLowerCase().includes(term)
            );
        }

        if (posts.length === 0) {
            postsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h3>Không có bài viết nào</h3>
                    <p>Thử thay đổi bộ lọc hoặc tạo bài viết mới</p>
                </div>
            `;
            return;
        }

        postsContainer.innerHTML = posts.map(post => `
            <div class="post-card ${post.isDeleted ? 'deleted' : ''}" data-id="${post.id}">
                <div class="deleted-badge">
                    <i class="fas fa-trash"></i> Đã xoá
                </div>
                <div class="post-header">
                    <div class="post-meta">
                        <span><i class="fas fa-hashtag"></i> ID: ${post.id}</span>
                    </div>
                </div>
                <h3 class="post-title">${escapeHtml(post.title)}</h3>
                <p class="post-body">${escapeHtml(post.body)}</p>
                <div class="post-actions">
                    ${post.isDeleted ? `
                        <button class="btn btn-success btn-sm" onclick="handleRestorePost('${post.id}')">
                            <i class="fas fa-undo"></i> Khôi phục
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="handlePermanentDelete('${post.id}')">
                            <i class="fas fa-trash-alt"></i> Xoá vĩnh viễn
                        </button>
                    ` : `
                        <button class="btn btn-primary btn-sm" onclick="openCommentModal('${post.id}')">
                            <i class="fas fa-comments"></i> Comments
                        </button>
                        <button class="btn btn-warning btn-sm" onclick="handleEditPost('${post.id}')">
                            <i class="fas fa-edit"></i> Sửa
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="handleDeletePost('${post.id}')">
                            <i class="fas fa-trash"></i> Xoá
                        </button>
                    `}
                </div>
            </div>
        `).join('');
    } catch (error) {
        postsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Lỗi kết nối</h3>
                <p>Không thể kết nối đến server. Hãy chắc chắn json-server đang chạy.</p>
            </div>
        `;
    }
}

async function renderComments(postId) {
    const commentsContainer = document.getElementById('commentsContainer');

    try {
        const comments = await fetchCommentsByPostId(postId);

        if (comments.length === 0) {
            commentsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-comment-slash"></i>
                    <h3>Chưa có comment nào</h3>
                    <p>Hãy là người đầu tiên bình luận!</p>
                </div>
            `;
            return;
        }

        commentsContainer.innerHTML = `
            <h4><i class="fas fa-list"></i> ${comments.length} Comments</h4>
            ${comments.map(comment => `
                <div class="comment-card ${comment.isDeleted ? 'deleted' : ''}" data-id="${comment.id}">
                    <div class="comment-header">
                        <div class="comment-info">
                            <div class="comment-name">
                                ${escapeHtml(comment.name)}
                                <span class="comment-deleted-badge">Đã xoá</span>
                            </div>
                            <div class="comment-email">
                                <i class="fas fa-envelope"></i> ${escapeHtml(comment.email)}
                            </div>
                        </div>
                        <div class="comment-meta">
                            <i class="fas fa-hashtag"></i> ID: ${comment.id}
                        </div>
                    </div>
                    <p class="comment-body">${escapeHtml(comment.body)}</p>
                    <div class="comment-actions">
                        ${comment.isDeleted ? `
                            <button class="btn btn-success btn-sm" onclick="handleRestoreComment('${comment.id}', '${postId}')">
                                <i class="fas fa-undo"></i> Khôi phục
                            </button>
                        ` : `
                            <button class="btn btn-warning btn-sm" onclick="handleEditComment('${comment.id}', '${postId}')">
                                <i class="fas fa-edit"></i> Sửa
                            </button>
                            <button class="btn btn-danger btn-sm" onclick="handleDeleteComment('${comment.id}', '${postId}')">
                                <i class="fas fa-trash"></i> Xoá
                            </button>
                        `}
                    </div>
                </div>
            `).join('')}
        `;
    } catch (error) {
        commentsContainer.innerHTML = '<p>Lỗi tải comments</p>';
    }
}

async function updateStats() {
    try {
        const posts = await fetchAllPosts();
        const comments = await fetchAllComments();

        document.getElementById('totalPosts').textContent = posts.filter(p => !p.isDeleted).length;
        document.getElementById('deletedPosts').textContent = posts.filter(p => p.isDeleted).length;
        document.getElementById('totalComments').textContent = comments.filter(c => !c.isDeleted).length;
    } catch (error) {
        console.error('Error updating stats:', error);
    }
}

// =============================================
// Event Handlers - Posts
// =============================================
async function handlePostSubmit(e) {
    e.preventDefault();

    const postId = document.getElementById('postId').value;
    const postData = {
        title: document.getElementById('postTitle').value,
        body: document.getElementById('postBody').value
    };

    console.log('Submitting post:', { postId, postData });

    try {
        if (postId) {
            console.log('Updating post ID:', postId);
            await updatePost(postId, postData);
            showToast('Cập nhật bài viết thành công!', 'success');
        } else {
            console.log('Creating new post');
            await createPost(postData);
            showToast('Tạo bài viết mới thành công!', 'success');
        }

        resetPostForm();
        await renderPosts(getCurrentFilter(), getSearchTerm());
        await updateStats();
    } catch (error) {
        console.error('Error submitting post:', error);
        showToast('Có lỗi xảy ra: ' + error.message, 'error');
    }
}

async function handleEditPost(id) {
    console.log('Editing post ID:', id);
    try {
        const post = await fetchPostById(id);
        console.log('Loaded post data:', post);

        document.getElementById('postId').value = post.id;
        document.getElementById('postTitle').value = post.title;
        document.getElementById('postBody').value = post.body;

        document.getElementById('postSubmitBtn').innerHTML = '<i class="fas fa-save"></i> Cập nhật';
        document.getElementById('postCancelBtn').style.display = 'block';

        document.querySelector('.action-card').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Error loading post:', error);
        showToast('Không thể tải thông tin bài viết!', 'error');
    }
}

async function handleDeletePost(id) {
    if (confirm('Bạn có chắc muốn xoá bài viết này?')) {
        try {
            await softDeletePost(id);
            showToast('Đã xoá bài viết (xoá mềm)', 'info');
            await renderPosts(getCurrentFilter(), getSearchTerm());
            await updateStats();
        } catch (error) {
            showToast('Có lỗi xảy ra!', 'error');
        }
    }
}

async function handleRestorePost(id) {
    try {
        await restorePost(id);
        showToast('Đã khôi phục bài viết!', 'success');
        await renderPosts(getCurrentFilter(), getSearchTerm());
        await updateStats();
    } catch (error) {
        showToast('Có lỗi xảy ra!', 'error');
    }
}

async function handlePermanentDelete(id) {
    if (confirm('Bạn có chắc muốn xoá VĨNH VIỄN bài viết này? Hành động này không thể hoàn tác!')) {
        try {
            await permanentDeletePost(id);
            showToast('Đã xoá vĩnh viễn bài viết!', 'error');
            await renderPosts(getCurrentFilter(), getSearchTerm());
            await updateStats();
        } catch (error) {
            showToast('Có lỗi xảy ra!', 'error');
        }
    }
}

function resetPostForm() {
    document.getElementById('postForm').reset();
    document.getElementById('postId').value = '';
    document.getElementById('postSubmitBtn').innerHTML = '<i class="fas fa-save"></i> Lưu Post';
    document.getElementById('postCancelBtn').style.display = 'none';
}

// =============================================
// Event Handlers - Comments
// =============================================
let currentPostId = null;

async function openCommentModal(postId) {
    currentPostId = postId;
    try {
        const post = await fetchPostById(postId);
        document.getElementById('modalPostTitle').textContent = post.title;
        document.getElementById('commentPostId').value = postId;
        document.getElementById('commentModal').classList.add('active');

        resetCommentForm();
        await renderComments(postId);
    } catch (error) {
        showToast('Không thể mở comments!', 'error');
    }
}

function closeCommentModal() {
    document.getElementById('commentModal').classList.remove('active');
    currentPostId = null;
    resetCommentForm();
}

async function handleCommentSubmit(e) {
    e.preventDefault();

    const commentId = document.getElementById('commentId').value;
    const commentData = {
        postId: document.getElementById('commentPostId').value,
        name: document.getElementById('commentName').value,
        email: document.getElementById('commentEmail').value,
        body: document.getElementById('commentBody').value
    };

    try {
        if (commentId) {
            await updateComment(commentId, commentData);
            showToast('Cập nhật comment thành công!', 'success');
        } else {
            await createComment(commentData);
            showToast('Thêm comment thành công!', 'success');
        }

        resetCommentForm();
        await renderComments(currentPostId);
        await updateStats();
    } catch (error) {
        showToast('Có lỗi xảy ra!', 'error');
    }
}

async function handleEditComment(id, postId) {
    try {
        const comment = await fetchCommentById(id);
        document.getElementById('commentId').value = comment.id;
        document.getElementById('commentName').value = comment.name;
        document.getElementById('commentEmail').value = comment.email;
        document.getElementById('commentBody').value = comment.body;

        document.getElementById('commentSubmitBtn').innerHTML = '<i class="fas fa-save"></i> Cập nhật';
        document.getElementById('commentCancelBtn').style.display = 'block';
    } catch (error) {
        showToast('Không thể tải thông tin comment!', 'error');
    }
}

async function handleDeleteComment(id, postId) {
    if (confirm('Bạn có chắc muốn xoá comment này?')) {
        try {
            await softDeleteComment(id);
            showToast('Đã xoá comment (xoá mềm)', 'info');
            await renderComments(postId);
            await updateStats();
        } catch (error) {
            showToast('Có lỗi xảy ra!', 'error');
        }
    }
}

async function handleRestoreComment(id, postId) {
    try {
        await restoreComment(id);
        showToast('Đã khôi phục comment!', 'success');
        await renderComments(postId);
        await updateStats();
    } catch (error) {
        showToast('Có lỗi xảy ra!', 'error');
    }
}

function resetCommentForm() {
    document.getElementById('commentForm').reset();
    document.getElementById('commentId').value = '';
    document.getElementById('commentSubmitBtn').innerHTML = '<i class="fas fa-plus"></i> Thêm Comment';
    document.getElementById('commentCancelBtn').style.display = 'none';
}

// =============================================
// Utility Functions
// =============================================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getCurrentFilter() {
    const checked = document.querySelector('input[name="filterPosts"]:checked');
    return checked ? checked.value : 'all';
}

function getSearchTerm() {
    return document.getElementById('searchPosts').value;
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const icon = toast.querySelector('.toast-icon');
    const messageEl = toast.querySelector('.toast-message');

    toast.className = 'toast';

    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-times-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };

    icon.className = 'toast-icon ' + icons[type];
    messageEl.textContent = message;
    toast.classList.add(type, 'show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// =============================================
// Event Listeners Setup
// =============================================
document.addEventListener('DOMContentLoaded', async function () {
    // Render initial content
    await renderPosts();
    await updateStats();

    // Post form submit
    document.getElementById('postForm').addEventListener('submit', handlePostSubmit);

    // Post cancel button
    document.getElementById('postCancelBtn').addEventListener('click', resetPostForm);

    // Comment form submit
    document.getElementById('commentForm').addEventListener('submit', handleCommentSubmit);

    // Comment cancel button
    document.getElementById('commentCancelBtn').addEventListener('click', resetCommentForm);

    // Filter change
    document.querySelectorAll('input[name="filterPosts"]').forEach(radio => {
        radio.addEventListener('change', function () {
            renderPosts(this.value, getSearchTerm());
        });
    });

    // Search input
    let searchTimeout;
    document.getElementById('searchPosts').addEventListener('input', function () {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            renderPosts(getCurrentFilter(), this.value);
        }, 300);
    });

    // Close modal when clicking outside
    document.getElementById('commentModal').addEventListener('click', function (e) {
        if (e.target === this) {
            closeCommentModal();
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            closeCommentModal();
        }
    });
});
