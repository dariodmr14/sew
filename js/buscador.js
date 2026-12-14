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
            const regexp = new RegExp(texto, "gi");
            const nodos = document.createTreeWalker(document.querySelector("body"), NodeFilter.SHOW_TEXT);
            let node = nodos.nextNode();

            while (node) {
                // Con el modificador g, test() recuerda la última posición; se reinicia para cada nodo
                regexp.lastIndex = 0;
                if (regexp.test(node.textContent)) {
                    resultados.push(node);
                }
                node = nodos.nextNode();
            }

            resultados.forEach(node => {
                var new_text = node.textContent.replaceAll(regexp, '<mark>$&</mark>');
                node.parentElement.innerHTML = new_text;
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
