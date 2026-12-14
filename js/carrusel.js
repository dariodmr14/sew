class Carrusel {
    constructor(busqueda) {
        this.busqueda = busqueda;
        this.actual = 0;
        this.maximo = 4;
        this.fotografias = [];
    }

    getFotografias() {
        const flickrAPI = "https://api.flickr.com/services/feeds/photos_public.gne?jsoncallback=?";
        $.getJSON(flickrAPI, {
            tags: this.busqueda,
            tagmode: "any",
            format: "json"
        }).done(this.procesarJSONFotografias.bind(this));
    }

    procesarJSONFotografias(datos) {
        $.each(datos.items, (i, foto) => {
            this.fotografias.push({
                url: foto.media.m.replace("_m.", "_z."),
                titulo: foto.title
            });
            if (i === this.maximo) {
                return false;
            }
        });
        this.mostrarFotografias();
    }

    mostrarFotografias() {
        const articulo = $("<article>");
        articulo.append($("<h2>").text("Instantáneas de LaVuelta"));
        articulo.append($("<img>")
            .attr("src", this.fotografias[0].url)
            .attr("alt", this.fotografias[0].titulo));
        $("main > h2").after(articulo);

        setInterval(this.cambiarFotografia.bind(this), 3000);
    }

    cambiarFotografia() {
        this.actual++;
        if (this.actual > this.maximo) {
            this.actual = 0;
        }
        $("article h2 + img")
            .attr("src", this.fotografias[this.actual].url)
            .attr("alt", this.fotografias[this.actual].titulo);
    }
}

const carrusel = new Carrusel("lavuelta,vuelta2026,lavuelta2026");
carrusel.getFotografias();