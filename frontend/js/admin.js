// Admin Dashboard Functions

// Load dashboard overview
async function loadDashboardOverview() {
    try {
        const analytics = await api.get('/analytics/dashboard');
        
        // Update stats
        document.getElementById('activeDisasters').textContent = analytics.activeDisasters || 0;
        document.getElementById('activeAlerts').textContent = analytics.activeAlerts || 0;
        document.getElementById('activeResponders').textContent = analytics.activeResponders || 0;
        document.getElementById('rescuesCompleted').textContent = analytics.completedTasks || 0;
        
        // Create charts
        createDisastersByTypeChart(analytics.disastersByType);
        createResponseTimeChart(analytics.responseTimeline);
        
        // Load recent alerts
        loadRecentAlerts();
        
        // Initialize map
        initAdminMap();
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Create disasters by type chart
function createDisastersByTypeChart(data) {
    const ctx = document.getElementById('disastersByTypeChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(data),
            datasets: [{
                data: Object.values(data),
                backgroundColor: [
                    '#2563eb',
                    '#dc2626',
                    '#f97316',
                    '#eab308',
                    '#10b981'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Create response time chart
function createResponseTimeChart(data) {
    const ctx = document.getElementById('responseTimeChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: Object.keys(data || {}),
            datasets: [{
                label: 'Average Response Time (minutes)',
                data: Object.values(data || {}),
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Load recent alerts
async function loadRecentAlerts() {
    try {
        const alerts = await api.get('/alerts/active');
        const container = document.getElementById('recentAlerts');
        
        container.innerHTML = alerts.slice(0, 5).map(alert => `
            <div class="activity-item">
                <div class="activity-icon ${alert.severity.toLowerCase()}">
                    <i class="fas fa-exclamation-triangle"></i>
                </div>
                <div class="activity-details">
                    <h4>${alert.title}</h4>
                    <p>${alert.message.substring(0, 50)}...</p>
                    <small>${new Date(alert.createdAt).toLocaleString()}</small>
                </div>
                <span class="badge ${alert.severity.toLowerCase()}">${alert.severity}</span>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading alerts:', error);
    }
}

// Initialize admin map
async function initAdminMap() {
    try {
        await mapService.initMap('adminMap', {
            center: { lat: 20.5937, lng: 78.9629 },
            zoom: 5
        });
        
        await mapService.loadMapData();
    } catch (error) {
        console.error('Error initializing map:', error);
    }
}

// Load disasters list
async function loadDisasters() {
    try {
        const disasters = await api.get('/disasters');
        const tbody = document.querySelector('#disastersTable tbody');
        
        tbody.innerHTML = disasters.map(disaster => `
            <tr>
                <td>${disaster.name}</td>
                <td>${disaster.type}</td>
                <td><span class="badge ${disaster.severity.toLowerCase()}">${disaster.severity}</span></td>
                <td>${disaster.region}</td>
                <td><span class="badge ${disaster.status.toLowerCase()}">${disaster.status}</span></td>
                <td>${new Date(disaster.startTime).toLocaleString()}</td>
                <td>
                    <button class="btn-icon" onclick="viewDisaster(${disaster.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon" onclick="editDisaster(${disaster.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete" onclick="deleteDisaster(${disaster.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading disasters:', error);
    }
}

// Filter disasters
function filterDisasters() {
    const type = document.getElementById('disasterTypeFilter').value;
    const severity = document.getElementById('severityFilter').value;
    const status = document.getElementById('statusFilter').value;
    const search = document.getElementById('searchDisaster').value.toLowerCase();
    
    const rows = document.querySelectorAll('#disastersTable tbody tr');
    
    rows.forEach(row => {
        let show = true;
        
        if (type && !row.cells[1].textContent.includes(type)) show = false;
        if (severity && !row.cells[2].textContent.includes(severity)) show = false;
        if (status && !row.cells[4].textContent.includes(status)) show = false;
        if (search && !row.cells[3].textContent.toLowerCase().includes(search)) show = false;
        
        row.style.display = show ? '' : 'none';
    });
}

// Load analytics
async function loadAnalytics() {
    try {
        const analytics = await api.get('/analytics/dashboard');
        
        // Update summary cards
        document.getElementById('totalDisasters').textContent = analytics.totalDisasters || 0;
        document.getElementById('avgResponseTime').textContent = Math.round(analytics.averageResponseTime || 0);
        document.getElementById('successRate').textContent = calculateSuccessRate(analytics);
        document.getElementById('totalResponders').textContent = analytics.activeResponders || 0;
        
        // Create charts
        createMonthlyTrendsChart(analytics.disasterTimeline);
        createDisasterPieChart(analytics.disastersByType);
        createRegionalResponseChart(analytics.regionalStats);
        createResponderPerformanceChart();
        
        // Load regional stats
        loadRegionalStats(analytics.regionalStats);
        
        // Update alert metrics
        updateAlertMetrics(analytics);
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

// Calculate success rate
function calculateSuccessRate(analytics) {
    if (!analytics.totalTasks) return '0%';
    const rate = (analytics.completedTasks / analytics.totalTasks) * 100;
    return Math.round(rate) + '%';
}

// Create monthly trends chart
function createMonthlyTrendsChart(data) {
    const ctx = document.getElementById('monthlyTrendsChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(data || {}),
            datasets: [{
                label: 'Number of Disasters',
                data: Object.values(data || {}),
                backgroundColor: '#2563eb'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Create disaster pie chart
function createDisasterPieChart(data) {
    const ctx = document.getElementById('disasterPieChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(data || {}),
            datasets: [{
                data: Object.values(data || {}),
                backgroundColor: [
                    '#2563eb',
                    '#dc2626',
                    '#f97316',
                    '#eab308',
                    '#10b981'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Create regional response chart
function createRegionalResponseChart(data) {
    const ctx = document.getElementById('regionalResponseChart').getContext('2d');
    
    const regions = Object.keys(data || {});
    const times = regions.map(r => data[r]?.avgResponseTime || 0);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: regions,
            datasets: [{
                label: 'Avg Response Time (min)',
                data: times,
                backgroundColor: '#f97316'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Create responder performance chart
function createResponderPerformanceChart() {
    // This would typically load real data from API
    const ctx = document.getElementById('responderPerformanceChart').getContext('2d');
    
    new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['Response Time', 'Completion Rate', 'Coverage', 'Efficiency', 'Reliability'],
            datasets: [{
                label: 'Team A',
                data: [85, 92, 78, 88, 95],
                backgroundColor: 'rgba(37, 99, 235, 0.2)',
                borderColor: '#2563eb'
            }, {
                label: 'Team B',
                data: [78, 85, 92, 82, 88],
                backgroundColor: 'rgba(16, 185, 129, 0.2)',
                borderColor: '#10b981'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Load regional statistics
function loadRegionalStats(stats) {
    const tbody = document.getElementById('regionalStatsBody');
    
    tbody.innerHTML = Object.entries(stats || {}).map(([region, data]) => `
        <tr>
            <td>${region}</td>
            <td>${data.totalTasks || 0}</td>
            <td>${Math.round(data.avgResponseTime || 0)} min</td>
            <td>${data.completedTasks || 0}</td>
            <td>${data.activeResponders || 0}</td>
            <td><span class="badge ${getRiskLevel(data)}">${getRiskLevel(data)}</span></td>
        </tr>
    `).join('');
}

// Get risk level based on data
function getRiskLevel(data) {
    if (data.avgResponseTime > 30) return 'HIGH';
    if (data.avgResponseTime > 15) return 'MEDIUM';
    return 'LOW';
}

// Update alert metrics
function updateAlertMetrics(analytics) {
    const total = analytics.totalAlerts || 0;
    const acknowledged = analytics.acknowledgedAlerts || 0;
    const ignored = total - acknowledged;
    
    const ackRate = total ? (acknowledged / total) * 100 : 0;
    const ignoreRate = total ? (ignored / total) * 100 : 0;
    
    document.getElementById('acknowledgedRate').textContent = Math.round(ackRate) + '%';
    document.getElementById('ignoredRate').textContent = Math.round(ignoreRate) + '%';
    document.getElementById('ackProgress').style.width = ackRate + '%';
    document.getElementById('ignoreProgress').style.width = ignoreRate + '%';
}

// Export report
async function exportReport(format) {
    try {
        const response = await api.get(`/analytics/export?format=${format}`);
        
        // Create download link
        const blob = new Blob([response], { 
            type: format === 'pdf' ? 'application/pdf' : 'application/vnd.ms-excel' 
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `disaster-report.${format}`;
        a.click();
    } catch (error) {
        console.error('Error exporting report:', error);
        alert('Failed to export report');
    }
}