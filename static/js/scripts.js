const nav_log = document.getElementById("nav-log");

async function logout() {
    
}

async function check_login() {
    const request = await fetch("http://localhost:3001/check-token", {
        method: "post",
        credentials: "include"
    });

    const data = await request.json();
    const status = await data.status;

    if (status === "not-token") {
        nav_log.textContent = "Iniciar Sesión";
        nav_log.addEventListener("click", (e) => {
            e.preventDefault();
            window.location.href = "/templates/login.html";
        });
        return;
    }

    if (status === "success") {
        nav_log.textContent = "Cerrar Sesión";
        nav_log.addEventListener("click", (e) => {
            e.preventDefault();
            const request = await fetch("http://localhost:3001/logout");
        });
        return;
    }
}