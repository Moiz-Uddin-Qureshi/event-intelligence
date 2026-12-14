package com.eventintelligence.dto;

public class MonthlyStatDTO {
    private String month;
    private long events;
    private long upcoming;
    private long completed;

    public MonthlyStatDTO() {}

    public MonthlyStatDTO(String month, long events, long upcoming, long completed) {
        this.month = month;
        this.events = events;
        this.upcoming = upcoming;
        this.completed = completed;
    }

    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }

    public long getEvents() { return events; }
    public void setEvents(long events) { this.events = events; }

    public long getUpcoming() { return upcoming; }
    public void setUpcoming(long upcoming) { this.upcoming = upcoming; }

    public long getCompleted() { return completed; }
    public void setCompleted(long completed) { this.completed = completed; }
}
