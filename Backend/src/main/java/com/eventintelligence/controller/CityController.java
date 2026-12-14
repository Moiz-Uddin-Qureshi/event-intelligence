package com.eventintelligence.controller;

import com.eventintelligence.dto.CityInfoDTO;
import com.eventintelligence.service.CityService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cities")
public class CityController {

    private final CityService cityService;

    public CityController(CityService cityService) {
        this.cityService = cityService;
    }

    @GetMapping
    public ResponseEntity<List<CityInfoDTO>> getAllCities() {
        return ResponseEntity.ok(cityService.getAllCities());
    }

    @GetMapping("/popular")
    public ResponseEntity<List<CityInfoDTO>> getPopularCities() {
        return ResponseEntity.ok(cityService.getPopularCities());
    }

    @GetMapping("/search")
    public ResponseEntity<List<CityInfoDTO>> searchCities(
            @RequestParam(name = "keyword", required = false, defaultValue = "") String keyword) {
        return ResponseEntity.ok(cityService.searchCities(keyword));
    }

    @GetMapping("/{city}")
    public ResponseEntity<CityInfoDTO> getCityInfo(@PathVariable String city) {
        return ResponseEntity.ok(cityService.getCityInfo(city));
    }
}
