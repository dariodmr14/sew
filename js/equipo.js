class Ciclista {
    constructor(dorsal, nombre, apellidos, fechaNacimiento, nacionalidad, codigoNacionalidad) {
        this.dorsal = dorsal;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fechaNacimiento = fechaNacimiento;
        this.nacionalidad = nacionalidad;
        this.codigoNacionalidad = codigoNacionalidad;
    }

    getNombreCompleto() {
        return this.nombre + " – " + this.apellidos;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return this.fechaNacimiento + ", " + this.nacionalidad;
    }
}

class Equipo {
    constructor(nombre, codigoUCI, pais) {
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
        this.alineacion = [];
    }

    rellenarAtributos(director, categoria, paginaWeb) {
        this.director = director;
        this.categoria = categoria;
        this.paginaWeb = paginaWeb;
    }

    datosBasicos() {
        return this.nombre + " - " + this.codigoUCI;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return "<ul><li>Director: " + this.director + "</li>" +
            "<li>Categoría: " + this.categoria + "</li></ul>";
    }

    getPaginaWeb() {
        const parrafo = document.createElement("p");
        const enlace = document.createElement("a");
        enlace.href = this.paginaWeb;
        enlace.textContent = "Ficha del equipo en la web oficial de La Vuelta";
        parrafo.appendChild(enlace);
        document.querySelector("main section").appendChild(parrafo);
    }

    async leerEquipo() {
        const respuesta = await fetch("js/recursos/lavuelta.json");
        const datos = await respuesta.json();
        // Solo interesa el equipo cuyo código UCI coincide con el de este objeto
        const datosEquipo = datos.equipos.find(equipo => equipo.codigo_uci === this.codigoUCI);
        this.alinearCiclistas(datosEquipo);
        this.mostrarAlineacion();
    }

    alinearCiclistas(datosEquipo) {
        datosEquipo.corredores.forEach(corredor => {
            this.alineacion.push(new Ciclista(corredor.dorsal, corredor.nombre, corredor.apellidos,
                corredor.fecha_nacimiento, corredor.nacionalidad, corredor.nacionalidad_codigo));
        });
    }

    mostrarAlineacion() {
        const seccionAlineacion = document.querySelector("main > section:last-of-type");
        this.alineacion.sort((a, b) => a.getDorsal() - b.getDorsal());

        this.alineacion.forEach(ciclista => {
            const articulo = document.createElement("article");

            const nombre = document.createElement("h4");
            nombre.textContent = ciclista.getNombreCompleto();
            articulo.appendChild(nombre);

            const imagen = document.createElement("img");
            imagen.src = "multimedia/ciclista.png";
            imagen.alt = "Icono de un ciclista genérico";
            imagen.width = 128;
            imagen.height = 128;
            articulo.appendChild(imagen);

            const dorsal = document.createElement("p");
            dorsal.textContent = "Dorsal: " + ciclista.getDorsal();
            articulo.appendChild(dorsal);

            const informacion = document.createElement("p");
            informacion.textContent = ciclista.getInformacionAdicional();
            articulo.appendChild(informacion);

            seccionAlineacion.appendChild(articulo);
        });
    }
}

const equipo = new Equipo("Uno-X Mobility", "UXM", "Noruega");
equipo.rellenarAtributos("Gino Van Oudenhove", "UCI WorldTeam", "https://www.lavuelta.es/es/equipo/UXM/uno-x-mobility");

const seccion = document.createElement("section");
const titulo = document.createElement("h3");
titulo.textContent = equipo.datosBasicos() + " (" + equipo.getPais() + ")";
seccion.appendChild(titulo);
seccion.insertAdjacentHTML("beforeend", equipo.getInformacionSecundaria());
document.querySelector("main > h2").insertAdjacentElement("afterend", seccion);

equipo.getPaginaWeb();
equipo.leerEquipo();
