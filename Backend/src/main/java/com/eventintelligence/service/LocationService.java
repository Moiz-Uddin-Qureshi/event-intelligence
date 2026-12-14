package com.eventintelligence.service;

import com.eventintelligence.dto.EventResponseDTO;
import com.eventintelligence.dto.LocationDensityDTO;
import com.eventintelligence.entity.Event;
import com.eventintelligence.exception.InvalidEventDataException;
import com.eventintelligence.mapper.EventMapper;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class LocationService {

    private static final double EARTH_RADIUS_KM = 6371.0;

    private final EventMapper eventMapper;

    public LocationService(EventMapper eventMapper) {
        this.eventMapper = eventMapper;
    }

    /**
     * Validate latitude and longitude bounds.
     */
    public void validateCoordinates(Double latitude, Double longitude) {
        if (latitude == null || longitude == null
                || Double.isNaN(latitude) || Double.isNaN(longitude)
                || latitude < -90.0 || latitude > 90.0
                || longitude < -180.0 || longitude > 180.0) {
            throw new InvalidEventDataException(
                    "Invalid geographical coordinates: latitude must be [-90, 90] and longitude [-180, 180]");
        }
    }

    /**
     * Calculate Haversine distance in kilometers between two geographical points.
     */
    public double calculateDistanceKm(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1))
                        * Math.cos(Math.toRadians(lat2))
                        * Math.sin(dLon / 2)
                        * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(EARTH_RADIUS_KM * c * 100.0) / 100.0;
    }

    /**
     * Find events within radiusKm of user coordinates, sorted nearest-first.
     */
    public List<EventResponseDTO> findNearbyEvents(
            List<Event> events, double userLat, double userLon, double radiusKm) {
        validateCoordinates(userLat, userLon);
        if (radiusKm <= 0) {
            throw new InvalidEventDataException("Search radius must be greater than 0 km");
        }

        return events.stream()
                .map(ev -> {
                    double dist = calculateDistanceKm(userLat, userLon, ev.getLatitude(), ev.getLongitude());
                    return eventMapper.toResponseDTO(ev, dist);
                })
                .filter(dto -> dto.getDistanceKm() != null && dto.getDistanceKm() <= radiusKm)
                .sorted(Comparator.comparingDouble(EventResponseDTO::getDistanceKm))
                .toList();
    }

    /**
     * Group events by geographical area/venue and calculate event density metrics & heatmap weights.
     */
    public List<LocationDensityDTO> calculateAreaDensity(List<Event> events) {
        Map<String, List<Event>> grouped = events.stream()
                .collect(Collectors.groupingBy(ev -> {
                    if (ev.getArea() != null && !ev.getArea().isBlank()) {
                        return ev.getArea().trim();
                    }
                    return ev.getVenueName();
                }));

        long maxCount = grouped.values().stream().mapToLong(List::size).max().orElse(1L);

        return grouped.entrySet().stream()
                .map(entry -> {
                    List<Event> groupEvents = entry.getValue();
                    Event sample = groupEvents.get(0);
                    double avgLat = groupEvents.stream().mapToDouble(Event::getLatitude).average().orElse(sample.getLatitude());
                    double avgLng = groupEvents.stream().mapToDouble(Event::getLongitude).average().orElse(sample.getLongitude());
                    long totalVisitors = groupEvents.stream()
                            .mapToLong(e -> e.getExpectedVisitors() != null ? e.getExpectedVisitors() : 0)
                            .sum();
                    List<String> categories = groupEvents.stream()
                            .map(Event::getCategory)
                            .distinct()
                            .sorted()
                            .toList();

                    LocationDensityDTO dto = new LocationDensityDTO();
                    dto.setArea(entry.getKey());
                    dto.setVenueName(sample.getVenueName());
                    dto.setEventCount(groupEvents.size());
                    dto.setTotalExpectedVisitors(totalVisitors);
                    dto.setLatitude(Math.round(avgLat * 10000.0) / 10000.0);
                    dto.setLongitude(Math.round(avgLng * 10000.0) / 10000.0);
                    dto.setDensityWeight(Math.round(((double) groupEvents.size() / maxCount) * 100.0) / 100.0);
                    dto.setCategories(categories);
                    return dto;
                })
                .sorted(Comparator.comparingLong(LocationDensityDTO::getEventCount).reversed())
                .toList();
    }

    /**
     * Generate heatmap visualization coordinate weights for events.
     */
    public List<Map<String, Object>> getHeatmapData(List<Event> events) {
        return events.stream()
                .map(ev -> {
                    Map<String, Object> point = new LinkedHashMap<>();
                    point.put("eventId", ev.getId());
                    point.put("eventName", ev.getEventName());
                    point.put("venueName", ev.getVenueName());
                    point.put("area", ev.getArea() != null ? ev.getArea() : ev.getVenueName());
                    point.put("latitude", ev.getLatitude());
                    point.put("longitude", ev.getLongitude());
                    double visitors = ev.getExpectedVisitors() != null ? ev.getExpectedVisitors() : 250;
                    point.put("intensity", Math.min(1.0, Math.round((visitors / 5000.0) * 100.0) / 100.0));
                    return point;
                })
                .toList();
    }
}
