class Menu {
    constructor() {
        this.boton = document.querySelector("header > button");
        this.menu = document.querySelector("nav");
        this.boton.addEventListener("click", this.desplegar.bind(this));
    }

    desplegar() {
        this.menu = document.querySelector("nav");
        this.menu.classList.toggle("abierto");

        if (this.menu.classList.contains("abierto")) {
            this.boton.textContent = "x";
            this.boton.setAttribute("aria-expanded", "true");
        } else {
            this.boton.textContent = "☰";
            this.boton.setAttribute("aria-expanded", "false");
        }
    }
}

const menu = new Menu();
