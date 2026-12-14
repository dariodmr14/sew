import xml.etree.ElementTree as ET


class Svg(object):

    def __init__(self, ancho, alto):
        self.raiz = ET.Element('svg', xmlns="http://www.w3.org/2000/svg", version="2.0",
                               width=ancho, height=alto,
                               viewBox='0 0 ' + ancho + ' ' + alto)

    def addRect(self, x, y, width, height, fill, strokeWidth, stroke):
        ET.SubElement(self.raiz, 'rect',
                      {'x': x, 'y': y, 'width': width, 'height': height,
                       'fill': fill, 'stroke-width': strokeWidth, 'stroke': stroke})

    def addCircle(self, cx, cy, r, fill):
        ET.SubElement(self.raiz, 'circle', {'cx': cx, 'cy': cy, 'r': r, 'fill': fill})

    def addLine(self, x1, y1, x2, y2, stroke, strokeWidth):
        ET.SubElement(self.raiz, 'line',
                      {'x1': x1, 'y1': y1, 'x2': x2, 'y2': y2,
                       'stroke': stroke, 'stroke-width': strokeWidth})

    def addPolyline(self, points, stroke, strokeWidth, fill):
        ET.SubElement(self.raiz, 'polyline',
                      {'points': points, 'stroke': stroke,
                       'stroke-width': strokeWidth, 'fill': fill})

    def addText(self, texto, x, y, fontFamily, fontSize, style):
        ET.SubElement(self.raiz, 'text',
                      {'x': x, 'y': y, 'font-family': fontFamily,
                       'font-size': fontSize, 'style': style}).text = texto

    def escribir(self, nombreArchivoSVG):
        arbol = ET.ElementTree(self.raiz)
        ET.indent(arbol)
        arbol.write(nombreArchivoSVG, encoding='utf-8', xml_declaration=True)

    def ver(self):
        print("\nElemento raiz = ", self.raiz.tag)
        if self.raiz.text != None:
            print("Contenido = ", self.raiz.text.strip('\n'))
        else:
            print("Contenido = ", self.raiz.text)
        print("Atributos = ", self.raiz.attrib)

        for hijo in self.raiz.findall('.//'):
            print("\nElemento = ", hijo.tag)
            if hijo.text != None:
                print("Contenido = ", hijo.text.strip('\n'))
            else:
                print("Contenido = ", hijo.text)
            print("Atributos = ", hijo.attrib)


# Tamaño del dibujo y zona donde va el perfil (en píxeles)
ANCHO = 1200
ALTO = 650
MARGEN_IZQ = 80
MARGEN_DER = 40
TECHO = 300          # y de la altitud máxima
SUELO = 580          # y de 0 m
ALTITUD_MAX = 1600


def leerXML(archivoXML):
    try:
        arbol = ET.parse(archivoXML)
    except IOError:
        print('No se encuentra el archivo ', archivoXML)
        exit()
    except ET.ParseError:
        print("Error procesando en el archivo XML = ", archivoXML)
        exit()
    return arbol.getroot()


def coordenadaX(km, longitudEtapa):
    return round(MARGEN_IZQ + km * (ANCHO - MARGEN_IZQ - MARGEN_DER) / longitudEtapa, 1)


def coordenadaY(metros):
    # En SVG el eje y crece hacia abajo, por eso se resta desde el suelo
    return round(SUELO - metros * (SUELO - TECHO) / ALTITUD_MAX, 1)


def leerPuntos(raiz, ns):
    # Devuelve (distancia, altitud, nombre) de todos los puntos, ordenados por distancia
    puntos = []

    salida = raiz.find(ns + 'salida')
    altitud = int(salida.find(ns + 'coordenadas/' + ns + 'altitud').text)
    puntos.append((0.0, altitud, 'Salida'))

    for nodo in raiz.findall(ns + 'hitos/*') + raiz.findall(ns + 'puntos/' + ns + 'punto'):
        distancia = float(nodo.find(ns + 'distancia').text)
        altitud = int(nodo.find(ns + 'coordenadas/' + ns + 'altitud').text)
        nodoNombre = nodo.find(ns + 'nombre')
        if nodoNombre != None:
            nombre = nodoNombre.text.strip()
        else:
            nombre = None
        puntos.append((distancia, altitud, nombre))

    meta = raiz.find(ns + 'meta')
    longitudEtapa = float(raiz.find(ns + 'longitud').text)
    altitud = int(meta.find(ns + 'coordenadas/' + ns + 'altitud').text)
    puntos.append((longitudEtapa, altitud, 'Meta'))

    puntos.sort(key=lambda punto: punto[0])

    # Puntos en el mismo km (un puerto en la meta) se juntan para que no se monten las etiquetas
    resultado = []
    for distancia, altitud, nombre in puntos:
        if len(resultado) > 0 and resultado[-1][0] == distancia:
            nombreAnterior = resultado[-1][2]
            if nombreAnterior != None and nombre != None:
                nombre = nombreAnterior + ' - ' + nombre
            elif nombreAnterior != None:
                nombre = nombreAnterior
            resultado[-1] = (distancia, altitud, nombre)
        else:
            resultado.append((distancia, altitud, nombre))
    return resultado


def main():
    archivoXML = "etapaEsquema.xml"
    archivoSVG = "altimetria.svg"

    # Espacio de nombres del XML (definido en etapa.xsd)
    ns = '{http://www.uniovi.es}'

    raiz = leerXML(archivoXML)
    longitudEtapa = float(raiz.find(ns + 'longitud').text)
    puntos = leerPuntos(raiz, ns)

    nuevoSVG = Svg(str(ANCHO), str(ALTO))
    nuevoSVG.addRect('0', '0', str(ANCHO), str(ALTO), 'white', '0', 'none')

    titulo = 'Etapa ' + raiz.find(ns + 'numero').text.strip() + ': ' + raiz.find(ns + 'nombre').text.strip()
    nuevoSVG.addText(titulo, str(ANCHO // 2), '30', 'Verdana', '18',
                     'text-anchor: middle; font-weight: bold')

    # Eje de altitudes cada 200 m
    for metros in range(0, ALTITUD_MAX + 1, 200):
        y = str(coordenadaY(metros))
        nuevoSVG.addLine(str(MARGEN_IZQ), y, str(ANCHO - MARGEN_DER), y, '#dddddd', '1')
        nuevoSVG.addText(str(metros) + ' m', str(MARGEN_IZQ - 8), y, 'Verdana', '11',
                         'text-anchor: end')

    # Eje de distancias cada 20 km
    for km in range(0, int(longitudEtapa) + 1, 20):
        x = str(coordenadaX(km, longitudEtapa))
        nuevoSVG.addText(str(km) + ' km', x, str(SUELO + 20), 'Verdana', '11',
                         'text-anchor: middle')

    # Perfil: se cierra la polilínea bajando hasta el suelo para poder rellenarla
    vertices = ""
    for distancia, altitud, nombre in puntos:
        vertices = vertices + str(coordenadaX(distancia, longitudEtapa)) + ',' + str(coordenadaY(altitud)) + ' '
    vertices = vertices + str(coordenadaX(longitudEtapa, longitudEtapa)) + ',' + str(SUELO) + ' '
    vertices = vertices + str(MARGEN_IZQ) + ',' + str(SUELO) + ' '
    vertices = vertices + str(coordenadaX(0, longitudEtapa)) + ',' + str(coordenadaY(puntos[0][1]))
    nuevoSVG.addPolyline(vertices, '#8b1a10', '2', '#e8a39d')

    for distancia, altitud, nombre in puntos:
        if nombre != None:
            x = str(coordenadaX(distancia, longitudEtapa))
            y = str(coordenadaY(altitud))
            nuevoSVG.addCircle(x, y, '4', '#8b1a10')
            nuevoSVG.addText(nombre + ' (' + str(altitud) + ' m)', x, str(TECHO - 10),
                             'Verdana', '11', 'writing-mode: vertical-rl; text-anchor: end')

    desnivel = raiz.find(ns + 'desnivel').text.strip()
    nuevoSVG.addText('Longitud: ' + str(longitudEtapa) + ' km - Desnivel acumulado: ' + desnivel + ' m',
                     str(ANCHO // 2), str(ALTO - 15), 'Verdana', '13',
                     'text-anchor: middle; font-weight: bold')

    nuevoSVG.ver()
    nuevoSVG.escribir(archivoSVG)
    print("Creado el archivo: ", archivoSVG)


if __name__ == "__main__":
    main()