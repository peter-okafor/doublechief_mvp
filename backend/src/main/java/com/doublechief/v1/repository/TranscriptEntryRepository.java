package com.doublechief.v1.repository;

import com.doublechief.v1.entity.TranscriptEntry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TranscriptEntryRepository extends JpaRepository<TranscriptEntry, Long> {

    Page<TranscriptEntry> findByMeetingIdOrderByCreatedAtAsc(Long meetingId, Pageable pageable);

    List<TranscriptEntry> findByMeetingIdOrderByCreatedAtAsc(Long meetingId);

    long countByMeetingId(Long meetingId);

    @Query("SELECT CONCAT(t.speakerName, ': ', t.content) FROM TranscriptEntry t WHERE t.meeting.id = :meetingId ORDER BY t.createdAt ASC")
    List<String> findTranscriptTextByMeetingId(@Param("meetingId") Long meetingId);
}
