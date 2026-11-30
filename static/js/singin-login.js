const show_password = document.getElementById("show");
let show_status = 0;

show_password.addEventListener("click", () => {
    const password = document.getElementById("password");
    const password2 = document.getElementById("password2");

    if (show_status) {
        password.type = "password";
        try {password2.type = "password";}catch {}
        show_status = 0;
    }
    else {
        password.type = "text";
        try {password2.type = "text";} catch {}
        show_status = 1;
    }
});

async function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    if (!password || !username) {
        Swal.fire({
            title: "Campos vacios",
            text: "Por favor rellena los campos e intenta de nuevo",
            icon: "error"
        });
        return;
    }

    const request = await fetch("http://localhost:3001/login", {
        method:"post",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
            "username":username,
            "password":password
        })
    });

    const data = await request.json();
}

async function singin() {
    
}