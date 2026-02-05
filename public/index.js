async function login(username, password) {
    try{
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({username, password})
        });

        const data = await response.json();
        
        if (response.ok) {
            //save token in memory (or sessionStorage for page refresh)
            sessionStorage.setItem('authToken', data.token);
            loadUserProfile();
            updateNavbar(true);
            showdashboard(data.user);

            const modalEl = document.getElementById('loginModal');
            const modal = bootstrap.Modal.getInstance(modalEl);
            modal.hide();
        } else{
            alert('Login failed:' + data.error);
        }
    } catch (err){
        alert('Network error');
    }
}

async function register(username, password) {
    try {
        const response = await fetch('http://localhost:3000/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json'},
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            alert('Registration succesful! You can now login.');
        } else {
            alert('Registration failed: ' + data.error);
        }
    } catch (err) {
        alert('Network error');
    
    }
}

//example: fetch admin data 
async function loadAdminDashboard() {
    const res = await fetch ('http://localhost:3000/api/admin/dashboard', {
        headers: getAuthHeader()
    });

        const content = document.getElementById('content');

    if (res.ok){
        const data = await res.json();

        content.innerHTML = `
            <div class="alert alert-danger mt-3">
                <h5>${data.message}</h5>
                <p>${data.data}</p>
            </div>
        `;
    } else {
        content.innerHTML = `
            <div class="alert alert-warning mt-3">
                Access denied!
            </div>
        `;
       }
}

async function loadUserProfile() {
    const res = await fetch('http://localhost:3000/api/profile', {
        headers: getAuthHeader()
    });

    if (!res.ok) return;

    const data = await res.json();
    const user = data.user;

    if (user.role === 'admin') {
        document.getElementById('adminBtn').classList.remove('d-none');
    } else {
        loadUserContent();
    }
}

async function loadUserContent() {
    const res = await fetch('http://localhost:3000/api/user/content', {
        headers: getAuthHeader()
    });
    const data = await res.json();
    document.getElementById('content').innerText = data.message;
}


function getAuthHeader(){
    const token = sessionStorage.getItem('authToken');
    return token ? { Authorization: `Bearer ${token}`} : {};
}

function showdashboard(user) {
    alert(`Successfully! Logged in as ${user.username} (${user.role})`);
}

function updateNavbar(isLoggedIn) {
    document.getElementById('loginBtn').classList.toggle('d-none', isLoggedIn);
    document.getElementById('registerBtn').classList.toggle('d-none', isLoggedIn);
    document.getElementById('logoutBtn').classList.toggle('d-none', !isLoggedIn);
}



document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = e.target.username.value;
    const password = e.target.password.value;
    await login(username, password);
});

document.getElementById('registerForm').addEventListener('submit', (e)=>{
    e.preventDefault();
    const username = e.target.username.value;
    const password = e.target.password.value;
    register(username, password);
});

document.getElementById('adminBtn').addEventListener('click', () => {
    loadAdminDashboard();
});

document.getElementById('logoutBtn').addEventListener('click', () => {
    sessionStorage.removeItem('authToken');
    updateNavbar(false);
    document.getElementById('adminBtn').classList.add('d-none');
    document.getElementById('content').innerText = '';
});


window.addEventListener('DOMContentLoaded', () => {
    const token = sessionStorage.getItem('authToken');
    updateNavbar(!!token);

    if (token) {
        loadUserProfile();
    }
});
