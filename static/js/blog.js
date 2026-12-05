async function render(admin, data) {
    if (admin) {
        const a = document.getElementById("admin-a");
        a.style.display = "inline";
    }

    const section = document.getElementById("publicaciones");

    data.forEach(e => {
        const div = document.createElement("div");
        div.className = "publicacion";
        
        if (admin) {
            div.innerHTML = `
                <h4>${e.title}</h4>
                <img class="blog-img" src="/uploads/${e.image}" alt="${e.title}">
                <p>
                    ${e.content}
                </p>
                <small>Autor: ${e.user}</small>
                <button onclick="delete_post(${e.id}, '${e.image}')" class="button-underline">Eliminar</button>
            `;
        }
        else {
            div.innerHTML = `
                <h4>${e.title}</h4>
                <img class="blog-img" src="/uploads/${e.image}" alt="${e.title}">
                <p>
                    ${e.content}
                </p>
                <small>Autor: ${e.user}</small>
            `;
        }

        section.appendChild(div);
    });
}

async function blog() {
    //http://localhost:3001/blog
    const request = await fetch("/api/blog", {
        method: "get",
        credentials: "include"
    });

    const data = await request.json();
    
    if (!data.status) {
        Swal.fire({
            title: "Ha ocurrido un error",
            text: "El servidor presento un error intente de nuevo mas tarde",
            icon: "error"
        });
        return;
    }

    if (data.status === "admin") {
        render(true, data.data);
        return;
    }

    render(false, data.data)
}

async function delete_post(id, route) {
    const quest = await Swal.fire({
        title: "Seguro que deseas eliminar",
        text: "Se eliminara para siempre, mucho tiempo",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Si, continuar",
        cancelButtonText: "Cancelar"
    });

    if (!quest.isConfirmed) {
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

    //http://localhost:3001/eliminar
    const request = await fetch("/api/eliminar", {
        method:"post",
        credentials:"include",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
            "id":id, "route":route
        })
    });

    const data = await request.json();
    const status = data.status;

    if (!status) {
        Swal.fire({
            title: "Ha ocurrido un error",
            text: "El servidor presento un error intente de nuevo mas tarde",
            icon: "error"
        });
        return;
    }

    await Swal.fire({
        title: "Eliminado correctamente",
        text: "El post a sido eliminado correctamente",
        icon: "success"
    });
    
    location.reload();
}

blog();