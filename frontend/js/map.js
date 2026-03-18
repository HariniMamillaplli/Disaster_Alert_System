// Enhanced Map Service with additional features

const mapService = {
    map: null,
    markers: [],
    heatmap: null,
    directionsService: null,
    directionsRenderer: null,
    
    // Initialize map with additional options
    async initMap(elementId, options = {}) {
        try {
            const response = await api.get('/map/key');
            const apiKey = response.apiKey;
            
            await this.loadGoogleMapsScript(apiKey);
            
            const defaultOptions = {
                center: { lat: 20.5937, lng: 78.9629 },
                zoom: 5,
                mapTypeId: google.maps.MapTypeId.ROADMAP,
                mapTypeControl: true,
                fullscreenControl: true,
                streetViewControl: true,
                zoomControl: true,
                styles: [
                    {
                        featureType: 'poi',
                        elementType: 'labels',
                        stylers: [{ visibility: 'off' }]
                    }
                ]
            };
            
            this.map = new google.maps.Map(
                document.getElementById(elementId),
                { ...defaultOptions, ...options }
            );
            
            // Initialize services
            this.directionsService = new google.maps.DirectionsService();
            this.directionsRenderer = new google.maps.DirectionsRenderer({
                map: this.map,
                suppressMarkers: true
            });
            
            return this.map;
        } catch (error) {
            console.error('Error initializing map:', error);
            throw error;
        }
    },
    
    // Add heatmap layer
    addHeatmap(data) {
        if (this.heatmap) {
            this.heatmap.setMap(null);
        }
        
        const heatmapData = data.map(point => ({
            location: new google.maps.LatLng(point.lat, point.lng),
            weight: point.weight || 1
        }));
        
        this.heatmap = new google.maps.visualization.HeatmapLayer({
            data: heatmapData,
            map: this.map,
            radius: 30,
            opacity: 0.6
        });
    },
    
    // Calculate route
    calculateRoute(origin, destination, waypoints = []) {
        return new Promise((resolve, reject) => {
            this.directionsService.route({
                origin: origin,
                destination: destination,
                waypoints: waypoints.map(wp => ({
                    location: wp,
                    stopover: true
                })),
                travelMode: google.maps.TravelMode.DRIVING,
                optimizeWaypoints: true
            }, (response, status) => {
                if (status === 'OK') {
                    this.directionsRenderer.setDirections(response);
                    resolve(response);
                } else {
                    reject(status);
                }
            });
        });
    },
    
    // Search places
    searchPlaces(query, callback) {
        const service = new google.maps.places.PlacesService(this.map);
        
        const request = {
            query: query,
            fields: ['name', 'geometry', 'formatted_address']
        };
        
        service.textSearch(request, (results, status) => {
            if (status === google.maps.places.PlacesServiceStatus.OK) {
                callback(results);
            }
        });
    },
    
    // Get elevation
    getElevation(lat, lng) {
        const elevator = new google.maps.ElevationService();
        
        return new Promise((resolve, reject) => {
            elevator.getElevationForLocations({
                locations: [new google.maps.LatLng(lat, lng)]
            }, (results, status) => {
                if (status === 'OK' && results[0]) {
                    resolve(results[0].elevation);
                } else {
                    reject(status);
                }
            });
        });
    },
    
    // Draw circle
    drawCircle(center, radius, options = {}) {
        return new google.maps.Circle({
            center: center,
            radius: radius,
            map: this.map,
            fillColor: options.fillColor || '#2563eb',
            fillOpacity: options.fillOpacity || 0.2,
            strokeColor: options.strokeColor || '#2563eb',
            strokeWeight: options.strokeWeight || 2,
            ...options
        });
    },
    
    // Draw polygon
    drawPolygon(paths, options = {}) {
        return new google.maps.Polygon({
            paths: paths,
            map: this.map,
            fillColor: options.fillColor || '#2563eb',
            fillOpacity: options.fillOpacity || 0.3,
            strokeColor: options.strokeColor || '#2563eb',
            strokeWeight: options.strokeWeight || 2,
            ...options
        });
    },
    
    // Get distance matrix
    getDistanceMatrix(origins, destinations) {
        const service = new google.maps.DistanceMatrixService();
        
        return new Promise((resolve, reject) => {
            service.getDistanceMatrix({
                origins: origins,
                destinations: destinations,
                travelMode: google.maps.TravelMode.DRIVING,
                unitSystem: google.maps.UnitSystem.METRIC
            }, (response, status) => {
                if (status === 'OK') {
                    resolve(response);
                } else {
                    reject(status);
                }
            });
        });
    },
    
    // Geocode address
    geocodeAddress(address) {
        const geocoder = new google.maps.Geocoder();
        
        return new Promise((resolve, reject) => {
            geocoder.geocode({ address: address }, (results, status) => {
                if (status === 'OK') {
                    resolve(results[0].geometry.location);
                } else {
                    reject(status);
                }
            });
        });
    },
    
    // Reverse geocode
    reverseGeocode(lat, lng) {
        const geocoder = new google.maps.Geocoder();
        
        return new Promise((resolve, reject) => {
            geocoder.geocode({
                location: { lat: lat, lng: lng }
            }, (results, status) => {
                if (status === 'OK') {
                    resolve(results[0].formatted_address);
                } else {
                    reject(status);
                }
            });
        });
    }
};