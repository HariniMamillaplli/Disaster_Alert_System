-- Create database
CREATE DATABASE IF NOT EXISTS disaster_db;
USE disaster_db;

-- Users table
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    region VARCHAR(100) NOT NULL,
    address TEXT,
    role ENUM('ADMIN', 'RESPONDER', 'CITIZEN') NOT NULL,
    active BOOLEAN DEFAULT true,
    latitude DOUBLE,
    longitude DOUBLE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_region (region),
    INDEX idx_role (role),
    INDEX idx_active (active)
);

-- Disasters table
CREATE TABLE disasters (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    region VARCHAR(100) NOT NULL,
    latitude DOUBLE,
    longitude DOUBLE,
    description TEXT,
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    status VARCHAR(20) NOT NULL,
    source VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_region (region),
    INDEX idx_type (type)
);

-- Alerts table
CREATE TABLE alerts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    disaster_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    region VARCHAR(100) NOT NULL,
    latitude DOUBLE,
    longitude DOUBLE,
    created_by BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expiry_time TIMESTAMP,
    active BOOLEAN DEFAULT true,
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_active (active),
    INDEX idx_region (region)
);

-- Alert acknowledgments table
CREATE TABLE alert_acknowledgments (
    alert_id BIGINT,
    responder_id BIGINT,
    acknowledged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (alert_id, responder_id),
    FOREIGN KEY (alert_id) REFERENCES alerts(id) ON DELETE CASCADE,
    FOREIGN KEY (responder_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Rescue requests table
CREATE TABLE rescue_requests (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    citizen_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    location VARCHAR(255) NOT NULL,
    latitude DOUBLE,
    longitude DOUBLE,
    status VARCHAR(20) NOT NULL,
    priority VARCHAR(20) NOT NULL,
    assigned_responder_id BIGINT,
    alert_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_at TIMESTAMP,
    completed_at TIMESTAMP,
    image_url VARCHAR(500),
    FOREIGN KEY (citizen_id) REFERENCES users(id),
    FOREIGN KEY (assigned_responder_id) REFERENCES users(id),
    FOREIGN KEY (alert_id) REFERENCES alerts(id),
    INDEX idx_status (status),
    INDEX idx_priority (priority)
);

-- Tasks table
CREATE TABLE tasks (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    assigned_responder_id BIGINT NOT NULL,
    disaster_id BIGINT,
    rescue_request_id BIGINT,
    status VARCHAR(20) NOT NULL,
    priority VARCHAR(20) NOT NULL,
    region VARCHAR(100) NOT NULL,
    latitude DOUBLE,
    longitude DOUBLE,
    assigned_at TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    progress_report TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (assigned_responder_id) REFERENCES users(id),
    FOREIGN KEY (disaster_id) REFERENCES disasters(id),
    FOREIGN KEY (rescue_request_id) REFERENCES rescue_requests(id),
    INDEX idx_status (status),
    INDEX idx_priority (priority)
);

-- Create indexes for performance
CREATE INDEX idx_disasters_date ON disasters(start_time);
CREATE INDEX idx_alerts_date ON alerts(created_at);
CREATE INDEX idx_tasks_responder ON tasks(assigned_responder_id, status);
CREATE INDEX idx_rescue_requests_citizen ON rescue_requests(citizen_id, status);

-- Insert sample data
INSERT INTO users (email, password, full_name, phone_number, region, address, role, active) VALUES
('admin@example.com', '$2a$10$YourHashedPasswordHere', 'Admin User', '+1234567890', 'Delhi', 'New Delhi, India', 'ADMIN', true),
('responder@example.com', '$2a$10$YourHashedPasswordHere', 'John Responder', '+1234567891', 'Mumbai', 'Mumbai, India', 'RESPONDER', true),
('citizen@example.com', '$2a$10$YourHashedPasswordHere', 'Jane Citizen', '+1234567892', 'Chennai', 'Chennai, India', 'CITIZEN', true);

-- Insert sample disasters
INSERT INTO disasters (name, type, severity, region, description, status, start_time) VALUES
('Heavy Rainfall Warning', 'FLOOD', 'HIGH', 'Mumbai', 'Heavy rainfall expected in coastal areas', 'ACTIVE', NOW()),
('Earth Tremor Detected', 'EARTHQUAKE', 'MEDIUM', 'Delhi NCR', 'Magnitude 3.5 earthquake detected', 'ACTIVE', NOW()),
('Cyclone Alert', 'CYCLONE', 'CRITICAL', 'Chennai', 'Severe cyclone approaching coast', 'ACTIVE', NOW());

-- Insert sample alerts
INSERT INTO alerts (title, message, disaster_type, severity, region, active) VALUES
('Flood Alert: Mumbai', 'Take necessary precautions. Avoid low-lying areas.', 'FLOOD', 'HIGH', 'Mumbai', true),
('Earthquake Warning', 'Stay alert for aftershocks. Follow safety protocols.', 'EARTHQUAKE', 'MEDIUM', 'Delhi NCR', true),
('Cyclone Warning', 'Evacuate coastal areas immediately.', 'CYCLONE', 'CRITICAL', 'Chennai', true);