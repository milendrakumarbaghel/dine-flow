package com.dineflow.advices;

import java.util.Map;
import java.util.NoSuchElementException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {
  @ExceptionHandler({IllegalArgumentException.class, NoSuchElementException.class})
  ResponseEntity<?> bad(Exception exception) {
    return ResponseEntity.badRequest().body(Map.of("error",
        exception.getMessage() == null ? "Invalid request" : exception.getMessage()));
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ResponseEntity<?> invalid(MethodArgumentNotValidException exception) {
    return ResponseEntity.badRequest().body(Map.of("error",
        exception.getBindingResult().getAllErrors().getFirst().getDefaultMessage()));
  }
}
