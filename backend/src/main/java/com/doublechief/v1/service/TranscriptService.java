package com.doublechief.v1.service;

import com.doublechief.v1.dto.transcript.TranscriptEntryResponse;
import com.doublechief.v1.entity.Meeting;
import com.doublechief.v1.entity.TranscriptEntry;
import com.doublechief.v1.exception.NotFoundException;
import com.doublechief.v1.repository.MeetingRepository;
import com.doublechief.v1.repository.TranscriptEntryRepository;
import com.doublechief.v1.websocket.TranscriptWebSocketHandler;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class TranscriptService {

    private final TranscriptEntryRepository transcriptEntryRepository;
    private final MeetingRepository meetingRepository;
    private final TranscriptWebSocketHandler webSocketHandler;

    @Transactional(readOnly = true)
    public Page<TranscriptEntryResponse> getTranscript(Long meetingId, Pageable pageable) {
        return transcriptEntryRepository.findByMeetingIdOrderByCreatedAtAsc(meetingId, pageable)
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public List<TranscriptEntryResponse> getFullTranscript(Long meetingId) {
        return transcriptEntryRepository.findByMeetingIdOrderByCreatedAtAsc(meetingId)
                .stream().map(this::toResponse).toList();
    }

    /**
     * Called by Vexa webhook when a new transcript segment arrives.
     * Persists the entry and broadcasts to WebSocket subscribers.
     */
    @Transactional
    public TranscriptEntryResponse addEntry(Long meetingId, String speakerName, String content, Double timestampSeconds) {
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new NotFoundException("Meeting not found: " + meetingId));

        TranscriptEntry entry = TranscriptEntry.builder()
                .meeting(meeting)
                .speakerName(speakerName != null ? speakerName : "Unknown")
                .content(content)
                .timestampSeconds(timestampSeconds != null ? timestampSeconds : 0.0)
                .build();

        entry = transcriptEntryRepository.save(entry);
        TranscriptEntryResponse response = toResponse(entry);

        // Push to WebSocket subscribers
        webSocketHandler.broadcastToMeeting(meetingId, response);
        log.debug("Broadcast transcript entry to meeting {}", meetingId);

        return response;
    }

    private TranscriptEntryResponse toResponse(TranscriptEntry entry) {
        return TranscriptEntryResponse.builder()
                .id(entry.getId())
                .meetingId(entry.getMeeting().getId())
                .speakerName(entry.getSpeakerName())
                .content(entry.getContent())
                .timestampSeconds(entry.getTimestampSeconds())
                .createdAt(entry.getCreatedAt())
                .build();
    }
}
