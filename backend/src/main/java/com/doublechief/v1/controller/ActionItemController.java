package com.doublechief.v1.controller;

import com.doublechief.v1.dto.actionitem.ActionItemRequest;
import com.doublechief.v1.dto.actionitem.ActionItemResponse;
import com.doublechief.v1.entity.User;
import com.doublechief.v1.service.ActionItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class ActionItemController {

    private final ActionItemService actionItemService;

    // Meeting-scoped endpoints
    @GetMapping("/api/v1/meetings/{meetingId}/action-items")
    public ResponseEntity<List<ActionItemResponse>> getByMeeting(@PathVariable Long meetingId) {
        return ResponseEntity.ok(actionItemService.getByMeeting(meetingId));
    }

    @PostMapping("/api/v1/meetings/{meetingId}/action-items")
    public ResponseEntity<ActionItemResponse> create(
            @AuthenticationPrincipal User user,
            @PathVariable Long meetingId,
            @Valid @RequestBody ActionItemRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(actionItemService.create(user, meetingId, request));
    }

    @PostMapping("/api/v1/meetings/{meetingId}/action-items/generate")
    public ResponseEntity<List<ActionItemResponse>> generate(
            @AuthenticationPrincipal User user,
            @PathVariable Long meetingId) {
        return ResponseEntity.ok(actionItemService.generateFromTranscript(user, meetingId));
    }

    // Action item-level endpoints
    @PutMapping("/api/v1/action-items/{id}")
    public ResponseEntity<ActionItemResponse> update(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @Valid @RequestBody ActionItemRequest request) {
        return ResponseEntity.ok(actionItemService.update(user, id, request));
    }

    @PostMapping("/api/v1/action-items/{id}/toggle")
    public ResponseEntity<ActionItemResponse> toggle(@PathVariable Long id) {
        return ResponseEntity.ok(actionItemService.toggleComplete(id));
    }

    @DeleteMapping("/api/v1/action-items/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        actionItemService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // User-level: pending action items + count
    @GetMapping("/api/v1/action-items/pending")
    public ResponseEntity<List<ActionItemResponse>> getPending(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(actionItemService.getPendingForUser(user));
    }

    @GetMapping("/api/v1/action-items/pending/count")
    public ResponseEntity<Map<String, Long>> getPendingCount(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(Map.of("count", actionItemService.countPendingForUser(user)));
    }
}
