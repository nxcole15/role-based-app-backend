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
            showdashboard(data.user);
        } else{
            alert('Login failed:' + data.error);
        }
    } catch (err){
        alert('Network error');
    }
}

//example: fetch admin data 
async function loadAdminDashboard() {
    const res = await fetch ('http://localhost:3000/api/admin/dashboard', {
        headers: getAuthHeader()
    });
    if (res.ok){
        const data = await res.json();
        document.getElementById('content').innerText = data.message;
    } else {
        document.getElementById('content').innerText = 'Access denied!';
       }
}

function getAuthHeader(){
    const token = sessionStorage.getItem('authToken');
    return token ? { Authorization: 'Bearer ${token}'} : {};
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

