class Buscador {
    constructor() {
        this.lupa = document.querySelector("search label img");
        this.entrada = document.querySelector("search input");

        this.lupa.addEventListener("click", this.buscar.bind(this));
        this.entrada.addEventListener("keypress", (event) => {
            if (event.key === "Enter") {
                this.buscar();
            }
        });
    }

    buscar() {
        this.limpiar_busqueda();

        const resultados = [];
        const texto = this.entrada.value;

        if (texto !== "") {
            const nodos = document.createTreeWalker(document.querySelector("body"), NodeFilter.SHOW_TEXT);
            let node = nodos.nextNode();

            while (node) {
                const regexp = new RegExp(texto, "gi");
                if (regexp.test(node.textContent)) {
                    resultados.push(node);
                }
                node = nodos.nextNode();
            }

            resultados.forEach(node => {
                const partes = node.textContent.split(new RegExp(`(${texto})`, "gi"));
                node.replaceWith(...partes.map((parte, indice) => {
                    if (indice % 2 === 0) {
                        return document.createTextNode(parte);
                    }
                    const marca = document.createElement("mark");
                    marca.textContent = parte;
                    return marca;
                }));
            });
        }
    }

    limpiar_busqueda() {
        document.querySelectorAll("mark").forEach(marca => {
            marca.replaceWith(document.createTextNode(marca.textContent));
        });
        document.body.normalize();
    }
}

const buscador = new Buscador();
