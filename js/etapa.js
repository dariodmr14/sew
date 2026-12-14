class Etapa {
    constructor() {
        this.xml = null;
        document.querySelector("input[type='file']").addEventListener("change", this.cargarArchivo.bind(this));
    }

    cargarArchivo(event) {
        const archivo = event.target.files[0];
        const lector = new FileReader();
        lector.onload = () => {
            this.xml = lector.result;
            this.procesarXML();
        };
        lector.readAsText(archivo);
    }

    procesarXML() {
        this.datos = $($.parseXML(this.xml));

        this.actualizarTitulo();
        this.generarInformacionGeneral();
        this.generarClasificaciones();
        this.generarMultimedia();
        this.generarAltimetria();

        const cargadorKML = new CargadorKML();
        cargadorKML.leerArchivoKML();

        this.limpiarSelector();
    }

    formatearTiempo(tiempo) {
        return tiempo.replace("PT", "").replace("H", " h ").replace("M", " min ").replace("S", " s");
    }

    actualizarTitulo() {
        const numero = this.datos.find("numero").text();
        const salida = this.datos.find("salida lugar").text();
        const meta = this.datos.find("meta lugar").text();
        const fecha = this.datos.find("fecha").text().split("-").reverse().join("/");

        $("main > h2").text("Etapa " + numero + ": " + salida + " a " + meta + " (" + fecha + ")");
    }

    generarInformacionGeneral() {
        const seccion = $("<section>");
        seccion.append($("<h3>").text("Datos"));

        const lista = $("<ul>");
        lista.append($("<li>").text("Longitud: " + this.datos.find("etapa > longitud").text() + " km"));
        lista.append($("<li>").text("Desnivel acumulado: " + this.datos.find("desnivel").text() + " m"));
        lista.append($("<li>").text("Tiempo del ganador: " + this.formatearTiempo(this.datos.find("etapa > tiempo").text())));
        lista.append($("<li>").text("Coordenadas de la salida: " + this.coordenadas(this.datos.find("salida"))));
        lista.append($("<li>").text("Coordenadas de la meta: " + this.coordenadas(this.datos.find("meta"))));
        seccion.append(lista);

        seccion.append($("<h4>").text("Referencias"));
        const referencias = $("<ul>");
        this.datos.find("referencia").each((i, referencia) => {
            referencias.append($("<li>").append($("<a>")
                .attr("href", $(referencia).text())
                .attr("target", "_blank")
                .text($(referencia).text())));
        });
        seccion.append(referencias);

        $("main").append(seccion);
    }

    coordenadas(lugar) {
        return "longitud " + lugar.find("longitudCord").text() + "º, latitud " + lugar.find("latitud").text()
            + "º, altitud " + lugar.find("altitud").text() + " m";
    }

    generarClasificaciones() {
        const seccion = $("<section>");
        seccion.append($("<h3>").text("Clasificaciones"));

        seccion.append($("<h4>").text("Clasificación de la etapa"));
        seccion.append(this.listaClasificacion(this.datos.find("clasificacionEtapa corredor")));

        seccion.append($("<h4>").text("Clasificación general"));
        seccion.append(this.listaClasificacion(this.datos.find("clasificacionGeneral corredor")));

        seccion.append($("<h4>").text("Clasificación general por equipos"));
        seccion.append(this.listaClasificacion(this.datos.find("equipoClasificado")));

        $("main").append(seccion);
    }

    listaClasificacion(clasificados) {
        const lista = $("<ol>");
        clasificados.each((i, clasificado) => {
            let texto = $(clasificado).find("equipo").text();
            if ($(clasificado).find("nombre").length > 0) {
                texto = $(clasificado).find("nombre").text() + " (" + texto + ")";
            }
            if ($(clasificado).find("tiempo").length > 0) {
                texto = texto + " - " + this.formatearTiempo($(clasificado).find("tiempo").text());
            } else {
                texto = texto + " - a " + this.formatearTiempo($(clasificado).find("diferencia").text());
            }
            lista.append($("<li>").text(texto));
        });
        return lista;
    }

    generarMultimedia() {
        const seccion = $("<section>");
        seccion.append($("<h3>").text("Multimedia"));

        this.datos.find("fotografia").each((i, foto) => {
            seccion.append($("<img>")
                .attr("src", $(foto).attr("archivo"))
                .attr("alt", $(foto).text().trim()));
        });

        this.datos.find("video").each((i, video) => {
            seccion.append($("<p>").text($(video).text()));
            seccion.append($("<video>")
                .attr("controls", "")
                .attr("width", "640")
                .attr("height", "480")
                .append($("<source>").attr("src", $(video).attr("archivo")).attr("type", "video/mp4")));
        });

        this.datos.find("sonido").each((i, sonido) => {
            seccion.append($("<p>").text($(sonido).text()));
            seccion.append($("<audio>")
                .attr("controls", "")
                .append($("<source>").attr("src", $(sonido).attr("archivo")).attr("type", "audio/mpeg")));
        });

        $("main").append(seccion);
    }

    generarAltimetria() {
        const seccion = $("<section>");
        seccion.append($("<h3>").text("Altimetría"));
        seccion.append($("<img>")
            .attr("src", "xml/altimetria.svg")
            .attr("alt", "Gráfico de la altimetría de la etapa 9"));
        $("main").append(seccion);
    }

    limpiarSelector() {
        $("label[for='archivoXML']").remove();
        $("#archivoXML").remove();
    }
}

class CargadorKML {
    constructor() {
        this.ruta_kml = "xml/etapa.kml";
        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
    }

    async leerArchivoKML() {
        const respuesta = await fetch(this.ruta_kml);
        this.xml = await respuesta.text();
        this.procesarArchivoKML();
        this.insertarCapaKML();
    }

    procesarArchivoKML() {
        const documento = new DOMParser().parseFromString(this.xml, "application/xml");

        const recorrido = documento.querySelector("LineString coordinates").textContent.trim().split("\n");
        recorrido.forEach(linea => {
            const punto = linea.trim().split(",");
            this.puntos_kml.push([Number(punto[1]), Number(punto[0])]);
        });

        const salida = documento.querySelector("Point coordinates").textContent.trim().split(",");
        this.salida = [Number(salida[1]), Number(salida[0])];
    }

    insertarCapaKML() {
        $("main").append($("<h3>").text("Mapa dinámico"));
        const contenedor = $("<div>");
        $("main").append(contenedor);

        const mapa = L.map(contenedor[0]).setView(this.salida, 9);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(mapa);

        L.marker(this.salida).addTo(mapa).bindPopup("Salida: La Vila Joiosa/Villajoyosa");
        L.polyline(this.puntos_kml, { color: "#5A2328", weight: 4 }).addTo(mapa);
    }
}

const etapa = new Etapa();