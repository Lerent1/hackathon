package com.pawcare.stay;

import java.util.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.dao.PessimisticLockingFailureException;

@RestController
@RequestMapping("/api")
public class StayController {
    private final StayService service;
    StayController(StayService service) { this.service = service; }

    @GetMapping("/stays")
    List<Stay> list(@RequestParam(defaultValue = "") String petName,
                    @RequestParam(required = false) String status) {
        return service.list(petName, status);
    }

    @PostMapping("/stays")
    @ResponseStatus(HttpStatus.CREATED)
    Stay create(@RequestBody Map<String,Object> body) { return service.create(body); }

    @PostMapping("/stays/{id}/cancel")
    Stay cancel(@PathVariable Long id) { return service.cancel(id); }

    @PostMapping("/stays/{id}/reschedule")
    StayService.Change change(@PathVariable Long id, @RequestBody Map<String,Object> body) {
        return service.change(id, body.get("newDate"));
    }

    @GetMapping("/stays/{id}/history")
    List<RescheduleLog> history(@PathVariable Long id) { return service.history(id); }

    @PostMapping("/stays/{id}/complete")
    Stay complete(@PathVariable Long id, @RequestBody(required = false) Map<String,Object> body) {
        return service.complete(id, body == null ? null : body.get("loyaltyCode"));
    }

    @GetMapping("/report")
    StayService.Report report(@RequestParam(required = false) String date) {
        return service.report(date);
    }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<?> error(ResponseStatusException ex) {
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of("error", ex.getReason()));
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String,String> invalid() { return Map.of("error", "Dữ liệu không hợp lệ"); }

    @ExceptionHandler(PessimisticLockingFailureException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    Map<String,String> conflict() { return Map.of("error", "Có thay đổi đồng thời, vui lòng thử lại"); }
}
