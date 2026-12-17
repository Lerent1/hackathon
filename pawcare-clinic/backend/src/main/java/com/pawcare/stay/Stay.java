package com.pawcare.stay;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "stays")
public class Stay {
    enum Status { BOOKED, CANCELLED, COMPLETED }
    enum Kennel {
        SMALL(200000), LARGE(250000);
        final int rate;
        Kennel(int rate) { this.rate = rate; }
    }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String petName;
    public String ownerName;
    @Enumerated(EnumType.STRING)
    public Kennel kennelType;
    public LocalDate checkInDate;
    public int nights;
    public int totalPrice;
    public int totalFee;
    public int rescheduleCount;
    public int discount;
    public Integer finalAmount;
    @Enumerated(EnumType.STRING)
    public Status status = Status.BOOKED;
}
