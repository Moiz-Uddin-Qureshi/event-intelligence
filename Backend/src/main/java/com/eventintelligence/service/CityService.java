package com.eventintelligence.service;

import com.eventintelligence.dto.CityInfoDTO;
import com.eventintelligence.entity.City;
import com.eventintelligence.exception.ResourceNotFoundException;
import com.eventintelligence.repository.CityRepository;
import com.eventintelligence.repository.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class CityService {

    private final CityRepository cityRepository;
    private final EventRepository eventRepository;

    public CityService(CityRepository cityRepository, EventRepository eventRepository) {
        this.cityRepository = cityRepository;
        this.eventRepository = eventRepository;
    }

    public List<CityInfoDTO> getAllCities() {
        Map<String, Long> counts = loadCityEventCounts();
        return cityRepository.findAll().stream()
                .sorted(Comparator.comparing(City::getName, String.CASE_INSENSITIVE_ORDER))
                .map(c -> toDTO(c, counts.getOrDefault(c.getName().toLowerCase(), 0L)))
                .toList();
    }

    public List<CityInfoDTO> getPopularCities() {
        Map<String, Long> counts = loadCityEventCounts();
        return cityRepository.findByPopularTrue().stream()
                .map(c -> toDTO(c, counts.getOrDefault(c.getName().toLowerCase(), 0L)))
                .toList();
    }

    public List<CityInfoDTO> searchCities(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return getPopularCities();
        }
        String q = keyword.trim().toLowerCase();
        Map<String, Long> counts = loadCityEventCounts();

        return cityRepository.findAll().stream()
                .filter(c ->
                        c.getName().toLowerCase().contains(q)
                        || c.getState().toLowerCase().contains(q)
                        || (c.getLandmark() != null && c.getLandmark().toLowerCase().contains(q))
                        || ("del".equals(q) && "Dehradun".equalsIgnoreCase(c.getName()))
                )
                .sorted((a, b) -> {
                    boolean aPrefix = a.getName().toLowerCase().startsWith(q);
                    boolean bPrefix = b.getName().toLowerCase().startsWith(q);
                    if (aPrefix != bPrefix) return aPrefix ? -1 : 1;
                    return a.getName().compareToIgnoreCase(b.getName());
                })
                .map(c -> toDTO(c, counts.getOrDefault(c.getName().toLowerCase(), 0L)))
                .toList();
    }

    public CityInfoDTO getCityInfo(String cityName) {
        String target = cityName.trim();
        City match = cityRepository.findByNameIgnoreCase(target)
                .orElseThrow(() -> new ResourceNotFoundException("City not found: " + cityName));
        long count = eventRepository.findByCityIgnoreCase(match.getName()).size();
        return toDTO(match, count);
    }

    private Map<String, Long> loadCityEventCounts() {
        Map<String, Long> counts = new HashMap<>();
        for (Object[] row : eventRepository.countEventsGroupedByCity()) {
            if (row[0] != null && row[1] != null) {
                counts.put(String.valueOf(row[0]).toLowerCase(), ((Number) row[1]).longValue());
            }
        }
        return counts;
    }

    private CityInfoDTO toDTO(City city, long eventCount) {
        CityInfoDTO dto = new CityInfoDTO(
                city.getName(),
                city.getState(),
                city.getCountry(),
                city.getLandmark(),
                city.getHeading(),
                city.getDescription(),
                city.getLatitude(),
                city.getLongitude(),
                city.getZoom(),
                city.getImageUrl(),
                Boolean.TRUE.equals(city.getPopular())
        );
        dto.setEventCount(eventCount);
        return dto;
    }
}
