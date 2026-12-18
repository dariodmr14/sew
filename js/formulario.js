class Formulario {
    constructor() {
        this.puntuacion = 0;
        document.querySelector("form button[type='submit']").addEventListener("click", this.analizar.bind(this));
    }

    analizar(event) {
        this.formulario = event.target.closest("form");
        if (!this.formulario.checkValidity()) {
            return;
        }
        // para que no recargue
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


        const puerto = form.querySelector('input[value="puerto"]').checked;
        const especial = form.querySelector('input[value="puertoEspecial"]').checked;
        const intermedio = form.querySelector('input[value="sprintIntermedio"]').checked;
        const bonificado = form.querySelector('input[value="sprintBonificado"]').checked;
        const sinHitos = form.querySelector('input[value="sinHitos"]').checked;
        if (puerto && intermedio && bonificado && !especial && !sinHitos) {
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
