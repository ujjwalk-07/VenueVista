package com.venuevista.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "events")
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 100)
    private String performer;

    @Column(nullable = false, length = 50)
    private String genre; // ROCK_POP, FILM_SCORE, BROADWAY, FILM_FESTIVAL, ELECTRONIC, COMEDY

    @Column(length = 2000)
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "venue_id", nullable = false)
    @JsonIgnoreProperties("sections")
    private Venue venue;

    @Column(nullable = false)
    private LocalDateTime eventDate;

    @Column(length = 20)
    private String doorsOpenTime;

    @Column(nullable = false)
    private Integer durationMinutes;

    @Column(length = 20)
    private String ageRestriction;

    @Column(length = 500)
    private String posterUrl;

    @Column(length = 500)
    private String bannerUrl;

    @Column(nullable = false, length = 30)
    private String status; // UPCOMING, ON_SALE, SOLD_OUT, COMPLETED

    @Column(length = 500)
    private String vipPerks;

    @Column(nullable = false)
    private Double baseTicketPrice;

    public Event() {
    }

    public Event(String title, String performer, String genre, String description, Venue venue, 
                 LocalDateTime eventDate, String doorsOpenTime, Integer durationMinutes, 
                 String ageRestriction, String posterUrl, String bannerUrl, String status, 
                 String vipPerks, Double baseTicketPrice) {
        this.title = title;
        this.performer = performer;
        this.genre = genre;
        this.description = description;
        this.venue = venue;
        this.eventDate = eventDate;
        this.doorsOpenTime = doorsOpenTime;
        this.durationMinutes = durationMinutes;
        this.ageRestriction = ageRestriction;
        this.posterUrl = posterUrl;
        this.bannerUrl = bannerUrl;
        this.status = status;
        this.vipPerks = vipPerks;
        this.baseTicketPrice = baseTicketPrice;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getPerformer() {
        return performer;
    }

    public void setPerformer(String performer) {
        this.performer = performer;
    }

    public String getGenre() {
        return genre;
    }

    public void setGenre(String genre) {
        this.genre = genre;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Venue getVenue() {
        return venue;
    }

    public void setVenue(Venue venue) {
        this.venue = venue;
    }

    public LocalDateTime getEventDate() {
        return eventDate;
    }

    public void setEventDate(LocalDateTime eventDate) {
        this.eventDate = eventDate;
    }

    public String getDoorsOpenTime() {
        return doorsOpenTime;
    }

    public void setDoorsOpenTime(String doorsOpenTime) {
        this.doorsOpenTime = doorsOpenTime;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public String getAgeRestriction() {
        return ageRestriction;
    }

    public void setAgeRestriction(String ageRestriction) {
        this.ageRestriction = ageRestriction;
    }

    public String getPosterUrl() {
        return posterUrl;
    }

    public void setPosterUrl(String posterUrl) {
        this.posterUrl = posterUrl;
    }

    public String getBannerUrl() {
        return bannerUrl;
    }

    public void setBannerUrl(String bannerUrl) {
        this.bannerUrl = bannerUrl;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getVipPerks() {
        return vipPerks;
    }

    public void setVipPerks(String vipPerks) {
        this.vipPerks = vipPerks;
    }

    public Double getBaseTicketPrice() {
        return baseTicketPrice;
    }

    public void setBaseTicketPrice(Double baseTicketPrice) {
        this.baseTicketPrice = baseTicketPrice;
    }
}
