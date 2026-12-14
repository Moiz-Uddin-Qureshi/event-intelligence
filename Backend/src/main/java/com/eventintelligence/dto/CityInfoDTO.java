package com.eventintelligence.dto;

public class CityInfoDTO {
    private String name;
    private String state;
    private String country;
    private String landmark;
    private String heading;
    private String description;
    private Double latitude;
    private Double longitude;
    private Integer zoom;
    private String imageUrl;
    private boolean popular;
    private long eventCount;

    public CityInfoDTO() {}

    public CityInfoDTO(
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

    public boolean isPopular() { return popular; }
    public void setPopular(boolean popular) { this.popular = popular; }

    public long getEventCount() { return eventCount; }
    public void setEventCount(long eventCount) { this.eventCount = eventCount; }
}
