package com.doublechief.v1.dto.meeting;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class JoinNowRequest {
    @NotBlank
    private String meetingUrl;
    private String title;
}
