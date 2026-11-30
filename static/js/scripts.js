async function check_login() {
    const nav_log = document.getElementById("nav-log");

    const request = await fetch("http://localhost:3001/check-token", {
        method: "get",
        credentials: "include"
    });

    const data = await request.json();
    const status = await data.status;

    if (status === "not-token") {
        nav_log.textContent = "Iniciar Sesión";
        return;
    }

    if (status === "success") {
        nav_log.textContent = "Cerrar Sesión";
    }
}

async function log_action() {
    const nav_log = document.getElementById("nav-log");

    if (nav_log.textContent === "Iniciar Sesión") {
        window.location.href = "/templates/login.html";
    }
    else {
        const request = await fetch("http://localhost:3001/logout", {
            method: "post",
            credentials: "include"
        });

        const data = await request.json();
        const status = await data.status;

        if (status === "success") {
            await Swal.fire({
                title: "Sesión Terminada",
                text: "La sesión a sido terminada con éxito",
                icon: "success"
            });
            window.location.href = "/index.html"
        }
    }
}

check_login();