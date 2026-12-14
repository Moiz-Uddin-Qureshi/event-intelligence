package com.eventintelligence.repository;

import com.eventintelligence.entity.Organizer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface OrganizerRepository extends JpaRepository<Organizer, Long> {
    Optional<Organizer> findByEmailIgnoreCase(String email);
    Optional<Organizer> findByOrganizerNameIgnoreCase(String organizerName);
}
