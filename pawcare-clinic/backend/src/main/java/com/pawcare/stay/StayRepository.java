package com.pawcare.stay;

import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.*;
import org.springframework.data.jpa.repository.*;
import com.pawcare.stay.Stay.*;

interface StayRepository extends JpaRepository<Stay, Long> {
    List<Stay> findByPetNameContainingIgnoreCaseOrderById(String name);
    List<Stay> findByStatusAndPetNameContainingIgnoreCaseOrderById(Status status, String name);
    List<Stay> findByCheckInDate(LocalDate date);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Stay> findOneById(Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<Stay> findByCheckInDateAndKennelTypeAndStatus(LocalDate date, Kennel type, Status status);
}
