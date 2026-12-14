class Noticias {
    constructor(busqueda) {
        this.busqueda = busqueda;
        this.url = "https://api.thenewsapi.com/v1/news/all?language=es,en&api_token=C5Zuqh6q81FM2yCxv06yM0a89zuQS9nSM8Qah4vS&search=";
    }

    async buscar() {
        const respuesta = await fetch(this.url + encodeURIComponent(this.busqueda));
        const datos = await respuesta.json();
        this.procesarInformacion(datos);
    }

    procesarInformacion(datos) {
        const seccion = $("<section>");
        seccion.append($("<h3>").text("Noticias"));

        datos.data.forEach(noticia => {
            const articulo = $("<article>");
            articulo.append($("<h4>").text(noticia.title));
            articulo.append($("<p>").text(noticia.description));
            articulo.append($("<p>").append($("<a>")
                .attr("href", noticia.url)
                .text("Leer la noticia en " + noticia.source)));
            seccion.append(articulo);
        });

        $("main").append(seccion);
    }
}

const noticias = new Noticias('"La Vuelta 2026" | "Uno-X-Mobility"');
noticias.buscar();