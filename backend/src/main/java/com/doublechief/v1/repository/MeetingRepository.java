package com.doublechief.v1.repository;

import com.doublechief.v1.entity.Meeting;
import com.doublechief.v1.entity.Meeting.MeetingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface MeetingRepository extends JpaRepository<Meeting, Long> {

    Page<Meeting> findByUserIdOrderByStartTimeDesc(Long userId, Pageable pageable);

    List<Meeting> findByUserIdAndStatusOrderByStartTimeAsc(Long userId, MeetingStatus status);

    @Query("SELECT m FROM Meeting m WHERE m.user.id = :userId AND m.status = :status ORDER BY m.startTime ASC")
    List<Meeting> findLiveMeetingsByUser(@Param("userId") Long userId, @Param("status") MeetingStatus status);

    @Query("SELECT m FROM Meeting m WHERE m.user.id = :userId AND m.startTime BETWEEN :from AND :to ORDER BY m.startTime ASC")
    List<Meeting> findByUserIdAndDateRange(
            @Param("userId") Long userId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to
    );

    Optional<Meeting> findByIdAndUserId(Long id, Long userId);

    List<Meeting> findByStatusAndStartTimeBefore(MeetingStatus status, LocalDateTime time);

    Optional<Meeting> findByVexaBotId(String vexaBotId);
}
