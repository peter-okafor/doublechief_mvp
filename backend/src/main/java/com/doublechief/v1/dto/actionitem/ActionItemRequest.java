package com.doublechief.v1.dto.actionitem;

import com.doublechief.v1.entity.ActionItem.Priority;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;

@Data
public class ActionItemRequest {
    @NotBlank
    private String title;
    private String description;
    private String assignee;
    private LocalDate dueDate;
    private Priority priority = Priority.MEDIUM;
}
