package com.eventintelligence.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "event_categories", uniqueConstraints = {
    @UniqueConstraint(name = "uk_category_name", columnNames = "category_name")
})
public class EventCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "category_name", nullable = false, unique = true, length = 100)
    private String categoryName;

    @Column(length = 500)
    private String description;

    @Column(length = 20)
    private String color = "#4f46e5";

    @Column(name = "icon_name", length = 50)
    private String iconName = "Calendar";

    public EventCategory() {}

    public EventCategory(String categoryName, String description) {
        this.categoryName = categoryName;
        this.description = description;
    }

    public EventCategory(String categoryName, String description, String color, String iconName) {
        this.categoryName = categoryName;
        this.description = description;
        this.color = color;
        this.iconName = iconName;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }

    public String getIconName() { return iconName; }
    public void setIconName(String iconName) { this.iconName = iconName; }
}
