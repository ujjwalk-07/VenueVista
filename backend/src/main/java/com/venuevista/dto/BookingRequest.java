package com.venuevista.dto;

import java.util.List;

public class BookingRequest {
    private Long eventId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String paymentMethod;
    private List<Long> seatIds;
    private Boolean vipAddon = false;

    public BookingRequest() {}

    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public String getCustomerPhone() {
        return customerPhone;
    }

    public void setCustomerPhone(String customerPhone) {
        this.customerPhone = customerPhone;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public List<Long> getSeatIds() {
        return seatIds;
    }

    public void setSeatIds(List<Long> seatIds) {
        this.seatIds = seatIds;
    }

    public Boolean getVipAddon() {
        return vipAddon;
    }

    public void setVipAddon(Boolean vipAddon) {
        this.vipAddon = vipAddon;
    }
}
