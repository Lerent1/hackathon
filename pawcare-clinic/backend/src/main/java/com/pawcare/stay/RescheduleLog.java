package com.pawcare.stay;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "reschedule_logs")
public class RescheduleLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public Long stayId;
    public LocalDate oldDate;
    public LocalDate newDate;
    public int daysBefore;
    public int fee;
    public LocalDate changedOn;
}
