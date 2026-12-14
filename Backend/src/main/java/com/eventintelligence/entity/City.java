package com.eventintelligence.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "cities", uniqueConstraints = {
    @UniqueConstraint(name = "uk_city_name", columnNames = "name")
})
public class City {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 100)
    private String name;

    @Column(nullable = false, length = 100)
    private String state;

    @Column(nullable = false, length = 100)
    private String country = "India";

    @Column(length = 150)
    private String landmark;

    @Column(length = 255)
    private String heading;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(nullable = false)
    private Integer zoom = 12;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(nullable = false)
    private Boolean popular = false;

    public City() {}

    public City(
            String name,
            String state,
            String country,
            String landmark,
            String heading,
            String description,
            Double latitude,
            Double longitude,
            Integer zoom,
            String imageUrl,
            boolean popular) {
        this.name = name;
        this.state = state;
        this.country = country;
        this.landmark = landmark;
        this.heading = heading;
        this.description = description;
        this.latitude = latitude;
        this.longitude = longitude;
        this.zoom = zoom;
        this.imageUrl = imageUrl;
        this.popular = popular;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getLandmark() { return landmark; }
    public void setLandmark(String landmark) { this.landmark = landmark; }

    public String getHeading() { return heading; }
    public void setHeading(String heading) { this.heading = heading; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Integer getZoom() { return zoom; }
    public void setZoom(Integer zoom) { this.zoom = zoom; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public Boolean getPopular() { return popular; }
    public void setPopular(Boolean popular) { this.popular = popular; }
}
