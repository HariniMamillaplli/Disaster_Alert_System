// Citizen Dashboard Functions

// Load citizen overview
async function loadCitizenOverview() {
    try {
        const user = auth.getCurrentUser();
        
        // Load weather widget
        loadWeatherWidget(user.region);
        
        // Load active alerts
        await loadCitizenAlerts();
        
        // Load recent disasters
        loadRecentDisasters(user.region);
    } catch (error) {
        console.error('Error loading overview:', error);
    }
}

// Load weather widget
async function loadWeatherWidget(region) {
    try {
        // Using OpenWeatherMap API (you'll need to add your API key)
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${region}&units=metric&appid=YOUR_API_KEY`
        );
        const data = await response.json();
        
        const widget = document.getElementById('weatherWidget');
        widget.innerHTML = `
            <i class="fas fa-${getWeatherIcon(data.weather[0].main)}"></i>
            <div>
                <p class="temperature">${Math.round(data.main.temp)}°C</p>
                <p class="condition">${data.weather[0].description}</p>
            </div>
        `;
    } catch (error) {
        console.error('Error loading weather:', error);
    }
}

// Get weather icon
function getWeatherIcon(condition) {
    const icons = {
        'Clear': 'sun',
        'Clouds': 'cloud',
        'Rain': 'cloud-rain',
        'Thunderstorm': 'bolt',
        'Snow': 'snowflake',
        'Mist': 'smog'
    };
    return icons[condition] || 'cloud';
}

// Load citizen alerts
async function loadCitizenAlerts() {
    try {
        const user = auth.getCurrentUser();
        const alerts = await api.get(`/alerts/region/${user.region}`);
        
        const container = document.getElementById('activeAlertsList') || 
                         document.querySelector('.alerts-container');
        
        if (!container) return;
        
        if (alerts.length === 0) {
            container.innerHTML = '<p class="no-alerts">No active alerts in your area.</p>';
            return;
        }
        
        container.innerHTML = alerts.map(alert => `
            <div class="alert-card ${alert.severity.toLowerCase()}">
                <div class="alert-icon">
                    <i class="fas fa-${getAlertIcon(alert.disasterType)}"></i>
                </div>
                <div class="alert-content">
                    <h3>${alert.title}</h3>
                    <p>${alert.message}</p>
                    <div class="alert-meta">
                        <span class="severity ${alert.severity.toLowerCase()}">${alert.severity}</span>
                        <span class="time">${timeAgo(alert.createdAt)}</span>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Update alert count badge
        document.getElementById('alertCount').textContent = alerts.length;
    } catch (error) {
        console.error('Error loading alerts:', error);
    }
}

// Get alert icon
function getAlertIcon(type) {
    const icons = {
        'FLOOD': 'water',
        'EARTHQUAKE': 'mountain',
        'CYCLONE': 'wind',
        'FIRE': 'fire',
        'STORM': 'cloud-rain'
    };
    return icons[type] || 'exclamation-triangle';
}

// Load recent disasters
async function loadRecentDisasters(region) {
    try {
        const disasters = await api.get('/disasters');
        const recent = disasters
            .filter(d => d.region === region)
            .slice(0, 5);
        
        const container = document.getElementById('recentDisastersList');
        
        container.innerHTML = recent.map(disaster => `
            <div class="timeline-item">
                <div class="timeline-icon ${disaster.severity.toLowerCase()}">
                    <i class="fas fa-${getAlertIcon(disaster.type)}"></i>
                </div>
                <div class="timeline-content">
                    <h4>${disaster.name}</h4>
                    <p>${disaster.description || 'No description available'}</p>
                    <small>${timeAgo(disaster.startTime)}</small>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading recent disasters:', error);
    }
}

// Time ago formatter
function timeAgo(date) {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    const intervals = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60
    };
    
    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
        const interval = Math.floor(seconds / secondsInUnit);
        if (interval >= 1) {
            return interval + ' ' + unit + (interval === 1 ? '' : 's') + ' ago';
        }
    }
    
    return 'just now';
}

// Load citizen requests
async function loadCitizenRequests() {
    try {
        const requests = await api.get('/rescue/requests/my-requests');
        const container = document.getElementById('requestsList');
        
        if (requests.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <h3>No Rescue Requests</h3>
                    <p>You haven't made any rescue requests yet.</p>
                    <button class="btn btn-primary" onclick="showRescueRequestModal()">
                        Make a Request
                    </button>
                </div>
            `;
            return;
        }
        
        container.innerHTML = requests.map(request => `
            <div class="request-card">
                <div class="request-header">
                    <h3>${request.title}</h3>
                    <span class="badge ${request.status.toLowerCase()}">${request.status}</span>
                </div>
                <div class="request-body">
                    <p><i class="fas fa-map-marker-alt"></i> ${request.location}</p>
                    <p><i class="fas fa-clock"></i> Requested: ${new Date(request.createdAt).toLocaleString()}</p>
                    <p>${request.description}</p>
                </div>
                <div class="request-footer">
                    ${request.status === 'PENDING' ? `
                        <span class="status-info">Waiting for responder assignment</span>
                    ` : request.status === 'ASSIGNED' ? `
                        <div class="responder-info">
                            <img src="https://ui-avatars.com/api/?name=Responder&background=2563eb&color=fff" alt="Responder">
                            <div>
                                <p>Responder assigned</p>
                                <small>On the way to your location</small>
                            </div>
                        </div>
                    ` : request.status === 'COMPLETED' ? `
                        <span class="status-info completed">Rescue completed at ${new Date(request.completedAt).toLocaleTimeString()}</span>
                    ` : ''}
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading requests:', error);
    }
}

// Show rescue request modal
function showRescueRequestModal() {
    const modal = document.getElementById('emergencyModal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

// Load safety tips
async function loadSafetyTips() {
    // Safety tips data
    const safetyTips = {
        flood: [
            {
                title: "During a Flood",
                tips: [
                    "Move to higher ground immediately",
                    "Avoid walking or driving through flood waters",
                    "Turn off electricity and gas",
                    "Listen to emergency alerts",
                    "Don't drink flood water - it may be contaminated"
                ]
            },
            {
                title: "Flood Preparedness",
                tips: [
                    "Keep emergency supplies ready",
                    "Know your area's flood risk",
                    "Have an evacuation plan",
                    "Elevate electrical appliances",
                    "Keep important documents in waterproof container"
                ]
            }
        ],
        earthquake: [
            {
                title: "During an Earthquake",
                tips: [
                    "DROP, COVER, and HOLD ON",
                    "Stay away from windows and heavy furniture",
                    "If outdoors, move to an open area",
                    "If in bed, stay there and cover your head",
                    "Don't use elevators"
                ]
            },
            {
                title: "After an Earthquake",
                tips: [
                    "Expect aftershocks",
                    "Check for injuries and provide first aid",
                    "Check for gas leaks and electrical damage",
                    "Listen to radio for updates",
                    "Use phone only for emergencies"
                ]
            }
        ],
        cyclone: [
            {
                title: "Before Cyclone",
                tips: [
                    "Secure your home - board up windows",
                    "Store drinking water and food",
                    "Keep emergency kit ready",
                    "Know evacuation routes",
                    "Charge all devices"
                ]
            },
            {
                title: "During Cyclone",
                tips: [
                    "Stay indoors in a secure room",
                    "Stay away from doors and windows",
                    "Listen to weather updates",
                    "Don't go outside until officially advised",
                    "Beware of the eye of the cyclone"
                ]
            }
        ],
        fire: [
            {
                title: "Fire Safety",
                tips: [
                    "Get low and go under smoke",
                    "Check doors for heat before opening",
                    "Never use elevators",
                    "Stop, drop, and roll if clothes catch fire",
                    "Have a fire escape plan"
                ]
            },
            {
                title: "Fire Prevention",
                tips: [
                    "Install smoke alarms",
                    "Check electrical wiring regularly",
                    "Don't overload power sockets",
                    "Keep flammable items away from heat",
                    "Have fire extinguishers ready"
                ]
            }
        ]
    };
    
    const container = document.getElementById('safetyTipsGrid');
    
    container.innerHTML = Object.entries(safetyTips).map(([category, tips]) => `
        <div class="safety-category" data-category="${category}">
            <h3>${category.charAt(0).toUpperCase() + category.slice(1)} Safety</h3>
            ${tips.map(section => `
                <div class="safety-section">
                    <h4>${section.title}</h4>
                    <ul>
                        ${section.tips.map(tip => `<li><i class="fas fa-check-circle"></i> ${tip}</li>`).join('')}
                    </ul>
                </div>
            `).join('')}
        </div>
    `).join('');
}

// Filter safety tips
function filterSafety(category) {
    document.querySelectorAll('.category-tab').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    const sections = document.querySelectorAll('.safety-category');
    
    sections.forEach(section => {
        if (category === 'all' || section.dataset.category === category) {
            section.style.display = 'block';
        } else {
            section.style.display = 'none';
        }
    });
}

// Initialize citizen map
async function initCitizenMap() {
    try {
        await mapService.initMap('citizenMap', {
            center: { lat: 20.5937, lng: 78.9629 },
            zoom: 6
        });
        
        // Load disaster markers
        const data = await api.get('/map/data');
        mapService.addDisasterMarkers(data.disasters);
        
        // Add user location if available
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                function(position) {
                    const userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    
                    mapService.addMarker(userLocation, {
                        icon: {
                            path: google.maps.SymbolPath.CIRCLE,
                            scale: 10,
                            fillColor: '#2563eb',
                            fillOpacity: 1,
                            strokeColor: '#ffffff',
                            strokeWeight: 3
                        },
                        infoWindow: '<h4>Your Location</h4>'
                    });
                    
                    // Center map on user
                    mapService.map.setCenter(userLocation);
                },
                function(error) {
                    console.error('Error getting location:', error);
                }
            );
        }
    } catch (error) {
        console.error('Error initializing map:', error);
    }
}

// Load citizen profile
async function loadCitizenProfile() {
    try {
        const user = await api.get('/users/profile');
        
        const container = document.getElementById('mainContent');
        container.innerHTML = `
            <div class="content-header">
                <h1>My Profile</h1>
                <button class="btn btn-primary" onclick="editProfile()">
                    <i class="fas fa-edit"></i> Edit Profile
                </button>
            </div>
            
            <div class="profile-card">
                <div class="profile-header">
                    <img src="https://ui-avatars.com/api/?name=${user.fullName}&background=2563eb&color=fff&size=128" alt="Profile">
                    <h2>${user.fullName}</h2>
                    <p class="role">${user.role}</p>
                </div>
                
                <div class="profile-details">
                    <div class="detail-group">
                        <label><i class="fas fa-envelope"></i> Email</label>
                        <p>${user.email}</p>
                    </div>
                    
                    <div class="detail-group">
                        <label><i class="fas fa-phone"></i> Phone</label>
                        <p>${user.phoneNumber}</p>
                    </div>
                    
                    <div class="detail-group">
                        <label><i class="fas fa-map-marker-alt"></i> Region</label>
                        <p>${user.region}</p>
                    </div>
                    
                    <div class="detail-group">
                        <label><i class="fas fa-address-card"></i> Address</label>
                        <p>${user.address}</p>
                    </div>
                </div>
            </div>
            
            <div class="preferences-card">
                <h3>Notification Preferences</h3>
                <div class="preference-item">
                    <label class="switch">
                        <input type="checkbox" id="emailNotifications" checked>
                        <span class="slider round"></span>
                    </label>
                    <span>Email Notifications</span>
                </div>
                <div class="preference-item">
                    <label class="switch">
                        <input type="checkbox" id="smsNotifications" checked>
                        <span class="slider round"></span>
                    </label>
                    <span>SMS Alerts</span>
                </div>
                <div class="preference-item">
                    <label class="switch">
                        <input type="checkbox" id="pushNotifications" checked>
                        <span class="slider round"></span>
                    </label>
                    <span>Push Notifications</span>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Edit profile
function editProfile() {
    // Implement profile editing
    alert('Profile editing feature coming soon!');
}