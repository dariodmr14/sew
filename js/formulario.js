class Formulario {
        constructor() {
        this.puntuacion = 0;
        document.querySelector("form button[type='submit']").addEventListener("click", this.analizar.bind(this));

        document.querySelectorAll('input[type="checkbox"]').forEach(casilla => {
            casilla.addEventListener("change", this.marcarUnaOpcion.bind(this));
        });
    }

    marcarUnaOpcion(event) {
        document.querySelectorAll('input[name="' + event.target.name + '"]').forEach(casilla => {
            if (casilla !== event.target) {
                casilla.checked = false;
            }
        });
    }

    analizar(event) {
        this.formulario = event.target.closest("form");

        // Si falta algún campo obligatorio se deja que el navegador avise al usuario
        if (!this.formulario.checkValidity()) {
            return;
        }
        // Evita que se recargue la página al enviar el formulario
        event.preventDefault();

        const form = this.formulario;
        this.puntuacion = 0;

        this.dureza = form.querySelector('input[name="dureza"]').value;
        this.descripcion = form.querySelector('textarea[name="descripcion"]').value;
        this.usuario = form.querySelector('input[name="nombre"]').value;

        if (form.querySelector('input[name="numero-etapa"]').value === "9") {
            this.puntuacion++;
        }
        if (form.querySelector('input[name="fecha"]').value === "2026-08-30") {
            this.puntuacion++;
        }
        if (form.querySelector('select[name="salida"]').value === "La Vila Joiosa/Villajoyosa") {
            this.puntuacion++;
        }
        if (form.querySelector('select[name="llegada"]').value === "Alto de Aitana. Costa Blanca") {
            this.puntuacion++;
        }
                const tipo = form.querySelector('input[name="tipo"]:checked');
        if (tipo !== null && tipo.value === "montana") {
            this.puntuacion++;
        }
                const hito = form.querySelector('input[name="hitos"]:checked');
        if (hito !== null && hito.value === "puerto") {
            this.puntuacion++;
        }
        if (form.querySelector('input[name="longitud"]').value === "187.4") {
            this.puntuacion++;
        }
        if (form.querySelector('input[name="desnivel"]').value === "5166") {
            this.puntuacion++;
        }

        this.calificar();
    }

    calificar() {
        // Si ya se había enviado antes, se quita la calificación anterior
        if (this.formulario.nextElementSibling !== null) {
            this.formulario.nextElementSibling.remove();
        }

        const parrafo = document.createElement("p");
        parrafo.textContent = this.usuario + " has obtenido " + this.puntuacion +
            " puntos, la dureza que has asignado a la etapa es " + this.dureza +
            " y tu descripción " + this.descripcion;
        this.formulario.insertAdjacentElement("afterend", parrafo);
    }
}

const formulario = new Formulario();
