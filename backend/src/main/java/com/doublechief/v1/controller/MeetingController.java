package com.doublechief.v1.controller;

import com.doublechief.v1.dto.meeting.*;
import com.doublechief.v1.entity.Meeting.MeetingStatus;
import com.doublechief.v1.entity.User;
import com.doublechief.v1.service.MeetingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/meetings")
@RequiredArgsConstructor
public class MeetingController {

    private final MeetingService meetingService;

    @PostMapping
    public ResponseEntity<MeetingResponse> create(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody MeetingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(meetingService.create(user, request));
    }

    @PostMapping("/join-now")
    public ResponseEntity<MeetingResponse> joinNow(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody JoinNowRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(meetingService.joinNow(user, request));
    }

    @GetMapping
    public ResponseEntity<Page<MeetingResponse>> list(
            @AuthenticationPrincipal User user,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(meetingService.list(user, pageable));
    }

    @GetMapping("/by-status")
    public ResponseEntity<List<MeetingResponse>> listByStatus(
            @AuthenticationPrincipal User user,
            @RequestParam MeetingStatus status) {
        return ResponseEntity.ok(meetingService.listByStatus(user, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MeetingResponse> getById(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        return ResponseEntity.ok(meetingService.getById(user, id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MeetingResponse> update(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @Valid @RequestBody MeetingRequest request) {
        return ResponseEntity.ok(meetingService.update(user, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        meetingService.delete(user, id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/bot/start")
    public ResponseEntity<MeetingResponse> startBot(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        return ResponseEntity.ok(meetingService.startBot(user, id));
    }

    @PostMapping("/{id}/bot/stop")
    public ResponseEntity<MeetingResponse> stopBot(
            @AuthenticationPrincipal User user,
            @PathVariable Long id) {
        return ResponseEntity.ok(meetingService.stopBot(user, id));
    }
}
