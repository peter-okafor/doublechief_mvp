package com.doublechief.v1.repository;

import com.doublechief.v1.entity.ActionItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ActionItemRepository extends JpaRepository<ActionItem, Long> {

    List<ActionItem> findByMeetingIdOrderByCreatedAtAsc(Long meetingId);

    List<ActionItem> findByUserIdAndCompletedFalseOrderByDueDateAsc(Long userId);

    long countByMeetingId(Long meetingId);

    long countByUserIdAndCompletedFalse(Long userId);
}
