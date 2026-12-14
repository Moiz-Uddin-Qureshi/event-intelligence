package com.eventintelligence.dto;

public class DashboardStatisticsDTO {
    private long totalEvents;
    private long upcomingEvents;
    private long completedEvents;
    private long totalCategories;
    private long totalEventLocations;
    private long totalCities;

    public DashboardStatisticsDTO() {}

    public DashboardStatisticsDTO(
            long totalEvents,
            long upcomingEvents,
            long completedEvents,
            long totalCategories,
            long totalEventLocations,
            long totalCities) {
        this.totalEvents = totalEvents;
        this.upcomingEvents = upcomingEvents;
        this.completedEvents = completedEvents;
        this.totalCategories = totalCategories;
        this.totalEventLocations = totalEventLocations;
        this.totalCities = totalCities;
    }

    public long getTotalEvents() { return totalEvents; }
    public void setTotalEvents(long totalEvents) { this.totalEvents = totalEvents; }

    public long getUpcomingEvents() { return upcomingEvents; }
    public void setUpcomingEvents(long upcomingEvents) { this.upcomingEvents = upcomingEvents; }

    public long getCompletedEvents() { return completedEvents; }
    public void setCompletedEvents(long completedEvents) { this.completedEvents = completedEvents; }

    public long getTotalCategories() { return totalCategories; }
    public void setTotalCategories(long totalCategories) { this.totalCategories = totalCategories; }

    public long getTotalEventLocations() { return totalEventLocations; }
    public void setTotalEventLocations(long totalEventLocations) { this.totalEventLocations = totalEventLocations; }

    public long getTotalCities() { return totalCities; }
    public void setTotalCities(long totalCities) { this.totalCities = totalCities; }
}
