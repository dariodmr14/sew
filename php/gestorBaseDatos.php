<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    /* Declaración de atributos de la clase */
    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        /* Inicialización de los atributos de la clase */
        mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
        $this->server = "localhost";
        $this->username = "DBUSERSEW";
        $this->password = "DBPSWDSEW";
        $this->database = "lavuelta2026";
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

        /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . "scripts-SQL/" . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();
            $conexion->multi_query($this->leerScriptSQL("crearBD-Lavuelta2026.sql"));
            while ($conexion->more_results()) {
                $conexion->next_result();
            }
            return "Base de datos creada correctamente.";
        } catch (Exception $e) {
            return "Error al crear la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();
            $conexion->multi_query($this->leerScriptSQL("borrarBD-Lavuelta2026.sql"));
            while ($conexion->more_results()) {
                $conexion->next_result();
            }
            return "Base de datos borrada correctamente.";
        } catch (Exception $e) {
            return "Error al borrar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */ 
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string
    {
        $conexion = null;
        try {
            $conexion = $this->conectarServidor();
            $conexion->multi_query($this->leerScriptSQL("reinicializarBD-Lavuelta2026.sql"));
            while ($conexion->more_results()) {
                $conexion->next_result();
            }
            return "Base de datos reinicializada correctamente.";
        } catch (Exception $e) {
            return "Error al reinicializar la base de datos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->query("SET FOREIGN_KEY_CHECKS = 1");
                $conexion->close();
            }
        }
    }
    
    /* Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    public function cargarCSV(): string
    {
        $conexion = null;
        $archivo = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $consulta = $conexion->prepare($this->leerScriptSQL("insertarEtapa.sql"));

            $archivo = fopen(__DIR__ . "/etapas.csv", "r");
            if ($archivo === false) {
                throw new Exception("No se pudo abrir el archivo etapas.csv");
            }

            fgetcsv($archivo, 0, ";");
            $numEtapas = 0;
            while (($linea = fgetcsv($archivo, 0, ";")) !== false) {
                if (count($linea) < 5) {
                    continue;
                }
                $etapa = (int) $linea[0];
                $fecha = $linea[1];
                $salida = $linea[2];
                $llegada = $linea[3];
                $kilometros = (float) str_replace(" km", "", $linea[4]);

                $consulta->bind_param("isssd", $etapa, $fecha, $salida, $llegada, $kilometros);
                $consulta->execute();
                $numEtapas++;
            }
            $consulta->close();

            return "Se han cargado $numEtapas etapas desde etapas.csv.";
        } catch (Exception $e) {
            return "Error al cargar las etapas: " . $e->getMessage();
        } finally {
            if ($archivo !== null && $archivo !== false) {
                fclose($archivo);
            }
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON(): string
    {
        $conexion = null;
        try {
            $datos = file_get_contents(__DIR__ . "/../js/recursos/lavuelta.json");
            if ($datos === false) {
                throw new Exception("No se pudo leer el archivo lavuelta.json");
            }
            $json = json_decode($datos);
            if ($json === null) {
                throw new Exception("Error en el archivo JSON");
            }

            $conexion = $this->conectarBaseDatos();
            $consultaEquipo = $conexion->prepare($this->leerScriptSQL("insertarEquipo.sql"));
            $consultaCorredor = $conexion->prepare($this->leerScriptSQL("insertarCorredor.sql"));

            $idEquipo = 0;
            $numCorredores = 0;
            foreach ($json->equipos as $equipo) {
                $idEquipo++;
                $consultaEquipo->bind_param("iss", $idEquipo, $equipo->codigo_uci, $equipo->nombre);
                $consultaEquipo->execute();

                foreach ($equipo->corredores as $corredor) {
                    $nombre = $corredor->nombre . " " . $corredor->apellidos;
                    $consultaCorredor->bind_param("issi", $corredor->dorsal, $nombre, $corredor->nacionalidad_codigo, $idEquipo);
                    $consultaCorredor->execute();
                    $numCorredores++;
                }
            }
            $consultaEquipo->close();
            $consultaCorredor->close();

            return "Se han cargado $idEquipo equipos y $numCorredores corredores desde lavuelta.json.";
        } catch (Exception $e) {
            return "Error al cargar los equipos y corredores: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
    {
        $conexion = null;
        try {
            $datos = file_get_contents(__DIR__ . "/abandonos.xml");
            if ($datos === false) {
                throw new Exception("No se pudo leer el archivo abandonos.xml");
            }
            $xml = new SimpleXMLElement($datos);

            $conexion = $this->conectarBaseDatos();
            $consulta = $conexion->prepare($this->leerScriptSQL("insertarAbandono.sql"));

            $numAbandonos = 0;
            foreach ($xml->etapa as $etapa) {
                $numEtapa = (int) $etapa['numero'];
                foreach ($etapa->abandono as $abandono) {
                    $dorsal = (int) $abandono['dorsal'];
                    $motivo = (string) $abandono;
                    $consulta->bind_param("iis", $dorsal, $numEtapa, $motivo);
                    $consulta->execute();
                    $numAbandonos++;
                }
            }
            $consulta->close();

            return "Se han cargado $numAbandonos abandonos desde abandonos.xml.";
        } catch (Exception $e) {
            return "Error al cargar los abandonos: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Llama al scraper para obtener los corredores clasificados en una etapa concreta */
    /* Para la etapa 21 los datos se leen de etapa21.csv */
    /* Requiere control de excepciones y finally en la lectura del fichero csv */
    private function descargarDatosEtapa(int $numEtapa): array
    {
        if ($numEtapa === 21) {
            /* Lee la información de la etapa 21 desde el fichero etapa21.csv y la devuelve */
            $corredores = [];
            $archivo = null;
            try {
                $archivo = fopen(__DIR__ . "/etapa21.csv", "r");
                if ($archivo === false) {
                    throw new Exception("No se pudo abrir el archivo etapa21.csv");
                }

                fgetcsv($archivo, 0, ";");
                while (($linea = fgetcsv($archivo, 0, ";")) !== false) {
                    if (count($linea) < 8) {
                        continue;
                    }
                    $corredores[] = new Corredor($linea[0], $linea[1], $linea[2], $linea[3],
                        $linea[4], $linea[5], $linea[6], $linea[7]);
                }
            } catch (Exception $e) {
                throw new Exception("Error al leer la etapa 21: " . $e->getMessage());
            } finally {
                if ($archivo !== null && $archivo !== false) {
                    fclose($archivo);
                }
            }
            return $corredores;
        }

        /* Procesa la información de la etapa desde ScraperVuelta y la devuelve */
        $scraper = new ScraperVuelta($this->urlBaseEtapa . $numEtapa);
        return $scraper->procesar();
    }
    
    /* Vacía las clasificaciones previas y carga desde la etapa 1 hasta la etapa indicada utilizando el método descargarDatosEtapa */
    /* Se debe configurar el tiempo limite con set_time_limit para evitar el limite de tiempo de PHP para operaciones largas */
    /* Requiere control de excepciones y finally */
    public function obtenerClasificacionEtapas(int $etapa): string
    {
        set_time_limit(600);
        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();
            $conexion->query($this->leerScriptSQL("vaciarClasificacionEtapa.sql"));
            $consulta = $conexion->prepare($this->leerScriptSQL("insertarClasificacionEtapa.sql"));

            $numRegistros = 0;
            for ($numEtapa = 1; $numEtapa <= $etapa; $numEtapa++) {
                $corredores = $this->descargarDatosEtapa($numEtapa);
                foreach ($corredores as $corredor) {
                    $dorsal = (int) $corredor->dorsal;
                    if ($dorsal === 0) {
                        continue;
                    }
                    $posicion = (int) $corredor->puesto;
                    $tiempo = $this->tiempoEnSegundos($corredor->tiempo);
                    $bonificacion = $this->tiempoEnSegundos($corredor->bonificacion);
                    $penalizacion = $this->tiempoEnSegundos($corredor->penalizacion);

                    $consulta->bind_param("iiiiii", $numEtapa, $dorsal, $posicion, $tiempo, $bonificacion, $penalizacion);
                    $consulta->execute();
                    $numRegistros++;
                }
            }
            $consulta->close();

            return "Se han cargado las clasificaciones de las etapas 1 a $etapa ($numRegistros registros).";
        } catch (Exception $e) {
            return "Error al obtener las clasificaciones: " . $e->getMessage();
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }
    
    /* Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;
        try {
            $conexion = $this->conectarBaseDatos();

            $resultado = $conexion->query($this->leerScriptSQL("consultarUltimaEtapa.sql"));
            $fila = $resultado->fetch_assoc();
            $etapa = (int) $fila['ultima'];
            $resultado->free();

            if ($etapa === 0) {
                return [
                    'etapaActual' => 0,
                    'infoEtapa'   => '',
                    'etapa'       => [],
                    'general'     => [],
                    'equipos'     => []
                ];
            }

            return [
                'etapaActual' => $etapa,
                'infoEtapa'   => $this->obtenerInfoEtapa($conexion, $etapa),
                'etapa'       => $this->obtenerClasificacionEtapaIndividual($conexion, $etapa),
                'general'     => $this->obtenerClasificacionGeneral($conexion, $etapa),
                'equipos'     => $this->obtenerClasificacionEquipos($conexion, $etapa)
            ];
        } catch (mysqli_sql_exception $e) {
            throw new Exception("Error al consultar las clasificaciones: " . $e->getMessage());
        } finally {
            if ($conexion !== null) {
                $conexion->close();
            }
        }
    }

    /* Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $consulta = $conexion->prepare($this->leerScriptSQL("consultarInfoEtapa.sql"));
        $consulta->bind_param("i", $etapa);
        $consulta->execute();
        $resultado = $consulta->get_result();
        $fila = $resultado->fetch_assoc();
        $consulta->close();

        if ($fila === null) {
            return "";
        }

        $fecha = date("d/m/Y", strtotime($fila['fecha']));
        return $fila['salida'] . " > " . $fila['llegada'] . " - " . $fecha;
    }

    /* Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        $consulta = $conexion->prepare($this->leerScriptSQL("consultarClasificacionEtapa.sql"));
        $consulta->bind_param("i", $etapa);
        $consulta->execute();
        $resultado = $consulta->get_result();

        $clasificacion = [];
        while ($fila = $resultado->fetch_assoc()) {
            $clasificacion[] = [
                'posicion'     => $fila['posicion'],
                'dorsal'       => $fila['dorsal'],
                'ciclista'     => $fila['ciclista'],
                'nacionalidad' => $fila['nacionalidad'],
                'equipo'       => $fila['equipo'],
                'tiempo'       => $fila['tiempo']
            ];
        }
        $consulta->close();

        return $clasificacion;
    }

    /* Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $consulta = $conexion->prepare($this->leerScriptSQL("consultarClasificacionGeneral.sql"));
        $consulta->bind_param("ii", $hastaEtapa, $hastaEtapa);
        $consulta->execute();
        $resultado = $consulta->get_result();

        $clasificacion = [];
        $posicion = 1;
        while ($fila = $resultado->fetch_assoc()) {
            $clasificacion[] = [
                'posicion'     => $posicion,
                'dorsal'       => $fila['dorsal'],
                'ciclista'     => $fila['ciclista'],
                'nacionalidad' => $fila['nacionalidad'],
                'equipo'       => $fila['equipo'],
                'tiempo'       => $fila['tiempo_total']
            ];
            $posicion++;
        }
        $consulta->close();

        return $clasificacion;
    }

    /* Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $consulta = $conexion->prepare($this->leerScriptSQL("consultarClasificacionEquipos.sql"));
        $consulta->bind_param("i", $hastaEtapa);
        $consulta->execute();
        $resultado = $consulta->get_result();

        $equipos = [];
        while ($fila = $resultado->fetch_assoc()) {
            $idEquipo = $fila['id_equipo'];
            if (!isset($equipos[$idEquipo])) {
                $equipos[$idEquipo] = [
                    'codigo_uci' => $fila['codigo_uci'],
                    'equipo'     => $fila['equipo'],
                    'tiempos'    => []
                ];
            }
            $equipos[$idEquipo]['tiempos'][$fila['etapa']][] = $fila['tiempo_segundos'];
        }
        $consulta->close();

        $totales = [];
        foreach ($equipos as $idEquipo => $equipo) {
            $total = 0;
            foreach ($equipo['tiempos'] as $tiemposEtapa) {
                $total += array_sum(array_slice($tiemposEtapa, 0, 3));
            }
            $totales[$idEquipo] = $total;
        }
        asort($totales);

        $clasificacion = [];
        $posicion = 1;
        foreach ($totales as $idEquipo => $total) {
            $clasificacion[] = [
                'posicion'   => $posicion,
                'codigo_uci' => $equipos[$idEquipo]['codigo_uci'],
                'equipo'     => $equipos[$idEquipo]['equipo'],
                'tiempo'     => sprintf("%02d:%02d:%02d", intdiv($total, 3600), intdiv($total % 3600, 60), $total % 60)
            ];
            $posicion++;
        }

        return $clasificacion;
    }


    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
