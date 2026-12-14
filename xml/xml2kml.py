import xml.etree.ElementTree as ET


class Kml(object):

    def __init__(self):
        self.raiz = ET.Element('kml', xmlns="http://www.opengis.net/kml/2.2")
        self.doc = ET.SubElement(self.raiz, 'Document')

    def addPlacemark(self, nombre, descripcion, long, lat, alt, modoAltitud):
        pm = ET.SubElement(self.doc, 'Placemark')
        ET.SubElement(pm, 'name').text = nombre
        ET.SubElement(pm, 'description').text = descripcion
        punto = ET.SubElement(pm, 'Point')
        ET.SubElement(punto, 'coordinates').text = '{},{},{}'.format(long, lat, alt)
        ET.SubElement(punto, 'altitudeMode').text = modoAltitud

    def addLineString(self, nombre, extrude, tesela, listaCoordenadas, modoAltitud, color, ancho):
        ET.SubElement(self.doc, 'name').text = nombre
        pm = ET.SubElement(self.doc, 'Placemark')
        ls = ET.SubElement(pm, 'LineString')
        ET.SubElement(ls, 'extrude').text = extrude
        ET.SubElement(ls, 'tessellate').text = tesela
        ET.SubElement(ls, 'coordinates').text = listaCoordenadas
        ET.SubElement(ls, 'altitudeMode').text = modoAltitud

        estilo = ET.SubElement(pm, 'Style')
        linea = ET.SubElement(estilo, 'LineStyle')
        ET.SubElement(linea, 'color').text = color
        ET.SubElement(linea, 'width').text = ancho

    def escribir(self, nombreArchivoKML):
        arbol = ET.ElementTree(self.raiz)
        ET.indent(arbol)
        arbol.write(nombreArchivoKML, encoding='utf-8', xml_declaration=True)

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


def coordenadas(nodo, ns):
    longitud = nodo.find(ns + 'coordenadas/' + ns + 'longitudCord').text.strip()
    latitud = nodo.find(ns + 'coordenadas/' + ns + 'latitud').text.strip()
    altitud = nodo.find(ns + 'coordenadas/' + ns + 'altitud').text.strip()
    return longitud, latitud, altitud


def main():
    archivoXML = "etapaEsquema.xml"
    archivoKML = "etapa.kml"

    # Espacio de nombres del XML (definido en etapa.xsd)
    ns = '{http://www.uniovi.es}'

    raiz = leerXML(archivoXML)
    nuevoKML = Kml()
    modo = 'clampToGround'

    # (distancia, longitud, latitud, altitud) de cada punto, para dibujar la ruta en orden
    recorrido = []

    salida = raiz.find(ns + 'salida')
    longitud, latitud, altitud = coordenadas(salida, ns)
    nuevoKML.addPlacemark('Salida: ' + salida.find(ns + 'lugar').text.strip(),
                          'Km 0 - Altitud ' + altitud + ' m',
                          longitud, latitud, altitud, modo)
    recorrido.append((0.0, longitud, latitud, altitud))

    # Puertos y sprints
    for hito in raiz.findall(ns + 'hitos/*'):
        longitud, latitud, altitud = coordenadas(hito, ns)
        distancia = float(hito.find(ns + 'distancia').text)
        nombre = hito.find(ns + 'nombre').text.strip()
        nuevoKML.addPlacemark(nombre,
                              'Km ' + str(distancia) + ' - Altitud ' + altitud + ' m',
                              longitud, latitud, altitud, modo)
        recorrido.append((distancia, longitud, latitud, altitud))

    for punto in raiz.findall(ns + 'puntos/' + ns + 'punto'):
        longitud, latitud, altitud = coordenadas(punto, ns)
        distancia = float(punto.find(ns + 'distancia').text)
        nodoNombre = punto.find(ns + 'nombre')
        if nodoNombre != None:
            nombre = nodoNombre.text.strip()
        else:
            nombre = 'Km ' + str(distancia)
        nuevoKML.addPlacemark(nombre,
                              'Km ' + str(distancia) + ' - Altitud ' + altitud + ' m',
                              longitud, latitud, altitud, modo)
        recorrido.append((distancia, longitud, latitud, altitud))

    meta = raiz.find(ns + 'meta')
    longitud, latitud, altitud = coordenadas(meta, ns)
    distanciaTotal = float(raiz.find(ns + 'longitud').text)
    nuevoKML.addPlacemark('Meta: ' + meta.find(ns + 'lugar').text.strip(),
                          'Km ' + str(distanciaTotal) + ' - Altitud ' + altitud + ' m',
                          longitud, latitud, altitud, modo)
    recorrido.append((distanciaTotal, longitud, latitud, altitud))

    recorrido.sort()

    listaCoordenadas = ""
    for distancia, longitud, latitud, altitud in recorrido:
        listaCoordenadas = listaCoordenadas + longitud + ',' + latitud + ',' + altitud + '\n'

    nombreEtapa = raiz.find(ns + 'nombre').text.strip()
    nuevoKML.addLineString(nombreEtapa, "1", "1", listaCoordenadas, modo, 'ff0000ff', "5")

    nuevoKML.ver()
    nuevoKML.escribir(archivoKML)
    print("Creado el archivo: ", archivoKML)


if __name__ == "__main__":
    main()