package com.doublechief.v1.dto.actionitem;

import com.doublechief.v1.entity.ActionItem.Priority;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class ActionItemResponse {
    private Long id;
    private Long meetingId;
    private String meetingTitle;
    private String title;
    private String description;
    private String assignee;
    private LocalDate dueDate;
    private Priority priority;
    private boolean completed;
    private LocalDateTime completedAt;
    private LocalDateTime createdAt;
}
