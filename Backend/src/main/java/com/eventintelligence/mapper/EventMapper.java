package com.eventintelligence.mapper;

import com.eventintelligence.dto.EventMapDTO;
import com.eventintelligence.dto.EventRequestDTO;
import com.eventintelligence.dto.EventResponseDTO;
import com.eventintelligence.dto.UserProfileDTO;
import com.eventintelligence.entity.Event;
import com.eventintelligence.entity.EventStatus;
import com.eventintelligence.entity.User;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class EventMapper {

    public EventResponseDTO toResponseDTO(Event event, Double distanceKm) {
        EventResponseDTO dto = new EventResponseDTO();
        dto.setId(event.getId());
        dto.setEventName(event.getEventName());
        dto.setDescription(event.getDescription());
        dto.setCategory(event.getCategory());
        dto.setEventDate(event.getEventDate());
        dto.setStartTime(event.getStartTime());
        dto.setEndTime(event.getEndTime());
        dto.setVenueName(event.getVenueName());
        dto.setCity(event.getCity());
        dto.setState(event.getState());
        dto.setCountry(event.getCountry());
        dto.setArea(event.getArea());
        dto.setAddress(event.getAddress());
        dto.setLatitude(event.getLatitude());
        dto.setLongitude(event.getLongitude());
        dto.setEventImage(event.getEventImage());
        dto.setOrganizerName(event.getOrganizerName());
        dto.setOrganizerEmail(event.getOrganizerEmail());
        dto.setExpectedVisitors(event.getExpectedVisitors());
        dto.setEntryPrice(event.getEntryPrice() != null && !event.getEntryPrice().isBlank() ? event.getEntryPrice() : "Free");
        dto.setStatus(resolveStatus(event));
        dto.setIsDemoData(event.getIsDemoData());
        dto.setDistanceKm(distanceKm);
        dto.setCreatedAt(event.getCreatedAt());
        return dto;
    }

    public EventResponseDTO toResponseDTO(Event event) {
        return toResponseDTO(event, null);
    }

    public EventMapDTO toMapDTO(Event event) {
        EventMapDTO dto = new EventMapDTO();
        dto.setId(event.getId());
        dto.setEventName(event.getEventName());
        dto.setCategory(event.getCategory());
        dto.setVenueName(event.getVenueName());
        dto.setCity(event.getCity());
        dto.setState(event.getState());
        dto.setCountry(event.getCountry());
        dto.setLatitude(event.getLatitude());
        dto.setLongitude(event.getLongitude());
        dto.setEventDate(event.getEventDate());
        dto.setEventImage(event.getEventImage());
        return dto;
    }

    public void updateEntityFromRequest(Event target, EventRequestDTO req) {
        target.setEventName(req.getEventName().trim());
        target.setDescription(req.getDescription().trim());
        target.setCategory(req.getCategory().trim());
        target.setEventDate(req.getEventDate());
        target.setStartTime(req.getStartTime());
        target.setEndTime(req.getEndTime());
        target.setVenueName(req.getVenueName().trim());
        target.setCity(req.getCity().trim());
        target.setState(
                req.getState() != null && !req.getState().isBlank()
                        ? req.getState().trim()
                        : "Madhya Pradesh");
        target.setCountry(
                req.getCountry() != null && !req.getCountry().isBlank()
                        ? req.getCountry().trim()
                        : "India");
        target.setArea(req.getArea() != null ? req.getArea().trim() : null);
        target.setAddress(req.getAddress().trim());
        target.setLatitude(req.getLatitude());
        target.setLongitude(req.getLongitude());
        target.setEventImage(req.getEventImage());
        target.setOrganizerName(req.getOrganizerName().trim());
        target.setOrganizerEmail(req.getOrganizerEmail());
        target.setExpectedVisitors(req.getExpectedVisitors() != null ? req.getExpectedVisitors() : 250);
        target.setEntryPrice(
                req.getEntryPrice() != null && !req.getEntryPrice().isBlank()
                        ? req.getEntryPrice().trim()
                        : "Free");
        if (req.getStatus() != null && !req.getStatus().isBlank()) {
            target.setStatus(EventStatus.valueOf(req.getStatus().trim().toUpperCase()));
        } else {
            target.setStatus(
                    req.getEventDate().isBefore(LocalDate.now())
                            ? EventStatus.COMPLETED
                            : EventStatus.UPCOMING);
        }
    }

    public UserProfileDTO toUserProfileDTO(User user) {
        return new UserProfileDTO(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name(),
                user.getCreatedAt()
        );
    }

    private String resolveStatus(Event event) {
        if (event.getStatus() != null) {
            return event.getStatus().name();
        }
        return event.getEventDate() != null && event.getEventDate().isBefore(LocalDate.now())
                ? EventStatus.COMPLETED.name()
                : EventStatus.UPCOMING.name();
    }
}
