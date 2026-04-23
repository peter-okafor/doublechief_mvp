package com.doublechief.v1.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "transcript_entries", indexes = {
    @Index(name = "idx_transcript_meeting", columnList = "meeting_id"),
    @Index(name = "idx_transcript_created", columnList = "created_at")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TranscriptEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meeting_id", nullable = false)
    private Meeting meeting;

    @Column(name = "speaker_name", nullable = false, length = 255)
    @Builder.Default
    private String speakerName = "Unknown";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "timestamp_seconds")
    @Builder.Default
    private Double timestampSeconds = 0.0;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
