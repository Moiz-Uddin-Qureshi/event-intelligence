package com.eventintelligence.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "organizers", uniqueConstraints = {
    @UniqueConstraint(name = "uk_organizer_email", columnNames = "email")
})
public class Organizer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "organizer_name", nullable = false, length = 150)
    private String organizerName;

    @Column(nullable = false, unique = true, length = 180)
    private String email;

    @Column(length = 30)
    private String phone;

    public Organizer() {}

    public Organizer(String organizerName, String email, String phone) {
        this.organizerName = organizerName;
        this.email = email;
        this.phone = phone;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getOrganizerName() { return organizerName; }
    public void setOrganizerName(String organizerName) { this.organizerName = organizerName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
}
