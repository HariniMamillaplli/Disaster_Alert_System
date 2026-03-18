// Responder Dashboard Functions

// Load responder overview
async function loadResponderOverview() {
    try {
        const user = auth.getCurrentUser();
        
        // Update date/time
        updateDateTime();
        setInterval(updateDateTime, 1000);
        
        // Load tasks
        const tasks = await api.get('/rescue/tasks/my-tasks');
        const activeTasks = tasks.filter(t => t.status === 'PENDING' || t.status === 'ONGOING');
        const completedToday = tasks.filter(t => 
            t.status === 'COMPLETED' && 
            new Date(t.completedAt).toDateString() === new Date().toDateString()
        );
        
        document.getElementById('activeTasks').textContent = activeTasks.length;
        document.getElementById('completedToday').textContent = completedToday.length;
        
        // Load average response time
        const stats = await api.get(`/analytics/responder/${user.id}`);
        document.getElementById('avgResponseTime').textContent = Math.round(stats.avgResponseTime || 0);
        
        // Display active tasks
        displayActiveTasks(activeTasks);
        
        // Load recent alerts
        loadResponderAlerts();
        
        // Update task count badge
        document.getElementById('taskCount').textContent = activeTasks.length;
    } catch (error) {
        console.error('Error loading overview:', error);
    }
}

// Update date and time
function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    document.getElementById('currentDateTime').textContent = now.toLocaleDateString('en-US', options);
}

// Display active tasks
function displayActiveTasks(tasks) {
    const container = document.getElementById('activeTasksList');
    
    if (tasks.length === 0) {
        container.innerHTML = '<p class="no-data">No active tasks. You\'re all clear!</p>';
        return;
    }
    
    container.innerHTML = tasks.map(task => `
        <div class="task-card">
            <div class="task-header">
                <h4 class="task-title">${task.title}</h4>
                <span class="task-priority priority-${task.priority.toLowerCase()}">${task.priority}</span>
            </div>
            <div class="task-details">
                <p><i class="fas fa-map-marker-alt"></i> ${task.region}</p>
                <p><i class="fas fa-clock"></i> Assigned: ${new Date(task.assignedAt).toLocaleString()}</p>
                <p>${task.description || 'No description provided'}</p>
            </div>
            <div class="task-footer">
                <span class="task-status status-${task.status.toLowerCase()}">${task.status}</span>
                <button class="btn btn-primary btn-small" onclick="updateTaskStatus(${task.id})">
                    Update Status
                </button>
            </div>
        </div>
    `).join('');
}

// Load responder tasks
async function loadResponderTasks() {
    try {
        const tasks = await api.get('/rescue/tasks/my-tasks');
        displayAllTasks(tasks);
    } catch (error) {
        console.error('Error loading tasks:', error);
    }
}

// Display all tasks
function displayAllTasks(tasks) {
    const container = document.getElementById('tasksGrid');
    
    if (tasks.length === 0) {
        container.innerHTML = '<p class="no-data">No tasks assigned yet.</p>';
        return;
    }
    
    container.innerHTML = tasks.map(task => `
        <div class="task-card">
            <div class="task-header">
                <h4 class="task-title">${task.title}</h4>
                <span class="task-priority priority-${task.priority.toLowerCase()}">${task.priority}</span>
            </div>
            <div class="task-details">
                <p><i class="fas fa-map-marker-alt"></i> ${task.region}</p>
                <p><i class="fas fa-clock"></i> Assigned: ${new Date(task.assignedAt).toLocaleString()}</p>
                ${task.startedAt ? `<p><i class="fas fa-play"></i> Started: ${new Date(task.startedAt).toLocaleString()}</p>` : ''}
                <p>${task.description || 'No description provided'}</p>
            </div>
            <div class="task-footer">
                <span class="task-status status-${task.status.toLowerCase()}">${task.status}</span>
                <div class="task-actions">
                    ${task.status === 'PENDING' ? `
                        <button class="btn-icon" onclick="startTask(${task.id})" title="Start Task">
                            <i class="fas fa-play"></i>
                        </button>
                    ` : ''}
                    ${task.status === 'ONGOING' ? `
                        <button class="btn-icon" onclick="showCompleteTaskModal(${task.id})" title="Complete Task">
                            <i class="fas fa-check"></i>
                        </button>
                    ` : ''}
                    <button class="btn-icon" onclick="viewTaskDetails(${task.id})" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Filter tasks
function filterTasks(filter) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    const cards = document.querySelectorAll('.task-card');
    
    cards.forEach(card => {
        const status = card.querySelector('.task-status').textContent.toLowerCase();
        if (filter === 'all' || status === filter) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Start task
async function startTask(taskId) {
    try {
        await api.put(`/rescue/tasks/${taskId}/progress`, { 
            status: 'ONGOING',
            report: 'Task started'
        });
        showNotification('Task started successfully', 'success');
        loadResponderTasks();
    } catch (error) {
        showNotification('Failed to start task', 'error');
    }
}

// Update task status
function updateTaskStatus(taskId) {
    // Show status update modal
    showStatusModal(taskId);
}

// Show status update modal
function showStatusModal(taskId) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'statusModal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>Update Task Status</h2>
                <button class="close-btn" onclick="closeModal('statusModal')">&times;</button>
            </div>
            <form onsubmit="submitStatusUpdate(event, ${taskId})">
                <div class="form-group">
                    <label>Status</label>
                    <select id="taskStatus" required>
                        <option value="ONGOING">Ongoing</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="BLOCKED">Blocked</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Progress Report</label>
                    <textarea id="progressReport" rows="4" required 
                        placeholder="Describe current progress..."></textarea>
                </div>
                <div class="form-group">
                    <label>Additional Notes</label>
                    <textarea id="additionalNotes" rows="2" 
                        placeholder="Any additional information..."></textarea>
                </div>
                <button type="submit" class="btn btn-primary btn-block">Update Status</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
}

// Submit status update
async function submitStatusUpdate(event, taskId) {
    event.preventDefault();
    
    const status = document.getElementById('taskStatus').value;
    const report = document.getElementById('progressReport').value;
    
    try {
        await api.put(`/rescue/tasks/${taskId}/progress`, { status, report });
        showNotification('Task status updated', 'success');
        closeModal('statusModal');
        loadResponderTasks();
    } catch (error) {
        showNotification('Failed to update status', 'error');
    }
}

// Load responder alerts
async function loadResponderAlerts() {
    try {
        const alerts = await api.get('/alerts/active');
        const container = document.getElementById('recentAlertsList') || 
                         document.querySelector('.alerts-list');
        
        if (!container) return;
        
        const user = auth.getCurrentUser();
        const regionAlerts = alerts.filter(a => a.region === user.region);
        
        container.innerHTML = regionAlerts.map(alert => `
            <div class="alert-item ${alert.severity.toLowerCase()}">
                <div class="alert-header">
                    <h4>${alert.title}</h4>
                    <span class="badge ${alert.severity.toLowerCase()}">${alert.severity}</span>
                </div>
                <p>${alert.message}</p>
                <div class="alert-footer">
                    <small>${new Date(alert.createdAt).toLocaleString()}</small>
                    <button class="btn btn-small btn-outline" onclick="acknowledgeAlert(${alert.id})">
                        Acknowledge
                    </button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading alerts:', error);
    }
}

// Acknowledge alert
async function acknowledgeAlert(alertId) {
    try {
        await api.post(`/alerts/${alertId}/acknowledge`);
        showNotification('Alert acknowledged', 'success');
        loadResponderAlerts();
    } catch (error) {
        showNotification('Failed to acknowledge alert', 'error');
    }
}

// Initialize responder map
async function initResponderMap() {
    try {
        await mapService.initMap('responderMap', {
            center: { lat: 20.5937, lng: 78.9629 },
            zoom: 8
        });
        
        // Load map data
        const data = await mapService.loadMapData();
        
        // Add user location marker
        if (responderLocation) {
            mapService.addMarker(responderLocation, {
                icon: {
                    path: google.maps.SymbolPath.CIRCLE,
                    scale: 12,
                    fillColor: '#10b981',
                    fillOpacity: 1,
                    strokeColor: '#ffffff',
                    strokeWeight: 3
                },
                infoWindow: '<h4>Your Location</h4>'
            });
        }
        
        // Add task markers
        data.activeTasks.forEach(task => {
            if (task.latitude && task.longitude) {
                mapService.addMarker(
                    { lat: task.latitude, lng: task.longitude },
                    {
                        icon: {
                            path: google.maps.SymbolPath.CIRCLE,
                            scale: 8,
                            fillColor: '#2563eb',
                            fillOpacity: 0.8,
                            strokeColor: '#ffffff',
                            strokeWeight: 2
                        },
                        infoWindow: `
                            <div>
                                <h4>${task.title}</h4>
                                <p>Priority: ${task.priority}</p>
                                <p>Status: ${task.status}</p>
                            </div>
                        `
                    }
                );
            }
        });
    } catch (error) {
        console.error('Error initializing map:', error);
    }
}

// Center map on my location
function centerOnMyLocation() {
    if (responderLocation && mapService.map) {
        mapService.map.setCenter(responderLocation);
        mapService.map.setZoom(12);
    }
}

// Refresh map
async function refreshMap() {
    mapService.clearMarkers();
    await initResponderMap();
    showNotification('Map refreshed', 'success');
}

// Load responder history
async function loadResponderHistory() {
    try {
        const tasks = await api.get('/rescue/tasks/my-tasks');
        const completedTasks = tasks.filter(t => t.status === 'COMPLETED');
        
        const container = document.getElementById('mainContent');
        container.innerHTML = `
            <div class="content-header">
                <h1>Response History</h1>
                <button class="btn btn-outline" onclick="exportHistory()">
                    <i class="fas fa-download"></i> Export
                </button>
            </div>
            
            <div class="history-stats">
                <div class="stat-card">
                    <h4>Total Responses</h4>
                    <p class="big-number">${completedTasks.length}</p>
                </div>
                <div class="stat-card">
                    <h4>Success Rate</h4>
                    <p class="big-number">${Math.round((completedTasks.length / tasks.length) * 100)}%</p>
                </div>
                <div class="stat-card">
                    <h4>Avg Response Time</h4>
                    <p class="big-number">${calculateAvgResponseTime(completedTasks)} min</p>
                </div>
            </div>
            
            <div class="timeline">
                ${completedTasks.map(task => `
                    <div class="timeline-item">
                        <div class="timeline-date">
                            ${new Date(task.completedAt).toLocaleDateString()}
                        </div>
                        <div class="timeline-content">
                            <h4>${task.title}</h4>
                            <p>${task.description || 'No description'}</p>
                            <small>Completed in ${calculateDuration(task.assignedAt, task.completedAt)} minutes</small>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } catch (error) {
        console.error('Error loading history:', error);
    }
}

// Calculate duration in minutes
function calculateDuration(start, end) {
    const diff = new Date(end) - new Date(start);
    return Math.round(diff / 60000);
}

// Calculate average response time
function calculateAvgResponseTime(tasks) {
    if (tasks.length === 0) return 0;
    const total = tasks.reduce((sum, task) => {
        return sum + calculateDuration(task.assignedAt, task.completedAt);
    }, 0);
    return Math.round(total / tasks.length);
}

// Export history
async function exportHistory() {
    try {
        const response = await api.get('/analytics/responder/history/export');
        // Handle export
        showNotification('History exported successfully', 'success');
    } catch (error) {
        showNotification('Failed to export history', 'error');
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

// Close modal
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.remove();
    }
}