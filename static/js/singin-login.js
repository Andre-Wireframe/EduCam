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

    Swal.fire({
        title: 'Cargando...',
        text: 'Realizando petición',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });

    //http://localhost:3001/login
    const request = await fetch("/api/login", {
        method:"post",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
            "username":username,
            "password":password
        }),
        credentials: "include"
    });

    const data = await request.json();
    const status = await data.status;

    if (status === "bad-user") {
        Swal.fire({
            title: "Usuario incorrecto",
            text: "El usuario no es correcto o no existe",
            icon: "error"
        });
        return;
    }

    if (status === "bad-password") {
        Swal.fire({
            title: "Contraseña incorrecta",
            text: "La contraseña no es correcta intente otra vez",
            icon: "error"
        });
        return;
    }

    if (status === "success") {
        await Swal.fire({
            title: "Inicio de sesión exitoso",
            text: "El inicio de sesión a sido exitoso",
            icon: "success"
        });
        window.location.href = "/index.html"
    }
}

async function singin() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const password2 = document.getElementById("password2").value;

    if (!username || !password || !password2) {
        Swal.fire({
            title: "Datos incompletos",
            text: "Por favor rellene los campos e intente de nuevo",
            icon: "error"
        });
        return;
    }

    if (password2 != password) {
        Swal.fire({
            title: "Las contraseñas no coinciden",
            text: "Las contraseñas no coinciden intente de nuevo",
            icon: "error"
        });
        return;
    }

    Swal.fire({
        title: 'Cargando...',
        text: 'Realizando petición',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });

    //http://localhost:3001/singin
    const request = await fetch("/api/singin", {
        method:"post",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
            "username":username,
            "password":password
        })
    });

    const data = await request.json();
    const status = await data.status;

    if (status === "user-exists") {
        Swal.fire({
            title: "El usuario ya existe",
            text: "El usuario elegido ya existe, elija uno nuevo",
            icon: "error"
        });
        return;
    }

    if (status === "success") {
        await Swal.fire({
            title: "Inicio de sesión exitoso",
            text: "El inicio de sesión a sido exitoso ahora puede iniciar sesión",
            icon: "success"
        });
        window.location.href = "/templates/login.html";
    }
}