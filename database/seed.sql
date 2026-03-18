-- Seed data for testing

USE disaster_db;

-- Insert more users
INSERT INTO users (email, password, full_name, phone_number, region, address, role, active, latitude, longitude) VALUES
('responder1@example.com', '$2a$10$YourHashedPasswordHere', 'Rajesh Kumar', '+919876543210', 'Mumbai', 'Andheri East, Mumbai', 'RESPONDER', true, 19.1136, 72.8697),
('responder2@example.com', '$2a$10$YourHashedPasswordHere', 'Priya Sharma', '+919876543211', 'Delhi', 'Connaught Place, Delhi', 'RESPONDER', true, 28.6329, 77.2195),
('responder3@example.com', '$2a$10$YourHashedPasswordHere', 'Ahmed Khan', '+919876543212', 'Chennai', 'T Nagar, Chennai', 'RESPONDER', true, 13.0419, 80.2343),
('citizen1@example.com', '$2a$10$YourHashedPasswordHere', 'Amit Patel', '+919876543213', 'Mumbai', 'Bandra West, Mumbai', 'CITIZEN', true, 19.0596, 72.8295),
('citizen2@example.com', '$2a$10$YourHashedPasswordHere', 'Sunita Reddy', '+919876543214', 'Hyderabad', 'Jubilee Hills, Hyderabad', 'CITIZEN', true, 17.4319, 78.4092),
('citizen3@example.com', '$2a$10$YourHashedPasswordHere', 'Rahul Singh', '+919876543215', 'Lucknow', 'Hazratganj, Lucknow', 'CITIZEN', true, 26.8467, 80.9462);

-- Insert more disasters
INSERT INTO disasters (name, type, severity, region, description, status, start_time, latitude, longitude) VALUES
('Mumbai Coastal Flooding', 'FLOOD', 'HIGH', 'Mumbai', 'Heavy rainfall causing flooding in coastal areas', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 2 HOUR), 19.0760, 72.8777),
('Delhi Earthquake', 'EARTHQUAKE', 'MEDIUM', 'Delhi', 'Magnitude 4.2 earthquake felt in NCR region', 'MONITORING', DATE_SUB(NOW(), INTERVAL 1 DAY), 28.6139, 77.2090),
('Chennai Cyclone Warning', 'CYCLONE', 'CRITICAL', 'Chennai', 'Severe cyclone approaching Chennai coast', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 6 HOUR), 13.0827, 80.2707),
('Kolkata Fire Incident', 'FIRE', 'HIGH', 'Kolkata', 'Major fire in market area', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 3 HOUR), 22.5726, 88.3639),
('Bangalore Storm', 'STORM', 'MEDIUM', 'Bangalore', 'Severe thunderstorm with strong winds', 'ACTIVE', DATE_SUB(NOW(), INTERVAL 4 HOUR), 12.9716, 77.5946);

-- Insert more alerts
INSERT INTO alerts (title, message, disaster_type, severity, region, active, created_at) VALUES
('Mumbai Flood Alert', 'Avoid low-lying areas. Traffic disrupted in several routes.', 'FLOOD', 'HIGH', 'Mumbai', true, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('Delhi Earthquake Advisory', 'Stay alert for aftershocks. Follow safety protocols.', 'EARTHQUAKE', 'MEDIUM', 'Delhi', true, DATE_SUB(NOW(), INTERVAL 1 DAY)),
('Chennai Cyclone Alert', 'Evacuate coastal areas immediately. Cyclone expected in 6 hours.', 'CYCLONE', 'CRITICAL', 'Chennai', true, DATE_SUB(NOW(), INTERVAL 6 HOUR)),
('Kolkata Fire Alert', 'Avoid the market area. Fire fighting operations in progress.', 'FIRE', 'HIGH', 'Kolkata', true, DATE_SUB(NOW(), INTERVAL 3 HOUR)),
('Bangalore Storm Warning', 'Secure loose objects. Avoid tree-lined roads.', 'STORM', 'MEDIUM', 'Bangalore', true, DATE_SUB(NOW(), INTERVAL 4 HOUR));

-- Insert rescue requests
INSERT INTO rescue_requests (citizen_id, title, description, location, latitude, longitude, status, priority, created_at) VALUES
(5, 'Family stranded in flood', 'We are stuck on the first floor. Water level rising.', 'Bandra, Mumbai', 19.0596, 72.8295, 'PENDING', 'HIGH', DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(6, 'Elderly person needs evacuation', 'My grandmother needs help evacuating.', 'Jubilee Hills, Hyderabad', 17.4319, 78.4092, 'ASSIGNED', 'MEDIUM', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(7, 'Medical emergency during storm', 'Father having breathing issues due to storm.', 'Hazratganj, Lucknow', 26.8467, 80.9462, 'COMPLETED', 'HIGH', DATE_SUB(NOW(), INTERVAL 5 HOUR));

-- Insert tasks
INSERT INTO tasks (title, description, assigned_responder_id, disaster_id, rescue_request_id, status, priority, region, assigned_at) VALUES
('Flood Rescue Operation', 'Rescue family stranded in Bandra', 2, 1, 1, 'ONGOING', 'HIGH', 'Mumbai', DATE_SUB(NOW(), INTERVAL 45 MINUTE)),
('Earthquake Assessment', 'Survey damage in affected areas', 3, 2, NULL, 'PENDING', 'MEDIUM', 'Delhi', DATE_SUB(NOW(), INTERVAL 23 HOUR)),
('Cyclone Evacuation', 'Evacuate coastal residents', 4, 3, NULL, 'ONGOING', 'CRITICAL', 'Chennai', DATE_SUB(NOW(), INTERVAL 5 HOUR)),
('Fire Fighting Support', 'Assist in fire fighting operations', 2, 4, NULL, 'COMPLETED', 'HIGH', 'Kolkata', DATE_SUB(NOW(), INTERVAL 4 HOUR));

-- Insert alert acknowledgments
INSERT INTO alert_acknowledgments (alert_id, responder_id, acknowledged_at) VALUES
(1, 2, DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(1, 3, DATE_SUB(NOW(), INTERVAL 55 MINUTE)),
(2, 3, DATE_SUB(NOW(), INTERVAL 23 HOUR)),
(3, 4, DATE_SUB(NOW(), INTERVAL 5 HOUR)),
(3, 2, DATE_SUB(NOW(), INTERVAL 4 HOUR)),
(4, 2, DATE_SUB(NOW(), INTERVAL 2 HOUR));

-- Create indexes for better performance
CREATE INDEX idx_disasters_location ON disasters(latitude, longitude);
CREATE INDEX idx_users_location ON users(latitude, longitude);
CREATE INDEX idx_tasks_responder_status ON tasks(assigned_responder_id, status);
CREATE INDEX idx_rescue_requests_status ON rescue_requests(status, created_at);
CREATE INDEX idx_alerts_region_active ON alerts(region, active);

-- Create views for common queries
CREATE VIEW active_disasters_view AS
SELECT 
    d.*,
    COUNT(DISTINCT t.id) as total_tasks,
    COUNT(DISTINCT CASE WHEN t.status = 'COMPLETED' THEN t.id END) as completed_tasks
FROM disasters d
LEFT JOIN tasks t ON d.id = t.disaster_id
WHERE d.status = 'ACTIVE'
GROUP BY d.id;

CREATE VIEW responder_performance_view AS
SELECT 
    u.id,
    u.full_name,
    u.region,
    COUNT(DISTINCT t.id) as total_tasks,
    COUNT(DISTINCT CASE WHEN t.status = 'COMPLETED' THEN t.id END) as completed_tasks,
    AVG(TIMESTAMPDIFF(MINUTE, t.assigned_at, t.completed_at)) as avg_response_time
FROM users u
LEFT JOIN tasks t ON u.id = t.assigned_responder_id
WHERE u.role = 'RESPONDER'
GROUP BY u.id, u.full_name, u.region;

-- Create stored procedure for generating reports
DELIMITER //

CREATE PROCEDURE GenerateMonthlyReport(IN report_month DATE)
BEGIN
    SELECT 
        DATE_FORMAT(report_month, '%Y-%m') as report_period,
        COUNT(DISTINCT d.id) as total_disasters,
        COUNT(DISTINCT a.id) as total_alerts,
        COUNT(DISTINCT t.id) as total_tasks,
        COUNT(DISTINCT CASE WHEN t.status = 'COMPLETED' THEN t.id END) as completed_tasks,
        AVG(TIMESTAMPDIFF(MINUTE, t.assigned_at, t.completed_at)) as avg_response_time,
        COUNT(DISTINCT u.id) as active_responders
    FROM 
        (SELECT DATE_FORMAT(report_month, '%Y-%m-01') as first_day) as params
    LEFT JOIN disasters d ON DATE_FORMAT(d.created_at, '%Y-%m') = DATE_FORMAT(report_month, '%Y-%m')
    LEFT JOIN alerts a ON DATE_FORMAT(a.created_at, '%Y-%m') = DATE_FORMAT(report_month, '%Y-%m')
    LEFT JOIN tasks t ON DATE_FORMAT(t.created_at, '%Y-%m') = DATE_FORMAT(report_month, '%Y-%m')
    LEFT JOIN users u ON u.role = 'RESPONDER' AND u.active = true;
END //

DELIMITER ;

-- Create trigger for updating timestamps
DELIMITER //

CREATE TRIGGER update_task_timestamp
BEFORE UPDATE ON tasks
FOR EACH ROW
BEGIN
    IF NEW.status = 'ONGOING' AND OLD.status != 'ONGOING' THEN
        SET NEW.started_at = NOW();
    END IF;
    
    IF NEW.status = 'COMPLETED' AND OLD.status != 'COMPLETED' THEN
        SET NEW.completed_at = NOW();
    END IF;
END //

DELIMITER ;

-- Create event for cleaning old data
DELIMITER //

CREATE EVENT IF NOT EXISTS clean_old_alerts
ON SCHEDULE EVERY 1 DAY
DO
BEGIN
    UPDATE alerts 
    SET active = false 
    WHERE created_at < DATE_SUB(NOW(), INTERVAL 7 DAY);
END //

DELIMITER ;

-- Enable event scheduler
SET GLOBAL event_scheduler = ON;