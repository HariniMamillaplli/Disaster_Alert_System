/*// API Configuration
const API_BASE_URL = 'http://localhost:8082/api';

// API Service
const api = {
    // Base request method
    async request(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const config = {
            ...options,
            headers
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            const data = await response.json();
            
            if (!response.ok) {
                const text = await response.text();
                console.log('Error response:', text);
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return data;

            const text = await response.text();
            if (!text) {
                throw new Error('Empty response from server');
            }
        
            //const data = JSON.parse(text);
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    // GET request
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },
    
    // POST request
    post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    // PUT request
    put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    // DELETE request
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
};

// WebSocket Service
const websocket = {
    stompClient: null,
    
    connect(callbacks) {
        const socket = new SockJS(`${API_BASE_URL}/ws`);
        this.stompClient = Stomp.over(socket);
        
        this.stompClient.connect({}, function(frame) {
            console.log('Connected: ' + frame);
            
            if (callbacks.onConnect) {
                callbacks.onConnect();
            }
        }, function(error) {
            console.error('WebSocket error:', error);
            if (callbacks.onError) {
                callbacks.onError(error);
            }
        });
    },
    
    subscribe(destination, callback) {
        if (this.stompClient) {
            return this.stompClient.subscribe(destination, function(message) {
                callback(JSON.parse(message.body));
            });
        }
    },
    
    send(destination, message) {
        if (this.stompClient) {
            this.stompClient.send(destination, {}, JSON.stringify(message));
        }
    },
    
    disconnect() {
        if (this.stompClient) {
            this.stompClient.disconnect();
        }
    }
};

// Map Service
const mapService = {
    map: null,
    markers: [],
    
    async initMap(elementId, options = {}) {
        try {
            const response = await api.get('/map/key');
            const apiKey = response.apiKey;
            
            // Load Google Maps script
            await this.loadGoogleMapsScript(apiKey);
            
            // Initialize map
            this.map = new google.maps.Map(document.getElementById(elementId), {
                center: options.center || { lat: 20.5937, lng: 78.9629 }, // India
                zoom: options.zoom || 5,
                styles: [
                    {
                        featureType: 'poi',
                        elementType: 'labels',
                        stylers: [{ visibility: 'off' }]
                    }
                ],
                ...options
            });
            
            return this.map;
        } catch (error) {
            console.error('Error initializing map:', error);
            throw error;
        }
    },
    
    loadGoogleMapsScript(apiKey) {
        return new Promise((resolve, reject) => {
            if (window.google && window.google.maps) {
                resolve();
                return;
            }
            
            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
            script.async = true;
            script.defer = true;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    },
    
    addMarker(position, options = {}) {
        const marker = new google.maps.Marker({
            position,
            map: this.map,
            ...options
        });
        
        if (options.infoWindow) {
            const infoWindow = new google.maps.InfoWindow({
                content: options.infoWindow
            });
            
            marker.addListener('click', () => {
                infoWindow.open(this.map, marker);
            });
        }
        
        this.markers.push(marker);
        return marker;
    },
    
    addDisasterMarkers(disasters) {
        disasters.forEach(disaster => {
            if (disaster.latitude && disaster.longitude) {
                const color = this.getDisasterColor(disaster.severity);
                
                this.addMarker(
                    { lat: disaster.latitude, lng: disaster.longitude },
                    {
                        icon: {
                            path: google.maps.SymbolPath.CIRCLE,
                            scale: 10,
                            fillColor: color,
                            fillOpacity: 0.8,
                            strokeColor: '#ffffff',
                            strokeWeight: 2
                        },
                        infoWindow: `
                            <div class="map-info-window">
                                <h4>${disaster.name}</h4>
                                <p><strong>Type:</strong> ${disaster.type}</p>
                                <p><strong>Severity:</strong> ${disaster.severity}</p>
                                <p><strong>Region:</strong> ${disaster.region}</p>
                                <p>${disaster.description}</p>
                            </div>
                        `
                    }
                );
            }
        });
    },
    
    getDisasterColor(severity) {
        switch(severity?.toUpperCase()) {
            case 'CRITICAL': return '#dc2626';
            case 'HIGH': return '#f97316';
            case 'MEDIUM': return '#eab308';
            case 'LOW': return '#22c55e';
            default: return '#6b7280';
        }
    },
    
    clearMarkers() {
        this.markers.forEach(marker => marker.setMap(null));
        this.markers = [];
    },
    
    async loadMapData() {
        try {
            const response = await api.get('/map/data');
            this.clearMarkers();
            this.addDisasterMarkers(response.disasters);
            return response;
        } catch (error) {
            console.error('Error loading map data:', error);
            throw error;
        }
    }
};

// Auth Service
const auth = {
    async login(email, password) {
        try {
            const data = await api.post('/auth/login', { email, password });
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify({
                email: data.email,
                role: data.role,
                fullName: data.fullName
            }));
            return { success: true, data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },
    
    async register(userData) {
        try {
            const data = await api.post('/auth/register', userData);
            return { success: true, data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },
    
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login.html';
    },
    
    getCurrentUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },
    
    isAuthenticated() {
        return !!localStorage.getItem('token');
    },
    
    hasRole(role) {
        const user = this.getCurrentUser();
        return user && user.role === role;
    }
};

// Export services
window.api = api;
window.websocket = websocket;
window.mapService = mapService;
window.auth = auth;

// For login endpoint
fetch(`${API_BASE_URL}/auth/login`, {  // or whatever your login endpoint is
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify({
        email: 'admin@example.com',
        password: 'Admin@123'
    })
})

fetch('/api/register', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({test: true})
})
.then(res => res.text())
.then(text => console.log('Response:', text))
.catch(err => console.error('Error:', err));
*/


/*
// API Configuration
const API_BASE_URL = 'http://localhost:8082/api';

// API Service
const api = {
    async request(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const config = {
            ...options,
            headers
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            
            const text = await response.text();
            
            if (!response.ok) {
                let errorMessage;
                try {
                    const errorData = JSON.parse(text);
                    errorMessage = errorData.message || `HTTP error! status: ${response.status}`;
                } catch {
                    errorMessage = text || `HTTP error! status: ${response.status}`;
                }
                throw new Error(errorMessage);
            }
            
            if (!text) {
                return { success: true };
            }
            
            try {
                return JSON.parse(text);
            } catch {
                return { success: true, data: text };
            }
            
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },
    
    post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
};

// Auth Service
const auth = {
    async register(userData) {
        try {
            const { confirmPassword, ...dataToSend } = userData;
            const response = await api.post('/auth/register', dataToSend);
            return { success: true, data: response };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },
    
    async login(email, password) {
        try {
            const data = await api.post('/auth/login', { email, password });
            if (data.token) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
            }
            return { success: true, data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },
    
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login.html';
    },
    
    getCurrentUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },
    
    isAuthenticated() {
        return !!localStorage.getItem('token');
    }
};

window.api = api;
window.auth = auth;*/


// API Configuration
const API_BASE_URL = 'http://localhost:8082/api';

// API Service
const api = {
    async request(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const config = {
            ...options,
            headers
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            
            const text = await response.text();
            
            if (!response.ok) {
                let errorMessage;
                try {
                    const errorData = JSON.parse(text);
                    errorMessage = errorData.message || `HTTP error! status: ${response.status}`;
                } catch {
                    errorMessage = text || `HTTP error! status: ${response.status}`;
                }
                throw new Error(errorMessage);
            }
            
            if (!text) {
                return { success: true };
            }
            
            try {
                return JSON.parse(text);
            } catch {
                return { success: true, data: text };
            }
            
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },
    
    post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
};

// Auth Service
const auth = {
    async register(userData) {
        try {
            const { confirmPassword, ...dataToSend } = userData;
            const response = await api.post('/auth/register', dataToSend);
            
            // Store registration data for demo if no token received
            if (!response.token) {
                const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
                users.push({
                    ...dataToSend,
                    registeredAt: new Date().toISOString()
                });
                localStorage.setItem('registeredUsers', JSON.stringify(users));
            }
            
            return { success: true, data: response };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },
    
    async login(email, password) {
        try {
            const data = await api.post('/auth/login', { email, password });
            
            if (data.token) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
            } else {
                // Demo login - check localStorage
                const users = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
                const user = users.find(u => u.email === email && u.password === password);
                
                if (user) {
                    const userData = {
                        id: Date.now(),
                        email: user.email,
                        fullName: user.fullName,
                        role: user.role,
                        phone: user.phone,
                        region: user.region
                    };
                    localStorage.setItem('user', JSON.stringify(userData));
                    localStorage.setItem('token', 'demo-token-' + Date.now());
                    return { success: true, data: { user: userData, token: 'demo-token' } };
                } else {
                    throw new Error('Invalid credentials');
                }
            }
            
            return { success: true, data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    },
    
    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    },
    
    getCurrentUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },
    
    isAuthenticated() {
        return !!localStorage.getItem('token');
    },
    
    // Role-based redirection
    getDashboardByRole(role) {
        const dashboards = {
            'Admin': 'admin-dashboard.html',
            'Manager': 'manager-dashboard.html',
            'User': 'user-dashboard.html',
            'Viewer': 'viewer-dashboard.html'
        };
        return dashboards[role] || 'dashboard.html';
    },
    
    redirectToDashboard() {
        const user = this.getCurrentUser();
        if (user && user.role) {
            window.location.href = this.getDashboardByRole(user.role);
        } else {
            window.location.href = 'dashboard.html';
        }
    }
};

window.api = api;
window.auth = auth;