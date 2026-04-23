package com.doublechief.v1.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "meetings", indexes = {
    @Index(name = "idx_meetings_user_id", columnList = "user_id"),
    @Index(name = "idx_meetings_status", columnList = "status"),
    @Index(name = "idx_meetings_start", columnList = "start_time")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Meeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 255)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(length = 50)
    private MeetingPlatform platform;

    @Column(name = "meeting_url", length = 1000)
    private String meetingUrl;

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    @Builder.Default
    private MeetingStatus status = MeetingStatus.UPCOMING;

    @Column(name = "vexa_bot_id")
    private String vexaBotId;

    @Column(name = "google_event_id", length = 500)
    private String googleEventId;

    @OneToMany(mappedBy = "meeting", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<TranscriptEntry> transcriptEntries = new ArrayList<>();

    @OneToMany(mappedBy = "meeting", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ActionItem> actionItems = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public boolean isLive() {
        return MeetingStatus.LIVE.equals(this.status);
    }

    public enum MeetingStatus {
        UPCOMING,
        LIVE,
        COMPLETED,
        CANCELLED
    }

    public enum MeetingPlatform {
        GOOGLE_MEET,
        ZOOM,
        MICROSOFT_TEAMS,
        IN_PERSON,
        OTHER
    }
}
