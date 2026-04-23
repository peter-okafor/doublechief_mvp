package com.doublechief.v1.controller;

import com.doublechief.v1.dto.transcript.TranscriptEntryResponse;
import com.doublechief.v1.service.TranscriptService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/meetings")
@RequiredArgsConstructor
public class TranscriptController {

    private final TranscriptService transcriptService;

    @GetMapping("/{meetingId}/transcript")
    public ResponseEntity<Page<TranscriptEntryResponse>> getTranscript(
            @PathVariable Long meetingId,
            @PageableDefault(size = 100) Pageable pageable) {
        return ResponseEntity.ok(transcriptService.getTranscript(meetingId, pageable));
    }

    @GetMapping("/{meetingId}/transcript/full")
    public ResponseEntity<List<TranscriptEntryResponse>> getFullTranscript(@PathVariable Long meetingId) {
        return ResponseEntity.ok(transcriptService.getFullTranscript(meetingId));
    }

    /**
     * Webhook endpoint called by Vexa when new transcript segment is ready.
     * No auth required (called server-to-server).
     */
    @PostMapping("/{meetingId}/transcript/webhook")
    public ResponseEntity<TranscriptEntryResponse> webhookEntry(
            @PathVariable Long meetingId,
            @RequestBody VexaWebhookPayload payload) {
        TranscriptEntryResponse entry = transcriptService.addEntry(
                meetingId,
                payload.getSpeaker(),
                payload.getText(),
                payload.getTimestamp()
        );
        return ResponseEntity.ok(entry);
    }

    @Data
    public static class VexaWebhookPayload {
        private String speaker;
        private String text;
        private Double timestamp;
    }
}
