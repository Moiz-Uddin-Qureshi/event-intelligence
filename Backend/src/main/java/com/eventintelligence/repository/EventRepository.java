package com.eventintelligence.repository;

import com.eventintelligence.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByCategoryIgnoreCase(String category);

    List<Event> findByCityIgnoreCase(String city);

    List<Event> findByEventDateBetweenOrderByEventDateAsc(LocalDate startDate, LocalDate endDate);

    @Query("SELECT LOWER(e.city), COUNT(e) FROM Event e WHERE e.city IS NOT NULL GROUP BY LOWER(e.city)")
    List<Object[]> countEventsGroupedByCity();

    @Query("""
        SELECT e FROM Event e
        WHERE (:keyword IS NULL OR :keyword = '' OR
               LOWER(e.eventName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(e.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(e.venueName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(e.city) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(e.area) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(e.organizerName) LIKE LOWER(CONCAT('%', :keyword, '%')))
          AND (:category IS NULL OR :category = '' OR LOWER(:category) = 'all' OR LOWER(e.category) = LOWER(:category))
          AND (:city IS NULL OR :city = '' OR LOWER(:city) = 'all' OR LOWER(e.city) = LOWER(:city))
        ORDER BY e.eventDate ASC
        """)
    List<Event> filterEvents(
            @Param("keyword") String keyword,
            @Param("category") String category,
            @Param("city") String city);

    @Query("""
        SELECT e FROM Event e
        WHERE LOWER(e.eventName) LIKE LOWER(CONCAT('%', :keyword, '%'))
           OR LOWER(e.description) LIKE LOWER(CONCAT('%', :keyword, '%'))
           OR LOWER(e.venueName) LIKE LOWER(CONCAT('%', :keyword, '%'))
           OR LOWER(e.city) LIKE LOWER(CONCAT('%', :keyword, '%'))
           OR LOWER(e.area) LIKE LOWER(CONCAT('%', :keyword, '%'))
           OR LOWER(e.organizerName) LIKE LOWER(CONCAT('%', :keyword, '%'))
           OR LOWER(e.category) LIKE LOWER(CONCAT('%', :keyword, '%'))
        ORDER BY e.eventDate ASC
        """)
    List<Event> searchByKeyword(@Param("keyword") String keyword);
}
