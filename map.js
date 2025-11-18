let innerMap;
let place;
let marker;
const DEFAULT_CENTER = { lat: 18.473, lng: -69.941 }; // Centro de la Rep. Dominicana

/**
 * Carga todas las librerías necesarias de Google Maps y obtiene el mapa interno.
 * @returns {Promise<{Map: any, AdvancedMarkerElement: any, places: any}>} Las librerías importadas.
 */
async function loadLibrariesAndGetMap() {
    // Importa todas las librerías en una sola llamada Promise.all
    const [
        { Map },
        { AdvancedMarkerElement },
        placesLib
    ] = await Promise.all([
        google.maps.importLibrary("maps"),
        google.maps.importLibrary("marker"),
        google.maps.importLibrary("places"),
    ]);

    // Obtener el elemento gmp-map y su mapa interno solo una vez
    const mapElement = document.querySelector("gmp-map");
    innerMap = mapElement ? mapElement.innerMap : null;

    if (!innerMap) {
        console.error("No se pudo encontrar el mapa interno de gmp-map.");
    }

    return { Map, AdvancedMarkerElement, places: placesLib };
}

/**
 * Inicializa el mapa y añade el marcador inicial.
 * @param {object} libs - Las librerías de Google Maps.
 */
function initMap(libs) {
    if (!innerMap) return;

    // Set map options.
    innerMap.setOptions({
        mapTypeControl: false,
        center: DEFAULT_CENTER,
        zoom: 10,
        
    });

    // Add a marker positioned at the map center.
    // Usamos 'libs.AdvancedMarkerElement'
   marker = new libs.AdvancedMarkerElement({
        map: innerMap,
        position: innerMap.getCenter(), // Usa el centro que acabamos de establecer
        title: "República Dominicana",
    });
}

/**
 * Inicializa el autocompletado de lugares.
 */
function setupPlaceAutocomplete() {
    if (!innerMap) return;

    // No necesitamos importar la librería 'places' de nuevo, ya está cargada.
    const placeAutocomplete = new google.maps.places.PlaceAutocompleteElement({
        includedRegionCodes: ['do'] // Búsqueda limitada al país.
    });

    placeAutocomplete.classList.add('place-search');
    
    // Anexar al contenedor o al body. Se usa el contenedor para mejor estructura.
    const container = document.getElementById('place-search-container');
    if (container) {
        container.appendChild(placeAutocomplete);
    } else {
        document.body.appendChild(placeAutocomplete);
    }

    // Add the gmp-placeselect listener, and display the results.
    // @ts-ignore
    placeAutocomplete.addEventListener('gmp-select', async ({ placePrediction }) => {
        place = placePrediction.toPlace();
        await place.fetchFields({ fields: ['location'] });
        if (marker) {
            marker.position = place.location; // Mueve el marcador al actualizar la ubicacion.
          
        }
        
        innerMap.setCenter(place.location);
        innerMap.setZoom(19);

    });
}

/**
 * Función principal para iniciar la aplicación.
 */
async function main() {
    const libs = await loadLibrariesAndGetMap();
    initMap(libs);
    setupPlaceAutocomplete();
}

main();
