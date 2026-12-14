package com.eventintelligence.service;

import com.eventintelligence.dto.EventMapDTO;
import com.eventintelligence.dto.EventRequestDTO;
import com.eventintelligence.dto.EventResponseDTO;
import com.eventintelligence.entity.Event;
import com.eventintelligence.entity.EventCategory;
import com.eventintelligence.entity.Organizer;
import com.eventintelligence.exception.InvalidEventDataException;
import com.eventintelligence.exception.ResourceNotFoundException;
import com.eventintelligence.mapper.EventMapper;
import com.eventintelligence.repository.EventCategoryRepository;
import com.eventintelligence.repository.EventRepository;
import com.eventintelligence.repository.OrganizerRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class EventService {

    private final EventRepository eventRepository;
    private final EventCategoryRepository categoryRepository;
    private final OrganizerRepository organizerRepository;
    private final LocationService locationService;
    private final EventMapper eventMapper;
    private final EventStreamService eventStreamService;

    public EventService(
            EventRepository eventRepository,
            EventCategoryRepository categoryRepository,
            OrganizerRepository organizerRepository,
            LocationService locationService,
            EventMapper eventMapper,
            EventStreamService eventStreamService) {
        this.eventRepository = eventRepository;
        this.categoryRepository = categoryRepository;
        this.organizerRepository = organizerRepository;
        this.locationService = locationService;
        this.eventMapper = eventMapper;
        this.eventStreamService = eventStreamService;
    }

    public EventResponseDTO createEvent(EventRequestDTO request) {
        validateRequest(request);
        Event event = new Event();
        event.setIsDemoData(false);
        eventMapper.updateEntityFromRequest(event, request);
        attachRelations(event, request);
        Event saved = eventRepository.save(event);
        EventResponseDTO dto = eventMapper.toResponseDTO(saved);
        eventStreamService.broadcast("event-created", dto);
        return dto;
    }

    @Transactional(readOnly = true)
    public List<EventResponseDTO> getAllEvents() {
        return eventRepository.findAll(Sort.by(Sort.Direction.ASC, "eventDate"))
                .stream()
                .map(eventMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EventResponseDTO> filterEvents(String keyword, String category, String city, String status) {
        boolean noKeyword = keyword == null || keyword.isBlank();
        boolean noCategory = category == null || category.isBlank() || "all".equalsIgnoreCase(category);
        boolean noCity = city == null || city.isBlank() || "all".equalsIgnoreCase(city);
        boolean noStatus = status == null || status.isBlank() || "all".equalsIgnoreCase(status);

        if (noKeyword && noCategory && noCity && noStatus) {
            return getAllEvents();
        }

        List<Event> filtered = eventRepository.filterEvents(
                noKeyword ? null : keyword.trim(),
                noCategory ? null : category.trim(),
                noCity ? null : city.trim());

        return filtered.stream()
                .map(eventMapper::toResponseDTO)
                .filter(dto -> noStatus || status.trim().equalsIgnoreCase(dto.getStatus()))
                .toList();
    }

    @Transactional(readOnly = true)
    public EventResponseDTO getEventById(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + id));
        return eventMapper.toResponseDTO(event);
    }

    public EventResponseDTO updateEvent(Long id, EventRequestDTO request) {
        validateRequest(request);
        Event existing = eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + id));
        eventMapper.updateEntityFromRequest(existing, request);
        attachRelations(existing, request);
        Event updated = eventRepository.save(existing);
        EventResponseDTO dto = eventMapper.toResponseDTO(updated);
        eventStreamService.broadcast("event-updated", dto);
        return dto;
    }

    public void deleteEvent(Long id) {
        if (!eventRepository.existsById(id)) {
            throw new ResourceNotFoundException("Event not found with id: " + id);
        }
        eventRepository.deleteById(id);
        eventStreamService.broadcast("event-deleted", Map.of("deletedId", id));
    }

    @Transactional(readOnly = true)
    public List<EventResponseDTO> searchEvents(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return getAllEvents();
        }
        return eventRepository.searchByKeyword(keyword.trim())
                .stream()
                .map(eventMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EventResponseDTO> getEventsByCategory(String category) {
        return eventRepository.findByCategoryIgnoreCase(category.trim())
                .stream()
                .map(eventMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EventResponseDTO> getEventsByCity(String city) {
        return eventRepository.findByCityIgnoreCase(city.trim())
                .stream()
                .map(eventMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EventResponseDTO> getEventsByDateRange(LocalDate startDate, LocalDate endDate) {
        if (startDate == null || endDate == null) {
            throw new InvalidEventDataException("Both startDate and endDate are required");
        }
        if (endDate.isBefore(startDate)) {
            throw new InvalidEventDataException("endDate cannot be earlier than startDate");
        }
        return eventRepository.findByEventDateBetweenOrderByEventDateAsc(startDate, endDate)
                .stream()
                .map(eventMapper::toResponseDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EventResponseDTO> getNearbyEvents(Double latitude, Double longitude, Double radiusKm) {
        double effectiveRadius = radiusKm != null ? radiusKm : 15.0;
        List<Event> allEvents = eventRepository.findAll();
        return locationService.findNearbyEvents(allEvents, latitude, longitude, effectiveRadius);
    }

    @Transactional(readOnly = true)
    public List<EventMapDTO> getMapEvents(String city) {
        List<Event> events = (city != null && !city.isBlank() && !"All".equalsIgnoreCase(city))
                ? eventRepository.findByCityIgnoreCase(city.trim())
                : eventRepository.findAll(Sort.by(Sort.Direction.ASC, "eventDate"));
        return events.stream().map(eventMapper::toMapDTO).toList();
    }

    private void validateRequest(EventRequestDTO request) {
        locationService.validateCoordinates(request.getLatitude(), request.getLongitude());
        if (request.getEventDate() == null) {
            throw new InvalidEventDataException("Event date is required");
        }
        if (request.getEventDate().isBefore(LocalDate.of(2020, 1, 1))) {
            throw new InvalidEventDataException("Event date cannot be earlier than 2020-01-01");
        }
        if (request.getEndTime() != null && request.getStartTime() != null
                && request.getEndTime().isBefore(request.getStartTime())) {
            throw new InvalidEventDataException("End time cannot be before start time");
        }
    }

    private void attachRelations(Event event, EventRequestDTO req) {
        EventCategory category = categoryRepository
                .findByCategoryNameIgnoreCase(req.getCategory().trim())
                .orElseGet(() -> categoryRepository.save(
                        new EventCategory(req.getCategory().trim(), "Events in " + req.getCategory().trim())));
        event.setEventCategory(category);

        String orgEmail = (req.getOrganizerEmail() != null && !req.getOrganizerEmail().isBlank())
                ? req.getOrganizerEmail().trim().toLowerCase()
                : req.getOrganizerName().trim().toLowerCase().replaceAll("[^a-z0-9]+", ".") + "@indoreevents.in";
        event.setOrganizerEmail(orgEmail);

        Organizer organizer = organizerRepository
                .findByEmailIgnoreCase(orgEmail)
                .orElseGet(() -> organizerRepository.save(
                        new Organizer(req.getOrganizerName().trim(), orgEmail, "+91-731-2550100")));
        event.setOrganizer(organizer);
    }
}
