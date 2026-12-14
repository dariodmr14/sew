<?php
declare(strict_types=1);

require_once 'controladorAdmin.php';

$controlador = new ControladorAdmin();
$contenidoMain = $controlador->obtenerContenidoMain();
?>
<!DOCTYPE HTML>

<html lang="es">

<head>
    <!-- Datos que describen el documento -->
    <meta charset="UTF-8" />
    <title>LaVuelta2026: Administración</title>

    <meta name="author" content="Darío Morales Riega" />
    <meta name="description" content="Administración de la base de datos del proyecto LaVuelta2026" />

    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <!--Enlace a las hojas de estilo-->
    <link rel="stylesheet" type="text/css" href="../estilo/estilo.css" />
    <link rel="stylesheet" type="text/css" href="../estilo/layout.css" />
    <link rel="icon" href="../multimedia/favicon.ico" />

    <script src="../js/menu.js" defer></script>
    <script src="../js/buscador.js" defer></script>
</head>

<body>
    <!-- contenido de admin.php  -->
    <header>
        <h1><a href="../index.html">LaVuelta2026</a></h1>
        <button type="button" aria-label="Abrir menú de navegación" aria-expanded="false">☰</button>
        <nav>
            <a href="../index.html" title="Página principal del proyecto LaVuelta2026">Inicio</a>
            <a href="../ciclista.html" title="Información sobre el ciclista seleccionado">Ciclista</a>
            <a href="../equipo.html" title="Información sobre el equipo del ciclista">Equipo</a>
            <a href="../etapa.html" title="Información sobre la etapa 9 de La Vuelta 2026">Etapa</a>
            <a href="../meteorologia.html" title="Información meteorológica de la etapa">Meteorología</a>
            <a href="../clasificaciones.php" title="Clasificaciones de La Vuelta 2026">Clasificaciones</a>
            <a href="../juegos.html" title="Juego de preguntas sobre la etapa">Juegos</a>
            <a href="../ayuda.html" title="Ayuda sobre el uso del proyecto LaVuelta2026">Ayuda</a>
        </nav>
    </header>
    <!-- Herramientas -->
    <div>
        <search aria-label="Buscador">
            <label for="busqueda"><img src="../multimedia/buscador.png" alt="icono lupa" width="16" height="16" /></label>
            <input type="search" id="busqueda" aria-label="Buscar" placeholder="Buscar…" />
        </search>
        <a href="admin.php" title="Administración de la base de datos de LaVuelta2026" aria-current="page"><img src="../multimedia/admin.png" alt="icono admin" width="16" height="16" /> Admin</a>
    </div>
    <nav aria-label="migas">
        <ol>
            <li><a href="../index.html">Inicio</a></li>
            <li>|</li>
            <li>Admin</li>
        </ol>
    </nav>
    <main>
        <?= $contenidoMain ?>
    </main>
    <footer>
        <p>Darío Morales Riega</p>
        <address>
            <a href="mailto:UO306650@uniovi.es">UO306650@uniovi.es</a>
        </address>
    </footer>
</body>

</html>
