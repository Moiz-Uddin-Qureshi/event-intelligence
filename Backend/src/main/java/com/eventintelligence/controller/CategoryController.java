package com.eventintelligence.controller;

import com.eventintelligence.dto.CategoryInfoDTO;
import com.eventintelligence.repository.EventCategoryRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final EventCategoryRepository categoryRepository;

    public CategoryController(EventCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @GetMapping
    public ResponseEntity<List<CategoryInfoDTO>> getCategories() {
        List<CategoryInfoDTO> list = categoryRepository.findAll().stream()
                .map(c -> new CategoryInfoDTO(
                        c.getId(),
                        c.getCategoryName(),
                        c.getDescription(),
                        c.getColor() != null ? c.getColor() : "#4f46e5",
                        c.getIconName() != null ? c.getIconName() : "Calendar"))
                .toList();
        return ResponseEntity.ok(list);
    }
}
