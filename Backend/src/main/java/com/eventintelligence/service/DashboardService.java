package com.eventintelligence.service;

import com.eventintelligence.dto.*;
import com.eventintelligence.entity.Event;
import com.eventintelligence.entity.EventStatus;
import com.eventintelligence.repository.EventCategoryRepository;
import com.eventintelligence.repository.EventRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final EventRepository eventRepository;
    private final EventCategoryRepository categoryRepository;
    private final LocationService locationService;

    public DashboardService(
            EventRepository eventRepository,
            EventCategoryRepository categoryRepository,
            LocationService locationService) {
        this.eventRepository = eventRepository;
        this.categoryRepository = categoryRepository;
        this.locationService = locationService;
    }

    public DashboardStatisticsDTO getStatistics() {
        List<Event> events = eventRepository.findAll();
        long totalEvents = events.size();
        long upcoming = events.stream().filter(this::isUpcoming).count();
        long completed = totalEvents - upcoming;
        long totalCategories = Math.max(
                categoryRepository.count(),
                events.stream().map(Event::getCategory).distinct().count());
        long totalLocations = events.stream()
                .map(e -> e.getVenueName() + "|" + e.getCity())
                .distinct()
                .count();
        long totalCities = events.stream()
                .map(Event::getCity)
                .filter(Objects::nonNull)
                .distinct()
                .count();

        return new DashboardStatisticsDTO(
                totalEvents, upcoming, completed, totalCategories, totalLocations, totalCities);
    }

    public List<CategoryStatDTO> getCategoryStatistics() {
        List<Event> events = eventRepository.findAll();
        Map<String, Long> counts = new LinkedHashMap<>();
        for (Event ev : events) {
            counts.merge(ev.getCategory(), 1L, Long::sum);
        }
        return counts.entrySet().stream()
                .map(e -> new CategoryStatDTO(e.getKey(), e.getValue()))
                .sorted(Comparator.comparingLong(CategoryStatDTO::getCount).reversed())
                .toList();
    }

    public List<MonthlyStatDTO> getMonthlyStatistics() {
        List<Event> events = eventRepository.findAll();
        long[] total = new long[12];
        long[] upcoming = new long[12];
        long[] completed = new long[12];

        for (Event ev : events) {
            if (ev.getEventDate() != null) {
                int idx = ev.getEventDate().getMonthValue() - 1;
                total[idx]++;
                if (isUpcoming(ev)) upcoming[idx]++;
                else completed[idx]++;
            }
        }

        List<MonthlyStatDTO> stats = new ArrayList<>(12);
        for (int i = 0; i < 12; i++) {
            String monthShort = Month.of(i + 1).getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            stats.add(new MonthlyStatDTO(monthShort, total[i], upcoming[i], completed[i]));
        }
        return stats;
    }

    public List<CityStatDTO> getCityStatistics() {
        List<Event> events = eventRepository.findAll();
        Map<String, Long> counts = new LinkedHashMap<>();
        for (Event ev : events) {
            counts.merge(ev.getCity(), 1L, Long::sum);
        }
        return counts.entrySet().stream()
                .map(e -> new CityStatDTO(e.getKey(), e.getValue()))
                .sorted(Comparator.comparingLong(CityStatDTO::getCount).reversed())
                .toList();
    }

    public List<LocationDensityDTO> getLocationDensity() {
        return locationService.calculateAreaDensity(eventRepository.findAll());
    }

    public List<Map<String, Object>> getHeatmapData() {
        return locationService.getHeatmapData(eventRepository.findAll());
    }

    private boolean isUpcoming(Event ev) {
        if (ev.getStatus() == EventStatus.COMPLETED) return false;
        if (ev.getStatus() == EventStatus.UPCOMING && ev.getEventDate() != null) {
            return !ev.getEventDate().isBefore(LocalDate.now());
        }
        return ev.getEventDate() == null || !ev.getEventDate().isBefore(LocalDate.now());
    }
}
