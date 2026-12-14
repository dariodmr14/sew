class Ciudad {

    constructor(nombre, pais, gentilicio) {
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
    }

    rellenarAtributos(poblacion, longitud, latitud, altitud) {
        this.poblacion = poblacion;
        this.longitud = longitud;
        this.latitud = latitud;
        this.altitud = altitud;
    }

    getCiudad() {
        return this.nombre;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul><li>Gentilicio: " + this.gentilicio + "</li>"
            + "<li>Población: " + this.poblacion + " habitantes</li></ul>";
    }

    escribeCoordenadas() {
        const parrafo = document.createElement("p");
        parrafo.textContent = "Coordenadas del centro de la ciudad: longitud " + this.longitud
            + "º, latitud " + this.latitud + "º, altitud " + this.altitud + " m";
        document.querySelector("main section").appendChild(parrafo);
    }

        getMeteorologia() {
        $.ajax({
            dataType: "xml",
            url: "https://api.openweathermap.org/data/2.5/weather?lat=" + this.latitud + "&lon=" + this.longitud
                + "&mode=xml&units=metric&lang=es&appid=52b4e685f427c00b4176a6819ef2b028",
            method: "GET",
            success: this.procesarXML.bind(this),
            error: function () {
                $("main").append($("<p>").text("No se ha podido obtener la información meteorológica"));
            }
        });
    }

    procesarXML(datos) {
        const temperatura = $("temperature", datos).attr("value");
        const sensacion = $("feels_like", datos).attr("value");
        const humedad = $("humidity", datos).attr("value");
        const presion = $("pressure", datos).attr("value");
        const velocidadViento = $("wind speed", datos).attr("value");
        const direccionViento = $("wind direction", datos).attr("code");
        const amanecer = new Date($("sun", datos).attr("rise") + "Z").toLocaleTimeString("es-ES");
        const atardecer = new Date($("sun", datos).attr("set") + "Z").toLocaleTimeString("es-ES");
        const icono = $("weather", datos).attr("icon");
        const descripcion = $("weather", datos).attr("value");

        const hoy = new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });

        const seccion = $("<section>");
        seccion.append($("<h3>").text("El tiempo meteorológico hoy (" + hoy + ")"));
        seccion.append($("<img>")
            .attr("src", "https://openweathermap.org/img/wn/" + icono + "@2x.png")
            .attr("alt", descripcion)
            .attr("width", "100")
            .attr("height", "100"));

        const lista = $("<ul>");
        lista.append($("<li>").text("Temperatura: " + temperatura + " ºC"));
        lista.append($("<li>").text("Sensación térmica: " + sensacion + " ºC"));
        lista.append($("<li>").text("Humedad: " + humedad + " %"));
        lista.append($("<li>").text("Presión atmosférica: " + presion + " hPa"));
        lista.append($("<li>").text("Viento: " + velocidadViento + " m/s, dirección " + direccionViento));
        lista.append($("<li>").text("Salida del sol: " + amanecer));
        lista.append($("<li>").text("Puesta del sol: " + atardecer));
        seccion.append(lista);

        $("main").append(seccion);
    }
}

const ciudad = new Ciudad("La Vila Joiosa/Villajoyosa", "España", "Vilero, vilera");
ciudad.rellenarAtributos("36.891", "-0.2333", "38.5075", "98");

const seccion = document.createElement("section");
const titulo = document.createElement("h3");
titulo.textContent = ciudad.getCiudad() + " (" + ciudad.getPais() + ")";
seccion.appendChild(titulo);
seccion.insertAdjacentHTML("beforeend", ciudad.getInformacionSecundaria());

document.querySelector("main > h2").insertAdjacentElement("afterend", seccion);

ciudad.escribeCoordenadas();
ciudad.getMeteorologia();
