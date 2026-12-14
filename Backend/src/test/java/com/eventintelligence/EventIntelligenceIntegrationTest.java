package com.eventintelligence;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EventIntelligenceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldSeedAtLeast30IndoreEventsAndServeMapEndpoint() throws Exception {
        mockMvc.perform(get("/api/events"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(30)));

        mockMvc.perform(get("/api/events/map").param("city", "Indore"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(30)))
                .andExpect(jsonPath("$[0].city", is("Indore")))
                .andExpect(jsonPath("$[0].state", is("Madhya Pradesh")))
                .andExpect(jsonPath("$[0].country", is("India")))
                .andExpect(jsonPath("$[0].latitude", notNullValue()))
                .andExpect(jsonPath("$[0].longitude", notNullValue()));
    }

    @Test
    void shouldSupportSearchCategoryCityAndNearbyQueries() throws Exception {
        mockMvc.perform(get("/api/events/search").param("keyword", "Indore Tech Summit"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].eventName", containsString("Indore Tech Summit")));

        mockMvc.perform(get("/api/events/category/Technology"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(8)));

        mockMvc.perform(get("/api/events/nearby")
                        .param("latitude", "22.7533")
                        .param("longitude", "75.8937")
                        .param("radius", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(3)))
                .andExpect(jsonPath("$[0].distanceKm", lessThanOrEqualTo(5.0)));
    }

    @Test
    void shouldReturnDashboardStatisticsForRecharts() throws Exception {
        mockMvc.perform(get("/api/dashboard/statistics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalEvents", greaterThanOrEqualTo(30)))
                .andExpect(jsonPath("$.totalCategories", greaterThanOrEqualTo(5)))
                .andExpect(jsonPath("$.totalEventLocations", greaterThanOrEqualTo(10)));

        mockMvc.perform(get("/api/dashboard/category-statistics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(5)));

        mockMvc.perform(get("/api/dashboard/monthly-statistics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", is(12)));

        mockMvc.perform(get("/api/dashboard/location-density"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(5)));
    }

    @Test
    void shouldSupportCitySearchAndLandmarkMetadata() throws Exception {
        mockMvc.perform(get("/api/cities/search").param("keyword", "Del"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name", is("Delhi")))
                .andExpect(jsonPath("$[1].name", is("Dehradun")));

        mockMvc.perform(get("/api/cities/Indore"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.landmark", is("Rajwada Palace")))
                .andExpect(jsonPath("$.eventCount", greaterThanOrEqualTo(30)));

        mockMvc.perform(get("/api/cities"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", is(20)));

        mockMvc.perform(get("/api/cities/Udaipur"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.landmark", is("City Palace")));

        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(5)))
                .andExpect(jsonPath("$[0].color", notNullValue()));
    }

    @Test
    void shouldEnforceJwtAuthAndAdminRoleForCrud() throws Exception {
        String eventPayload = """
                {
                  "eventName": "Indore Geospatial Demo Meetup",
                  "description": "Community showcase of Leaflet and OpenStreetMap event intelligence.",
                  "category": "Technology",
                  "eventDate": "2027-05-10",
                  "startTime": "11:00",
                  "venueName": "Brilliant Convention Centre",
                  "city": "Indore",
                  "address": "Scheme 78, Vijay Nagar, Indore",
                  "latitude": 22.7533,
                  "longitude": 75.8937,
                  "organizerName": "Indore Geo Guild",
                  "entryPrice": "₹299"
                }
                """;

        // Unauthenticated POST should fail with 401
        mockMvc.perform(post("/api/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(eventPayload))
                .andExpect(status().isUnauthorized());

        // Register a standard USER -> POST should fail with 403
        String registerPayload = """
                {
                  "name": "Indore Explorer",
                  "email": "explorer.test@indore.in",
                  "password": "Password@123"
                }
                """;
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token", notNullValue()))
                .andReturn();

        String userToken = objectMapper.readTree(regRes.getResponse().getContentAsString())
                .get("token").asText();

        mockMvc.perform(get("/api/auth/profile")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("explorer.test@indore.in")));

        mockMvc.perform(post("/api/events")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(eventPayload))
                .andExpect(status().isForbidden());

        // Login as seeded ADMIN -> full CRUD succeeds
        String adminLogin = """
                {
                  "email": "admin@eventpulse.in",
                  "password": "Admin@123"
                }
                """;
        MvcResult loginRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(adminLogin))
                .andExpect(status().isOk())
                .andReturn();

        String adminToken = objectMapper.readTree(loginRes.getResponse().getContentAsString())
                .get("token").asText();

        MvcResult createRes = mockMvc.perform(post("/api/events")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(eventPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.eventName", is("Indore Geospatial Demo Meetup")))
                .andExpect(jsonPath("$.entryPrice", is("₹299")))
                .andReturn();

        JsonNode createdNode = objectMapper.readTree(createRes.getResponse().getContentAsString());
        long createdId = createdNode.get("id").asLong();

        mockMvc.perform(get("/api/events")
                        .param("keyword", "Geospatial Demo")
                        .param("category", "Technology")
                        .param("city", "Indore"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", is(1)))
                .andExpect(jsonPath("$[0].id", is((int) createdId)));

        MockMultipartFile imageFile = new MockMultipartFile(
                "file", "banner.png", "image/png", new byte[]{1, 2, 3, 4});
        MvcResult uploadRes = mockMvc.perform(multipart("/api/uploads/images")
                        .file(imageFile)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.url", startsWith("/api/uploads/images/")))
                .andReturn();

        String uploadedUrl = objectMapper.readTree(uploadRes.getResponse().getContentAsString())
                .get("url").asText();
        mockMvc.perform(get(uploadedUrl))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/events/" + createdId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deletedId", is((int) createdId)));
    }
}
