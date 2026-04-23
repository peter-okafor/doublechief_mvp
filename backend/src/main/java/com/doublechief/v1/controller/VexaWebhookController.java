package com.doublechief.v1.controller;

import com.doublechief.v1.service.MeetingService;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/webhook")
@RequiredArgsConstructor
@Slf4j
public class VexaWebhookController {

    private final MeetingService meetingService;

    /**
     * Receives Vexa status change webhooks.
     * Handles two formats:
     *  1. send_status_webhook.py:  { "event_type": "meeting.status_change", "meeting": { "status": "...", "platform": "...", "native_meeting_id": "..." } }
     *  2. bot_exit_tasks/send_webhook.py: { "status": "...", "platform": "...", "native_meeting_id": "..." }
     */
    @PostMapping("/vexa")
    public ResponseEntity<Void> vexaWebhook(@RequestBody VexaWebhookPayload payload) {
        String status = payload.resolvedStatus();
        String platform = payload.resolvedPlatform();
        String nativeMeetingId = payload.resolvedNativeMeetingId();

        log.info("Vexa webhook received: status={} platform={} nativeMeetingId={}", status, platform, nativeMeetingId);

        if (("completed".equals(status) || "failed".equals(status)) && platform != null && nativeMeetingId != null) {
            meetingService.handleBotLeft(platform, nativeMeetingId);
        }

        return ResponseEntity.ok().build();
    }

    @Data
    public static class VexaWebhookPayload {

        // Format 1: wrapped under "meeting"
        @JsonProperty("event_type")
        private String eventType;
        private MeetingPayload meeting;

        // Format 2: flat top-level fields
        private String status;
        private String platform;
        @JsonProperty("native_meeting_id")
        private String nativeMeetingId;

        public String resolvedStatus() {
            return meeting != null ? meeting.getStatus() : status;
        }

        public String resolvedPlatform() {
            return meeting != null ? meeting.getPlatform() : platform;
        }

        public String resolvedNativeMeetingId() {
            return meeting != null ? meeting.getNativeMeetingId() : nativeMeetingId;
        }

        @Data
        public static class MeetingPayload {
            private String status;
            private String platform;
            @JsonProperty("native_meeting_id")
            private String nativeMeetingId;
        }
    }
}
