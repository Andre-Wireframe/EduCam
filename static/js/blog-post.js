async function blog_post() {
    const title = document.getElementById("title").value;
    const content = document.getElementById("content").value;
    const img = document.getElementById("img");

    const formData = new FormData();

    if (title === "" || content === "" || img.files.length === 0) {
        Swal.fire({
            title: "Campos vacios",
            text: "Rellene los campos e intenta de nuevo",
            icon: "error"
        });
        return; 
    }

    formData.append("title", title);
    formData.append("content", content);
    formData.append("img", img.files[0]);

    Swal.fire({
        title: 'Cargando...',
        text: 'Realizando petición',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });

    //http://localhost:3001/add-blog
    const request = await fetch("/api/add-blog", {
        method: "post",
        credentials: "include",
        body: formData
    });

    const data = await request.json();
    const status = await data.status;

    if (!status) {
        Swal.fire({
            title: "Ha ocurrido un error",
            text: "El servidor presento un error intente de nuevo mas tarde",
            icon: "error"
        });
    }

    await Swal.fire({
        title: "Exito",
        text: "La entrada ha sido registrada correctamente",
        icon: "success"
    });

    window.location.href = "/templates/blog.html";
}