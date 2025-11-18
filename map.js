"use strict";

let innerMap;
let place;
let marker;
const DEFAULT_CENTER = { lat: 18.473, lng: -69.941 }; // Santo Domingo

function initApp() {
    // 1. Obtener el mapa interno, que ahora es necesario aquí
    const mapElement = document.querySelector("gmp-map");
    innerMap = mapElement ? mapElement.innerMap : null;

    if (!innerMap) {
        console.error("No se pudo encontrar el mapa interno de gmp-map.");
        return;
    }

    initMapMarkers();
    setupPlaceAutocomplete();
}


function initMapMarkers() {
    // Set map options.
    innerMap.setOptions({
        mapTypeControl: false,
        center: DEFAULT_CENTER,
    });

    // 🚩 CREACIÓN: Usa 'google.maps.marker' directamente
    marker = new google.maps.marker.AdvancedMarkerElement({
        map: innerMap,
        position: innerMap.getCenter(),
        title: "República Dominicana (Centro Inicial)",
    });
}


function setupPlaceAutocomplete() {
    // 🚩 CREACIÓN: Usa 'google.maps.places' directamente
    const placeAutocomplete = new google.maps.places.PlaceAutocompleteElement({
        includedRegionCodes: ['do']
    });

    placeAutocomplete.classList.add('place-search');
    
    const container = document.getElementById('place-search-container');
    if (container) {
        container.appendChild(placeAutocomplete);
    } else {
        document.body.appendChild(placeAutocomplete);
    }

    // Add the gmp-placeselect listener, and display the results.
    //@ts-ignore
    placeAutocomplete.addEventListener('gmp-select', async ({ placePrediction }) => {
        place = placePrediction.toPlace();
        
        await place.fetchFields({ fields: ['displayName', 'location'] });
        
        // Mueve el marcador a la nueva ubicación
        if (marker) {
            marker.position = place.location;
            marker.title = place.displayName;
        }
        
        // Centra el mapa y hace zoom
        innerMap.setCenter(place.location);
        innerMap.setZoom(15);
    });
}
