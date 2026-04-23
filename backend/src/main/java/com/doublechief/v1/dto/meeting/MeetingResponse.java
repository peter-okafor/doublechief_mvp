package com.doublechief.v1.dto.meeting;

import com.doublechief.v1.entity.Meeting.MeetingPlatform;
import com.doublechief.v1.entity.Meeting.MeetingStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class MeetingResponse {
    private Long id;
    private String title;
    private String description;
    private MeetingPlatform platform;
    private String meetingUrl;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private MeetingStatus status;
    private boolean botActive;
    private String vexaBotId;
    private long transcriptCount;
    private long actionItemCount;
    private LocalDateTime createdAt;
}
