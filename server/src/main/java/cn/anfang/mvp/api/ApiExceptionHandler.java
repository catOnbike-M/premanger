package cn.anfang.mvp.api;

import cn.anfang.mvp.service.PrescriptionService.ConflictException;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.Map;

@RestControllerAdvice
public class ApiExceptionHandler {
  @ExceptionHandler(ConflictException.class) @ResponseStatus(HttpStatus.CONFLICT)
  Map<String,Object> conflict(Exception e) { return body("CONFLICT", e.getMessage()); }
  @ExceptionHandler({IllegalStateException.class, IllegalArgumentException.class, MethodArgumentNotValidException.class}) @ResponseStatus(HttpStatus.BAD_REQUEST)
  Map<String,Object> badRequest(Exception e) { return body("BAD_REQUEST", e.getMessage()); }
  @ExceptionHandler(java.util.NoSuchElementException.class) @ResponseStatus(HttpStatus.NOT_FOUND)
  Map<String,Object> notFound(Exception e) { return body("NOT_FOUND", e.getMessage()); }
  private Map<String,Object> body(String code, String message) { return Map.of("code", code, "message", message, "timestamp", LocalDateTime.now().toString()); }
}
