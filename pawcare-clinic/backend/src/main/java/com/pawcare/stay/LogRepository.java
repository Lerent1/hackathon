package com.pawcare.stay;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

interface LogRepository extends JpaRepository<RescheduleLog, Long> {
    List<RescheduleLog> findByStayIdOrderById(Long stayId);
}
