# Documento Maestro de Especificación Técnica y de Diseño: Sistema Web "Punto Morado"

Este documento sirve como la guía base para el desarrollo, diseño y arquitectura del sistema web **Punto Morado**, una plataforma pensada para brindar seguridad, orientación y asistencia inmediata a mujeres en situaciones de riesgo durante sus trayectos.

## 1. Visión General del Proyecto

El sistema consiste en una aplicación web móvil optimizada (*Mobile-First*) que permite a las usuarias visualizar espacios geográficos seguros (Puntos Morados) donde pueden resguardarse de manera temporal. La premisa fundamental del sistema es la inmediatez, la claridad y la usabilidad bajo condiciones de alto estrés.

## 2. Guía de Diseño: Accesibilidad y Minimalismo

Para garantizar que la aplicación sea de utilidad en situaciones críticas, la interfaz debe mitigar cualquier tipo de fricción o confusión visual.

### Principios de Diseño

* **Minimalismo Absoluto:** Reducción al mínimo de elementos decorativos. Cada componente en pantalla debe tener una función clara. Se evitarán los bloques extensos de texto, priorizando íconos universales y lectura escaneable.
* **Arquitectura Limpia:** Distribución de espacios en pantalla que evite la sobrecarga cognitiva. Los flujos deben resolverse en un máximo de dos pasos.

### Identidad Visual y Tipografía

* **Tipografía:** Se implementará **Montserrat** como fuente principal del sistema. Su geometría limpia y excelente legibilidad en diferentes escalas asegura que los textos sean completamente visibles en pantallas de alta o baja resolución y durante el movimiento.
* **Paleta de Colores:** Una base sofisticada y sobria basada en tonos neutros (grises oscuros y blancos rotos) para el fondo y la estructura general, permitiendo que el **color morado de alta visibilidad** actúe estrictamente como el color de acento para los puntos seguros y elementos críticos.

### Criterios de Accesibilidad (WCAG)

* **Contraste Elevado:** Todos los elementos interactivos y textos deben cumplir con una relación de contraste mínima de 4.5:1 para asegurar su visualización en exteriores o bajo luz solar directa.
* **Zonas de Contacto Amplias:** Los botones e íconos interactivos tendrán un área táctil mínima de `48px x 48px` para evitar errores de pulsación.
* **Compatibilidad:** Estructura HTML semántica para facilitar el uso de lectores de pantalla y herramientas de asistencia.

## 3. Especificación de Pantallas

El sistema web se compone de dos interfaces principales, diseñadas para una transición fluida e inmediata entre ellas.

### Pantalla 1: Mapa Interactivo de Puntos Morados

Es la pantalla de inicio por defecto de la aplicación. Su objetivo es mostrar el entorno de la usuaria en tiempo real y trazar rutas seguras.

* **Componente Base:** Un lienzo de mapa a pantalla completa integrado mediante una API de mapas (como Google Maps API, Mapbox o Leaflet).
* **Estilo del Mapa:** Configuración de mapa minimalista o con tonos atenuados para que los marcadores de los "Puntos Morados" contrasten inmediatamente.
* **Funcionalidades:**
* Geolocalización automática del dispositivo con actualización en tiempo real durante el trayecto.
* Marcadores interactivos que, al ser pulsados, muestran información básica en una tarjeta inferior (ej. Nombre del lugar, horario de atención, distancia).


* **Datos para el Prototipo (Piloto Cuernavaca):**
Para efectos del desarrollo inicial y validación del prototipo, se precargará un punto geográfico específico:
* **Establecimiento:** Tienda Oxxo.
* **Ubicación:** Cuernavaca, Morelos (Coordenadas aproximadas del centro/zona piloto seleccionada para pruebas de carga de marcadores).


### Pantalla 2: Módulo de Botón de Pánico

Un acceso directo y persistente desde la pantalla principal que lleva a una interfaz de emergencia de un solo toque.

* **Interfaz:** Una pantalla limpia con un fondo de alto contraste que aloja un botón central de gran escala dedicado a la asistencia inmediata.
* **Comportamiento Técnico (Enlace Directo):** Al activar el botón de pánico, el sistema web no generará flujos intermedios ni diálogos de confirmación complejos dentro de la aplicación. Utilizará el protocolo nativo de llamadas para interactuar directamente con el hardware del teléfono.
* **Implementación:** Uso del esquema de URI telefónico estándar:
```html
<a href="tel:911" class="btn-panic">Llamar al 911</a>

```

Esto abrirá de inmediato la aplicación de teléfono predeterminada del dispositivo con el número **911** precargado, reduciendo a un solo toque la llamada de auxilio.

## 4. Requerimientos Técnicos y de Integración

* **Compatibilidad:** Funcionalidad completa en navegadores modernos (Safari, Chrome, Firefox) tanto en iOS como en Android.
* **Consumo de API:** Capacidad de interactuar de forma ligera con el backend para recuperar las coordenadas de los Puntos Morados en formato JSON estructurado:
```json
{
  "id": "oxxo_cuernavaca_01",
  "nombre": "Oxxo - Piloto Cuernavaca",
  "direccion": "Av. Morelos, Centro, Cuernavaca, Mor.",
  "coordenadas": {
    "lat": 18.9219,
    "lng": -99.2347
  },
  "tipo": "Establecimiento Comercial Seguro"
}

```

* **Seguridad y Privacidad:** El manejo de la ubicación en tiempo real se procesará localmente en el navegador de la usuaria mediante la API de Geolocalización, asegurando la privacidad de los trayectos.