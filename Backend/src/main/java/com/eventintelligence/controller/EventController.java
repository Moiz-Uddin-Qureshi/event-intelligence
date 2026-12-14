package com.eventintelligence.controller;

import com.eventintelligence.dto.EventMapDTO;
import com.eventintelligence.dto.EventRequestDTO;
import com.eventintelligence.dto.EventResponseDTO;
import com.eventintelligence.service.EventService;
import com.eventintelligence.service.EventStreamService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;
    private final EventStreamService eventStreamService;

    public EventController(EventService eventService, EventStreamService eventStreamService) {
        this.eventService = eventService;
        this.eventStreamService = eventStreamService;
    }

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamEvents() {
        return eventStreamService.subscribe();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EventResponseDTO> createEvent(@Valid @RequestBody EventRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(eventService.createEvent(request));
    }

    @GetMapping
    public ResponseEntity<List<EventResponseDTO>> getAllEvents(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(eventService.filterEvents(keyword, category, city, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<EventResponseDTO> getEventById(@PathVariable Long id) {
        return ResponseEntity.ok(eventService.getEventById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<EventResponseDTO> updateEvent(
            @PathVariable Long id,
            @Valid @RequestBody EventRequestDTO request) {
        return ResponseEntity.ok(eventService.updateEvent(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> deleteEvent(@PathVariable Long id) {
        eventService.deleteEvent(id);
        return ResponseEntity.ok(Map.of(
                "message", "Event deleted successfully",
                "deletedId", id));
    }

    @GetMapping("/search")
    public ResponseEntity<List<EventResponseDTO>> searchEvents(
            @RequestParam(name = "keyword", required = false, defaultValue = "") String keyword) {
        return ResponseEntity.ok(eventService.searchEvents(keyword));
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<EventResponseDTO>> getByCategory(@PathVariable String category) {
        return ResponseEntity.ok(eventService.getEventsByCategory(category));
    }

    @GetMapping("/city/{city}")
    public ResponseEntity<List<EventResponseDTO>> getByCity(@PathVariable String city) {
        return ResponseEntity.ok(eventService.getEventsByCity(city));
    }

    @GetMapping("/date")
    public ResponseEntity<List<EventResponseDTO>> getByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(eventService.getEventsByDateRange(startDate, endDate));
    }

    @GetMapping("/nearby")
    public ResponseEntity<List<EventResponseDTO>> getNearbyEvents(
            @RequestParam Double latitude,
            @RequestParam Double longitude,
            @RequestParam(required = false, defaultValue = "15") Double radius) {
        return ResponseEntity.ok(eventService.getNearbyEvents(latitude, longitude, radius));
    }

    @GetMapping("/map")
    public ResponseEntity<List<EventMapDTO>> getMapEvents(
            @RequestParam(required = false, defaultValue = "Indore") String city) {
        return ResponseEntity.ok(eventService.getMapEvents(city));
    }
}
