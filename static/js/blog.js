async function blog() {
    const request = await fetch("http://localhost:3001/blog", {
        method: "get",
        credentials: "include"
    });

    const data = await request.json();
    console.log(data);
}

blog();