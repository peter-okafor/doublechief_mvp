package com.doublechief.v1.dto.calendar;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class CalendarEventResponse {
    private String googleEventId;
    private String title;
    private String description;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String meetingUrl;
    private String location;
    private boolean hasMeetingLink;
}
