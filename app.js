// app.js
// Lógica principal de la aplicación web "Punto Morado"

// Elementos del DOM
const mapContainer = document.getElementById('map');
const btnAbrirPanico = document.getElementById('btn-abrir-panico');
const btnCerrarPanico = document.getElementById('btn-cerrar-panico');
const pantallaPanico = document.getElementById('pantalla-panico');

const infoCard = document.getElementById('info-card');
const btnCerrarCard = document.getElementById('btn-cerrar-card');
const cardNombre = document.getElementById('card-nombre');
const cardDireccion = document.getElementById('card-direccion');
const cardTipo = document.getElementById('card-tipo');

const btnMiUbicacion = document.getElementById('btn-mi-ubicacion');

// Variables de Estado
let map;
let db;

// --- 1. Inicialización de la Base de Datos (IndexedDB) ---
// Simulamos el comportamiento de SQLite localmente para que el usuario pueda agregar datos en el prototipo
function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('PuntoMoradoDB', 1);

        request.onerror = (event) => {
            console.error("Error al abrir IndexedDB", event);
            reject("Error de BD");
        };

        request.onupgradeneeded = (event) => {
            db = event.target.result;
            // Crear la tabla (object store) "puntos_seguros"
            if (!db.objectStoreNames.contains("puntos_seguros")) {
                db.createObjectStore("puntos_seguros", { keyPath: "id" });
            }
        };

        request.onsuccess = (event) => {
            db = event.target.result;
            resolve();
        };
    });
}

// Función para obtener los puntos de la BD
function getPuntos() {
    return new Promise((resolve) => {
        const transaction = db.transaction(["puntos_seguros"], "readonly");
        const objectStore = transaction.objectStore("puntos_seguros");
        const request = objectStore.getAll();
        
        request.onsuccess = (event) => {
            resolve(event.target.result);
        };
    });
}

// Función para cargar datos desde ubicaciones.js (variable global)
async function cargarDatosJSON() {
    try {
        const data = window.DATOS_UBICACIONES;
        if (!data) return;
        const tipoGlobal = data.tipo || "Punto Seguro";
        
        const transaction = db.transaction(["puntos_seguros"], "readwrite");
        const objectStore = transaction.objectStore("puntos_seguros");
        
        // Limpiar puntos anteriores para evitar duplicados en recargas
        objectStore.clear();
        
        data.ubicaciones.forEach((item, index) => {
            const puntoId = "oxxo_importado_" + index;
            const punto = {
                id: puntoId,
                nombre: item.nombre,
                direccion: item.direccion,
                coordenadas: { lat: item.lat, lng: item.lng },
                tipo: tipoGlobal
            };
            objectStore.put(punto);
        });
        
        return new Promise(resolve => {
            transaction.oncomplete = () => resolve();
        });
    } catch (e) {
        console.warn("No se pudo cargar datos de ubicaciones.js", e);
    }
}

// (Opcional) Función para agregar un nuevo punto programáticamente en consola para pruebas
window.agregarPunto = function(id, nombre, direccion, lat, lng, tipo) {
    const nuevoPunto = {
        id: id || Date.now().toString(),
        nombre: nombre,
        direccion: direccion,
        coordenadas: { lat: lat, lng: lng },
        tipo: tipo || "Punto Seguro"
    };
    
    const transaction = db.transaction(["puntos_seguros"], "readwrite");
    const objectStore = transaction.objectStore("puntos_seguros");
    const request = objectStore.add(nuevoPunto);
    
    request.onsuccess = () => {
        console.log("Punto agregado correctamente:", nuevoPunto);
        alert("Punto agregado. Recarga la página para verlo.");
    };
}


// --- 2. Inicialización del Mapa (Leaflet) ---
async function initMap() {
    // Coordenadas iniciales por defecto (Cuernavaca Centro aprox.)
    const startCoords = [18.9219, -99.2347];
    
    map = L.map('map', {
        zoomControl: false // Desactivamos el control por defecto para una UI más limpia
    }).setView(startCoords, 15);

    // Cargar tiles de OpenStreetMap (estilo atenuado/claro)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);

    // Intento de Geolocalización del usuario
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const userCoords = [position.coords.latitude, position.coords.longitude];
                map.setView(userCoords, 16);
                
                // Marcador del usuario (Punto azul simple)
                L.circleMarker(userCoords, {
                    color: '#2196F3',
                    fillColor: '#2196F3',
                    fillOpacity: 1,
                    radius: 8
                }).addTo(map);
            },
            (error) => {
                console.warn("Geolocalización no permitida o falló", error);
            }
        );
    }

    // Cargar puntos desde la base de datos local e integrarlos al mapa
    const puntos = await getPuntos();
    
    // Icono personalizado morado
    const customIcon = L.divIcon({
        className: 'custom-marker',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });

    puntos.forEach(punto => {
        const marker = L.marker([punto.coordenadas.lat, punto.coordenadas.lng], { icon: customIcon })
            .addTo(map);
            
        // Evento al tocar el marcador
        marker.on('click', () => {
            mostrarInfoCard(punto);
        });
    });
}

// --- 3. Lógica de UI ---

function mostrarInfoCard(punto) {
    cardNombre.textContent = punto.nombre;
    cardDireccion.textContent = punto.direccion;
    cardTipo.textContent = punto.tipo;
    
    infoCard.classList.remove('oculta');
}

function ocultarInfoCard() {
    infoCard.classList.add('oculta');
}

// Event Listeners
btnCerrarCard.addEventListener('click', ocultarInfoCard);

// Al tocar el mapa (fuera del marcador), cerrar la tarjeta
mapContainer.addEventListener('click', (e) => {
    // Solo cerrar si el click es directamente en el mapa (Leaflet intercepta clicks de marcadores)
    if(e.target.id === 'map') {
        ocultarInfoCard();
    }
});

// Botón Pánico
btnAbrirPanico.addEventListener('click', () => {
    pantallaPanico.classList.remove('oculta');
});

btnCerrarPanico.addEventListener('click', () => {
    pantallaPanico.classList.add('oculta');
});

// Botón de mi ubicación
btnMiUbicacion.addEventListener('click', () => {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const userCoords = [position.coords.latitude, position.coords.longitude];
                map.setView(userCoords, 16);
            },
            (error) => {
                console.warn("Geolocalización no permitida o falló", error);
                alert("No pudimos obtener tu ubicación. Verifica los permisos.");
            }
        );
    }
});

// --- Secuencia de Arranque ---
window.addEventListener('DOMContentLoaded', async () => {
    try {
        await initDB();
        await cargarDatosJSON(); // Cargar los puntos del archivo JSON a la BD
        await initMap();
        console.log("Aplicación Punto Morado inicializada con ubicaciones cargadas.");
        console.log("Para agregar puntos al prototipo, abre la consola y usa la función: window.agregarPunto(id, nombre, direccion, latitud, longitud, tipo)");
    } catch(err) {
        console.error("Error al arrancar la app", err);
    }
});
