package com.eventintelligence.dto;

import java.util.List;

public class LocationDensityDTO {
    private String area;
    private String venueName;
    private long eventCount;
    private long totalExpectedVisitors;
    private double latitude;
    private double longitude;
    private double densityWeight;
    private List<String> categories;

    public LocationDensityDTO() {}

    public String getArea() { return area; }
    public void setArea(String area) { this.area = area; }

    public String getVenueName() { return venueName; }
    public void setVenueName(String venueName) { this.venueName = venueName; }

    public long getEventCount() { return eventCount; }
    public void setEventCount(long eventCount) { this.eventCount = eventCount; }

    public long getTotalExpectedVisitors() { return totalExpectedVisitors; }
    public void setTotalExpectedVisitors(long totalExpectedVisitors) { this.totalExpectedVisitors = totalExpectedVisitors; }

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }

    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }

    public double getDensityWeight() { return densityWeight; }
    public void setDensityWeight(double densityWeight) { this.densityWeight = densityWeight; }

    public List<String> getCategories() { return categories; }
    public void setCategories(List<String> categories) { this.categories = categories; }
}
