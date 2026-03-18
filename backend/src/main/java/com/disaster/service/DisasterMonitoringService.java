package com.disaster.service;



import com.disaster.model.Disaster;
import com.disaster.repository.DisasterRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class DisasterMonitoringService {
    
    private final DisasterRepository disasterRepository;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private final AlertService alertService;
    
    @Value("${weather.api.key}")
    private String weatherApiKey;
    
    @Value("${weather.api.url}")
    private String weatherApiUrl;
    
    @Scheduled(fixedDelay = 300000) // Every 5 minutes
    public void fetchDisasterData() {
        log.info("Fetching disaster data from external APIs...");
        
        // Fetch weather alerts
        fetchWeatherAlerts();
        
        // Fetch NDMA data
        fetchNDMAData();
        
        // Fetch USGS earthquake data
        fetchEarthquakeData();
    }
    
    private void fetchWeatherAlerts() {
        try {
            String url = weatherApiUrl + "/weather?q=India&appid=" + weatherApiKey + "&units=metric";
            JsonNode response = restTemplate.getForObject(url, JsonNode.class);
            
            if (response != null) {
                processWeatherData(response);
            }
        } catch (Exception e) {
            log.error("Error fetching weather alerts: {}", e.getMessage());
        }
    }
    
    private void processWeatherData(JsonNode data) {
        // Process weather data and create disasters if severe conditions detected
        JsonNode weather = data.get("weather");
        if (weather != null && weather.isArray() && weather.size() > 0) {
            String main = weather.get(0).get("main").asText();
            String description = weather.get(0).get("description").asText();
            
            // Check for severe weather conditions
            if (isSevereWeather(main, description)) {
                Disaster disaster = new Disaster();
                disaster.setName(main + " Alert");
                disaster.setType(mapWeatherToDisasterType(main));
                disaster.setSeverity(determineSeverity(description));
                disaster.setRegion("India");
                disaster.setDescription(description);
                disaster.setStatus("ACTIVE");
                disaster.setStartTime(LocalDateTime.now());
                disaster.setSource("OPENWEATHER");
                
                // Save disaster and create alert
                disaster = disasterRepository.save(disaster);
                
                // Create alert for this disaster
                alertService.createAlertFromDisaster(disaster);
                
                log.info("Created disaster from weather data: {}", disaster.getName());
            }
        }
    }
    
    private void fetchNDMAData() {
        // Implementation for NDMA API integration
        log.info("Fetching NDMA data...");
    }
    
    private void fetchEarthquakeData() {
        try {
            String url = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson";
            JsonNode response = restTemplate.getForObject(url, JsonNode.class);
            
            if (response != null) {
                processEarthquakeData(response);
            }
        } catch (Exception e) {
            log.error("Error fetching earthquake data: {}", e.getMessage());
        }
    }
    
    private void processEarthquakeData(JsonNode data) {
        JsonNode features = data.get("features");
        if (features != null && features.isArray()) {
            for (JsonNode feature : features) {
                JsonNode properties = feature.get("properties");
                JsonNode geometry = feature.get("geometry");
                
                double magnitude = properties.get("mag").asDouble();
                String place = properties.get("place").asText();
                
                // Only process significant earthquakes
                if (magnitude >= 4.0) {
                    Disaster disaster = new Disaster();
                    disaster.setName("Earthquake: " + place);
                    disaster.setType("EARTHQUAKE");
                    disaster.setSeverity(determineEarthquakeSeverity(magnitude));
                    disaster.setRegion(place);
                    disaster.setDescription(String.format("Magnitude %.1f earthquake detected", magnitude));
                    disaster.setStatus("ACTIVE");
                    disaster.setStartTime(LocalDateTime.now());
                    disaster.setSource("USGS");
                    
                    // Add coordinates if available
                    JsonNode coordinates = geometry.get("coordinates");
                    if (coordinates != null && coordinates.size() >= 2) {
                        disaster.setLongitude(coordinates.get(0).asDouble());
                        disaster.setLatitude(coordinates.get(1).asDouble());
                    }
                    
                    disaster = disasterRepository.save(disaster);
                    alertService.createAlertFromDisaster(disaster);
                    
                    log.info("Created earthquake disaster: {}", disaster.getName());
                }
            }
        }
    }
    
    private boolean isSevereWeather(String main, String description) {
        List<String> severeConditions = List.of("storm", "cyclone", "flood", "hurricane", 
                                                "tornado", "thunderstorm", "heavy rain");
        
        return severeConditions.stream()
                .anyMatch(condition -> description.toLowerCase().contains(condition) ||
                                      main.toLowerCase().contains(condition));
    }
    
    private String mapWeatherToDisasterType(String main) {
        switch (main.toLowerCase()) {
            case "thunderstorm":
                return "STORM";
            case "rain":
                return "FLOOD";
            case "snow":
                return "BLIZZARD";
            default:
                return "WEATHER_ALERT";
        }
    }
    
    private String determineSeverity(String description) {
        if (description.contains("extreme") || description.contains("severe")) {
            return "CRITICAL";
        } else if (description.contains("heavy")) {
            return "HIGH";
        } else if (description.contains("moderate")) {
            return "MEDIUM";
        } else {
            return "LOW";
        }
    }
    
    private String determineEarthquakeSeverity(double magnitude) {
        if (magnitude >= 7.0) return "CRITICAL";
        if (magnitude >= 5.5) return "HIGH";
        if (magnitude >= 4.0) return "MEDIUM";
        return "LOW";
    }
    
    public List<Disaster> getAllDisasters() {
        return disasterRepository.findAll();
    }
    
    public List<Disaster> getActiveDisasters() {
        return disasterRepository.findByStatus("ACTIVE");
    }
    
    public Disaster getDisasterById(Long id) {
        return disasterRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Disaster not found"));
    }
    
    @Transactional
    public Disaster updateDisaster(Long id, Disaster disasterDetails) {
        Disaster disaster = getDisasterById(id);
        
        disaster.setName(disasterDetails.getName());
        disaster.setType(disasterDetails.getType());
        disaster.setSeverity(disasterDetails.getSeverity());
        disaster.setRegion(disasterDetails.getRegion());
        disaster.setDescription(disasterDetails.getDescription());
        disaster.setStatus(disasterDetails.getStatus());
        disaster.setEndTime(disasterDetails.getEndTime());
        
        return disasterRepository.save(disaster);
    }
    
    @Transactional
    public void resolveDisaster(Long id) {
        Disaster disaster = getDisasterById(id);
        disaster.setStatus("RESOLVED");
        disaster.setEndTime(LocalDateTime.now());
        disasterRepository.save(disaster);
    }
}

