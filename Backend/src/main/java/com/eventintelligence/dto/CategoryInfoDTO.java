package com.eventintelligence.dto;

public class CategoryInfoDTO {
    private Long id;
    private String name;
    private String description;
    private String color;
    private String iconName;

    public CategoryInfoDTO() {}

    public CategoryInfoDTO(Long id, String name, String description, String color, String iconName) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.color = color;
        this.iconName = iconName;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }

    public String getIconName() { return iconName; }
    public void setIconName(String iconName) { this.iconName = iconName; }
}
