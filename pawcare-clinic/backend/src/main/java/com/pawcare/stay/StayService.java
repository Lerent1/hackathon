package com.pawcare.stay;

import java.time.*;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import static org.springframework.http.HttpStatus.*;
import com.pawcare.stay.Stay.*;

@Service
@Transactional(isolation = Isolation.REPEATABLE_READ)
public class StayService {
    private static final int LIMIT = 4;
    private final StayRepository stays;
    private final LogRepository logs;
    private final LocalDate today;

    StayService(StayRepository stays, LogRepository logs, @Value("${pawcare.today}") String today) {
        this.stays = stays;
        this.logs = logs;
        this.today = LocalDate.parse(today);
    }

    private static void require(boolean condition, String message) {
        if (!condition) throw new ResponseStatusException(BAD_REQUEST, message);
    }

    private static void check(boolean condition, String message) {
        if (!condition) throw new ResponseStatusException(CONFLICT, message);
    }

    private static String name(Object value) {
        String text = value instanceof String s ? s.strip() : "";
        require(!text.isBlank() && text.length() <= 100, "Tên phải có từ 1 đến 100 ký tự");
        return text;
    }

    private static LocalDate date(Object value) {
        if (value instanceof String s && s.matches("[1-9][0-9]{3}-[0-9]{2}-[0-9]{2}")) {
            try {
                return LocalDate.parse(s);
            } catch (DateTimeParseException e) {
                throw new ResponseStatusException(BAD_REQUEST, "Ngày không tồn tại");
            }
        }
        throw new ResponseStatusException(BAD_REQUEST, "Cần ngày theo dạng YYYY-MM-DD");
    }

    public List<Stay> list(String petName, String status) {
        String query = petName.strip();
        if (status == null) return stays.findByPetNameContainingIgnoreCaseOrderById(query);
        require(Arrays.stream(Status.values()).anyMatch(s -> s.name().equals(status)), "Sai trạng thái");
        return stays.findByStatusAndPetNameContainingIgnoreCaseOrderById(Status.valueOf(status), query);
    }

    private Stay booked(Long id) {
        Stay stay = stays.findOneById(id).orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Không tìm thấy đơn"));
        check(stay.status == Status.BOOKED, "Chỉ được thao tác trên đơn BOOKED");
        return stay;
    }

    private void capacity(LocalDate day, Kennel type) {
        require(!day.isBefore(today), "Ngày nhận không được trước ngày hệ thống");
        // Lock matching records and index gaps in InnoDB until the transaction commits.
        check(stays.findByCheckInDateAndKennelTypeAndStatus(day, type, Status.BOOKED).size() < LIMIT,
                "Đã hết chuồng " + type + " trong ngày này");
    }

    public Stay create(Map<String,Object> body) {
        Stay stay = new Stay();
        stay.petName = name(body.get("petName"));
        stay.ownerName = name(body.get("ownerName"));
        Object type = body.get("kennelType");
        require("SMALL".equals(type) || "LARGE".equals(type), "Sai loại chuồng");
        stay.kennelType = Kennel.valueOf((String) type);
        stay.checkInDate = date(body.get("checkInDate"));
        require(body.get("nights") instanceof Integer n && n >= 1 && n <= 30, "Số đêm phải là số nguyên từ 1 đến 30");
        stay.nights = (Integer) body.get("nights");
        capacity(stay.checkInDate, stay.kennelType);
        stay.totalPrice = stay.kennelType.rate * stay.nights;
        return stays.save(stay);
    }

    public Stay cancel(Long id) {
        Stay stay = booked(id);
        stay.status = Status.CANCELLED;
        return stay;
    }

    public List<RescheduleLog> history(Long id) {
        if (!stays.existsById(id)) throw new ResponseStatusException(NOT_FOUND, "Không tìm thấy đơn");
        return logs.findByStayIdOrderById(id);
    }

    record Change(Stay stay, int fee, List<RescheduleLog> history) {}

    public Change change(Long id, Object value) {
        Stay stay = booked(id);
        LocalDate next = date(value);
        require(!next.equals(stay.checkInDate) && !next.isBefore(today), "Ngày mới phải khác ngày cũ và từ hôm nay");
        check(stay.rescheduleCount < 2, "Đã đổi đủ hai lần");
        int days = Math.toIntExact(ChronoUnit.DAYS.between(today, stay.checkInDate));
        check(days >= 0, "Đã qua ngày nhận");
        capacity(next, stay.kennelType);

        RescheduleLog log = new RescheduleLog();
        log.stayId = id;
        log.oldDate = stay.checkInDate;
        log.newDate = next;
        log.daysBefore = days;
        log.changedOn = today;
        int percent = days == 0 ? 30 : days <= 2 ? 15 : 0;
        log.fee = (stay.totalPrice * percent + 50) / 100;
        logs.save(log);
        stay.totalFee += log.fee;
        stay.rescheduleCount++;
        stay.checkInDate = next;
        return new Change(stay, log.fee, logs.findByStayIdOrderById(id));
    }

    public Stay complete(Long id, Object code) {
        Stay stay = booked(id);
        if (code != null && !"".equals(code)) {
            require("PAW10".equals(code) && stay.nights >= 2, "Chỉ áp dụng PAW10 cho đơn từ hai đêm");
            stay.discount = Math.min(100000, (stay.totalPrice + 5) / 10);
        }
        stay.finalAmount = stay.totalPrice + stay.totalFee - stay.discount;
        stay.status = Status.COMPLETED;
        return stay;
    }

    record Capacity(int used, int free, int total) {
        Capacity(int used) { this(used, LIMIT - used, LIMIT); }
    }
    record Report(LocalDate date, Capacity small, Capacity large, int completedCount,
                  long totalPrice, long totalFee, long discount, long finalAmount) {}

    public Report report(String value) {
        LocalDate day = date(value);
        int small = 0, large = 0, count = 0;
        long price = 0, fee = 0, discount = 0, amount = 0;
        for (Stay stay : stays.findByCheckInDate(day)) {
            if (stay.status == Status.BOOKED) {
                if (stay.kennelType == Kennel.SMALL) small++;
                else large++;
            } else if (stay.status == Status.COMPLETED) {
                count++;
                price += stay.totalPrice;
                fee += stay.totalFee;
                discount += stay.discount;
                amount += stay.finalAmount == null ? stay.totalPrice : stay.finalAmount;
            }
        }
        return new Report(day, new Capacity(small), new Capacity(large), count, price, fee, discount, amount);
    }
}
