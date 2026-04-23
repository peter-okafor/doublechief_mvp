package com.doublechief.v1.controller;

import com.doublechief.v1.dto.calendar.CalendarEventResponse;
import com.doublechief.v1.entity.User;
import com.doublechief.v1.service.GoogleCalendarService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/calendar")
@RequiredArgsConstructor
public class CalendarController {

    private final GoogleCalendarService calendarService;

    @GetMapping("/auth-url")
    public ResponseEntity<Map<String, String>> getAuthUrl(@AuthenticationPrincipal User user) {
        String url = calendarService.getAuthorizationUrl(user.getId());
        return ResponseEntity.ok(Map.of("url", url));
    }

    @GetMapping("/callback")
    public ResponseEntity<Map<String, String>> callback(
            @RequestParam String code,
            @RequestParam(required = false) String state,
            @AuthenticationPrincipal(errorOnInvalidType = false) User user) {
        // state contains userId when redirected from mobile app
        Long userId = (user != null) ? user.getId() : Long.parseLong(state);
        calendarService.handleCallback(code, userId, user);
        return ResponseEntity.ok(Map.of("status", "Google Calendar connected successfully"));
    }

    @GetMapping("/events")
    public ResponseEntity<List<CalendarEventResponse>> getEvents(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(calendarService.getEvents(user));
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Boolean>> getStatus(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(Map.of("connected", calendarService.isConnected(user)));
    }

    @DeleteMapping("/disconnect")
    public ResponseEntity<Void> disconnect(@AuthenticationPrincipal User user) {
        calendarService.disconnect(user);
        return ResponseEntity.noContent().build();
    }
}
