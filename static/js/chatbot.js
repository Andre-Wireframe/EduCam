async function make_promp() {
    //http://localhost:3001/check-token
    const check = await fetch("/api/check-token", {
        method: "get",
        credentials: "include"
    });

    const c_data = await check.json();
    const c_status = await c_data.status;

    if (c_status != "success") {
        Swal.fire({
            title: "Fuera de sesión",
            text: "Para usar el chatbot se requiere iniciar sesión",
            icon: "error"
        });
        return; 
    }

    const promp = document.getElementById("input").value;

    if (promp === "") { 
        Swal.fire({
            title: "Campos vacios",
            text: "Escribe algo e intenta de nuevo",
            icon: "error"
        });
        return; 
    }

    const chat_container = document.getElementById("chat-container");

    const burble_user = document.createElement("div");
    burble_user.className = "burble user";
    burble_user.innerText = promp;
    chat_container.appendChild(burble_user);

    document.getElementById("input").value = "";

    Swal.fire({
        title: 'Cargando...',
        text: 'Realizando petición',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });

    //http://localhost:3001/promp
    const request = await fetch("/api/promp", {
        method:"post",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
            "promp":promp
        }),
        credentials: "include"
    });

    const data = await request.json();

    if (data.status === 0) {
        Swal.fire({
            title: "Error del chatbot",
            text: "Los creditos del chatbot se han agotado intenda de nuevo mañana",
            icon: "error"
        });
        return;
    }

    Swal.close();

    const burble_bot = document.createElement("div");
    burble_bot.className = "burble bot";
    burble_bot.innerText = data.chat_response;
    chat_container.appendChild(burble_bot);
}