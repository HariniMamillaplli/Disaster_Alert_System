// Analytics Functions

// Chart instances storage
const chartInstances = {};

// Load analytics data
async function loadAnalytics() {
    try {
        const analytics = await api.get('/analytics/dashboard');
        
        // Update summary cards
        updateSummaryCards(analytics);
        
        // Create all charts
        createDisasterTimelineChart(analytics.disasterTimeline);
        createDisasterDistributionChart(analytics.disastersByType);
        createResponseTimeChart(analytics.responseTimeline);
        createRegionalHeatmap(analytics.regionalStats);
        
        // Load tables
        loadRegionalStatsTable(analytics.regionalStats);
        loadResponderRankings();
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

// Update summary cards
function updateSummaryCards(data) {
    const cards = {
        totalDisasters: data.totalDisasters || 0,
        avgResponseTime: Math.round(data.averageResponseTime || 0),
        successRate: calculateSuccessRate(data),
        activeResponders: data.activeResponders || 0,
        totalAlerts: data.totalAlerts || 0,
        pendingTasks: data.pendingTasks || 0,
        completedTasks: data.completedTasks || 0,
        criticalDisasters: data.disastersBySeverity?.CRITICAL || 0
    };
    
    Object.entries(cards).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            if (id.includes('Rate')) {
                element.textContent = value + '%';
            } else {
                element.textContent = value;
            }
        }
    });
}

// Calculate success rate
function calculateSuccessRate(data) {
    if (!data.totalTasks) return 0;
    return Math.round((data.completedTasks / data.totalTasks) * 100);
}

// Create disaster timeline chart
function createDisasterTimelineChart(data) {
    const ctx = document.getElementById('disasterTimelineChart')?.getContext('2d');
    if (!ctx) return;
    
    // Destroy existing chart if it exists
    if (chartInstances.timeline) {
        chartInstances.timeline.destroy();
    }
    
    chartInstances.timeline = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Object.keys(data || {}),
            datasets: [
                {
                    label: 'Floods',
                    data: generateRandomData(7, 5, 15),
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Earthquakes',
                    data: generateRandomData(7, 2, 8),
                    borderColor: '#dc2626',
                    backgroundColor: 'rgba(220, 38, 38, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Cyclones',
                    data: generateRandomData(7, 3, 10),
                    borderColor: '#f97316',
                    backgroundColor: 'rgba(249, 115, 22, 0.1)',
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Number of Incidents'
                    }
                }
            }
        }
    });
}

// Create disaster distribution chart
function createDisasterDistributionChart(data) {
    const ctx = document.getElementById('disasterDistributionChart')?.getContext('2d');
    if (!ctx) return;
    
    if (chartInstances.distribution) {
        chartInstances.distribution.destroy();
    }
    
    chartInstances.distribution = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(data || {
                'FLOOD': 45,
                'EARTHQUAKE': 20,
                'CYCLONE': 15,
                'FIRE': 12,
                'STORM': 8
            }),
            datasets: [{
                data: Object.values(data || [45, 20, 15, 12, 8]),
                backgroundColor: [
                    '#2563eb',
                    '#dc2626',
                    '#f97316',
                    '#eab308',
                    '#10b981'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        boxWidth: 12,
                        padding: 15
                    }
                }
            },
            cutout: '65%'
        }
    });
}

// Create response time chart
function createResponseTimeChart(data) {
    const ctx = document.getElementById('responseTimeChart')?.getContext('2d');
    if (!ctx) return;
    
    if (chartInstances.responseTime) {
        chartInstances.responseTime.destroy();
    }
    
    chartInstances.responseTime = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(data || {}),
            datasets: [{
                label: 'Average Response Time (minutes)',
                data: Object.values(data || generateRandomData(7, 10, 45)),
                backgroundColor: '#f97316',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Minutes'
                    }
                }
            }
        }
    });
}

// Create regional heatmap data
function createRegionalHeatmap(stats) {
    // This would integrate with a mapping library for actual heatmap
    // For now, we'll create a bar chart of regional stats
    const ctx = document.getElementById('regionalHeatmap')?.getContext('2d');
    if (!ctx) return;
    
    const regions = Object.keys(stats || {
        'Mumbai': 85,
        'Delhi': 72,
        'Chennai': 68,
        'Kolkata': 59,
        'Bangalore': 45
    });
    
    const responseTimes = Object.values(stats || [85, 72, 68, 59, 45]).map(v => v.avgResponseTime || v);
    
    if (chartInstances.regional) {
        chartInstances.regional.destroy();
    }
    
    chartInstances.regional = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: regions,
            datasets: [{
                label: 'Avg Response Time (min)',
                data: responseTimes,
                backgroundColor: responseTimes.map(time => 
                    time > 70 ? '#dc2626' : time > 50 ? '#f97316' : '#10b981'
                ),
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Minutes'
                    }
                }
            }
        }
    });
}

// Load regional statistics table
function loadRegionalStatsTable(stats) {
    const tbody = document.getElementById('regionalStatsBody');
    if (!tbody) return;
    
    const regions = Object.entries(stats || {
        'Mumbai': { totalTasks: 156, avgResponseTime: 18, successRate: 92, responders: 45 },
        'Delhi': { totalTasks: 142, avgResponseTime: 22, successRate: 88, responders: 38 },
        'Chennai': { totalTasks: 98, avgResponseTime: 15, successRate: 94, responders: 32 },
        'Kolkata': { totalTasks: 87, avgResponseTime: 24, successRate: 85, responders: 28 },
        'Bangalore': { totalTasks: 76, avgResponseTime: 19, successRate: 91, responders: 25 }
    });
    
    tbody.innerHTML = regions.map(([region, data]) => `
        <tr>
            <td><strong>${region}</strong></td>
            <td>${data.totalTasks || 0}</td>
            <td>
                <span class="response-time ${getResponseTimeClass(data.avgResponseTime)}">
                    ${Math.round(data.avgResponseTime || 0)} min
                </span>
            </td>
            <td>
                <div class="progress-bar-small">
                    <div class="progress success" style="width: ${data.successRate || 0}%"></div>
                </div>
                <span class="success-rate">${data.successRate || 0}%</span>
            </td>
            <td>${data.responders || 0}</td>
            <td>
                <span class="risk-indicator ${getRiskLevel(data.avgResponseTime)}">
                    ${getRiskLevel(data.avgResponseTime)}
                </span>
            </td>
        </tr>
    `).join('');
}

// Get response time class
function getResponseTimeClass(time) {
    if (time < 15) return 'excellent';
    if (time < 25) return 'good';
    if (time < 35) return 'average';
    return 'poor';
}

// Get risk level based on response time
function getRiskLevel(time) {
    if (time < 15) return 'LOW';
    if (time < 25) return 'MEDIUM';
    if (time < 35) return 'HIGH';
    return 'CRITICAL';
}

// Load responder rankings
async function loadResponderRankings() {
    try {
        // This would come from API
        const responders = [
            { name: 'John Smith', tasks: 45, successRate: 98, avgTime: 12 },
            { name: 'Sarah Johnson', tasks: 42, successRate: 95, avgTime: 14 },
            { name: 'Mike Wilson', tasks: 38, successRate: 92, avgTime: 16 },
            { name: 'Emily Brown', tasks: 35, successRate: 97, avgTime: 13 },
            { name: 'David Lee', tasks: 32, successRate: 90, avgTime: 18 }
        ];
        
        const container = document.getElementById('responderRankings');
        if (!container) return;
        
        container.innerHTML = responders.map((responder, index) => `
            <div class="ranking-item">
                <div class="rank">#${index + 1}</div>
                <div class="responder-info">
                    <h4>${responder.name}</h4>
                    <div class="stats">
                        <span><i class="fas fa-tasks"></i> ${responder.tasks}</span>
                        <span><i class="fas fa-check-circle"></i> ${responder.successRate}%</span>
                        <span><i class="fas fa-clock"></i> ${responder.avgTime}min</span>
                    </div>
                </div>
                <div class="rank-badge ${index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : ''}">
                    <i class="fas fa-trophy"></i>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading responder rankings:', error);
    }
}

// Generate random data for demo
function generateRandomData(count, min, max) {
    return Array.from({ length: count }, () => 
        Math.floor(Math.random() * (max - min + 1)) + min
    );
}

// Export analytics report
async function exportAnalyticsReport(format) {
    try {
        const response = await api.get(`/analytics/export?format=${format}&type=full`);
        
        // Create download link
        const blob = new Blob([response], { 
            type: format === 'pdf' ? 'application/pdf' : 'application/vnd.ms-excel' 
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `disaster-analytics-report.${format}`;
        a.click();
        
        showNotification(`Report exported as ${format.toUpperCase()}`, 'success');
    } catch (error) {
        console.error('Error exporting report:', error);
        showNotification('Failed to export report', 'error');
    }
}

// Show notification
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.remove(), 3000);
}

// Initialize analytics page
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('analyticsDashboard')) {
        loadAnalytics();
        
        // Refresh every 5 minutes
        setInterval(loadAnalytics, 300000);
    }
});