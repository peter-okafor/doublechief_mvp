package com.doublechief.v1.dto.meeting;

import com.doublechief.v1.entity.Meeting.MeetingPlatform;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class MeetingRequest {
    @NotBlank
    private String title;
    private String description;
    private MeetingPlatform platform;
    private String meetingUrl;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
}
