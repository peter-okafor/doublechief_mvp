package com.doublechief.v1.dto.transcript;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class TranscriptEntryResponse {
    private Long id;
    private Long meetingId;
    private String speakerName;
    private String content;
    private Double timestampSeconds;
    private LocalDateTime createdAt;
}
