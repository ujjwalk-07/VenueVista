package com.venuevista.dto;

import java.util.List;

public class SeatingChartDto {
    private Long venueId;
    private String venueName;
    private String stageType;
    private Integer totalCapacity;
    private Long eventId;
    private String eventTitle;
    private Double baseTicketPrice;
    private List<SectionDto> sections;

    public SeatingChartDto() {}

    public Long getVenueId() {
        return venueId;
    }

    public void setVenueId(Long venueId) {
        this.venueId = venueId;
    }

    public String getVenueName() {
        return venueName;
    }

    public void setVenueName(String venueName) {
        this.venueName = venueName;
    }

    public String getStageType() {
        return stageType;
    }

    public void setStageType(String stageType) {
        this.stageType = stageType;
    }

    public Integer getTotalCapacity() {
        return totalCapacity;
    }

    public void setTotalCapacity(Integer totalCapacity) {
        this.totalCapacity = totalCapacity;
    }

    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public String getEventTitle() {
        return eventTitle;
    }

    public void setEventTitle(String eventTitle) {
        this.eventTitle = eventTitle;
    }

    public Double getBaseTicketPrice() {
        return baseTicketPrice;
    }

    public void setBaseTicketPrice(Double baseTicketPrice) {
        this.baseTicketPrice = baseTicketPrice;
    }

    public List<SectionDto> getSections() {
        return sections;
    }

    public void setSections(List<SectionDto> sections) {
        this.sections = sections;
    }
}
