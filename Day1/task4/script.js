const API_URL = 'https://crud-api-5f45.onrender.com';
let token = localStorage.getItem('token');

// DOM Elements
const authBox = document.getElementById('auth-box');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const dashboard = document.getElementById('dashboard');
const userList = document.getElementById('user-list');
const modal = document.getElementById('user-modal');
const deleteModal = document.getElementById('delete-modal');


// Check login on load
if (token) showDashboard();


// ================= AUTH FUNCTIONS =================

// Toggle Login / Signup
function toggleAuth() {
    loginForm.classList.toggle('hidden');
    signupForm.classList.toggle('hidden');
}

// Signup
signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        name: document.getElementById('signup-name').value,
        email: document.getElementById('signup-email').value,
        password: document.getElementById('signup-password').value
    };

    try {
        await fetch(`${API_URL}/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        alert('Signup successful! Please login.');
        toggleAuth();

    } catch (error) {
        alert('Signup failed');
    }
});


// Login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        email: document.getElementById('login-email').value,
        password: document.getElementById('login-password').value
    };

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await res.json();

        if (result.token) {
            localStorage.setItem('token', result.token);
            token = result.token;
            showDashboard();
        } else {
            alert('Login failed');
        }

    } catch (error) {
        alert('Login failed');
    }
});


function logout() {
    localStorage.removeItem('token');
    location.reload();
}


// ================= DASHBOARD =================

function showDashboard() {
    authBox.classList.add('hidden');
    dashboard.classList.remove('hidden');
    fetchUsers();
}


// ================= FETCH USERS =================

async function fetchUsers() {
    try {
        const res = await fetch(`${API_URL}/dashboard/users`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const users = await res.json();

        userList.innerHTML = '';

        users.forEach(user => {

            const userId = user._id || user.id;
            userList.innerHTML += `
                <tr>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.department}</td>
                    <td>
                        <button onclick="editUser('${userId}', '${user.name}', '${user.email}', '${user.department}')" 
                            style="width:auto; background:#ffc107; color:black;">
                            Edit
                        </button>

                        <button onclick="openDeleteModal('${userId}')" 
                            style="width:auto; background:#dc3545;">
                            Delete
                        </button>
                    </td>
                </tr>
            `;
        });

    } catch (error) {
        console.error(error);
    }
}


// ================= ADD USER =================

async function addUser(data) {
    await fetch(`${API_URL}/dashboard/user`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
}


// ================= UPDATE USER =================

async function updateUser(id, data) {
    await fetch(`${API_URL}/dashboard/user/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });
}


// ================= FORM SUBMIT =================

document.getElementById('user-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('edit-id').value;

    const data = {
        name: document.getElementById('user-name').value,
        email: document.getElementById('user-email').value,
        department: document.getElementById('user-dept').value
    };

    try {
        if (id) {
            await updateUser(id, data);
        } else {
            await addUser(data);
        }

        closeModal();
        fetchUsers(); // refresh list

    } catch (error) {
        console.error(error);
        alert('Operation failed');
    }
});


// ================= DELETE USER =================

function openDeleteModal(id) {
    userToDelete = id;
    deleteModal.classList.remove('hidden');
}

function closeDeleteModal() {
    userToDelete = null;
    deleteModal.classList.add('hidden');
}

// The "Confirm" button inside your popup
document.getElementById('confirm-delete-btn').addEventListener('click', async () => {
    if (!userToDelete || userToDelete === "undefined") return;

    try {
        const res = await fetch(`${API_URL}/dashboard/user/${userToDelete}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            closeDeleteModal();
            fetchUsers();
        } else {
            alert("Delete failed on server.");
        }
    } catch (error) {
        console.error(error);
    }
});

// ================= MODAL =================

function showAddModal() {
    document.getElementById('modal-title').innerText = 'Add User';
    document.getElementById('edit-id').value = '';
    document.getElementById('user-form').reset();
    modal.classList.remove('hidden');
}


function editUser(id, name, email, dept) {
    document.getElementById('modal-title').innerText = 'Edit User';
    document.getElementById('edit-id').value = id;
    document.getElementById('user-name').value = name;
    document.getElementById('user-email').value = email;
    document.getElementById('user-dept').value = dept;
    modal.classList.remove('hidden');
}


function closeModal() {
    modal.classList.add('hidden');
}

