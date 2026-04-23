package com.doublechief.v1.service;

import com.doublechief.v1.dto.meeting.*;
import com.doublechief.v1.entity.Meeting;
import com.doublechief.v1.entity.Meeting.MeetingPlatform;
import com.doublechief.v1.entity.Meeting.MeetingStatus;
import com.doublechief.v1.entity.User;
import com.doublechief.v1.exception.NotFoundException;
import com.doublechief.v1.repository.ActionItemRepository;
import com.doublechief.v1.repository.MeetingRepository;
import com.doublechief.v1.repository.TranscriptEntryRepository;
import com.doublechief.v1.websocket.TranscriptWebSocketHandler;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class MeetingService {

    private final MeetingRepository meetingRepository;
    private final TranscriptEntryRepository transcriptEntryRepository;
    private final ActionItemRepository actionItemRepository;
    private final VexaService vexaService;
    private final TranscriptWebSocketHandler webSocketHandler;

    @Transactional
    public MeetingResponse create(User user, MeetingRequest request) {
        Meeting meeting = Meeting.builder()
                .user(user)
                .title(request.getTitle())
                .description(request.getDescription())
                .platform(request.getPlatform())
                .meetingUrl(request.getMeetingUrl())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .status(MeetingStatus.UPCOMING)
                .build();
        return toResponse(meetingRepository.save(meeting));
    }

    @Transactional
    public MeetingResponse joinNow(User user, JoinNowRequest request) {
        String title = request.getTitle() != null && !request.getTitle().isBlank()
                ? request.getTitle()
                : "Meeting " + LocalDateTime.now().toString().substring(0, 16);

        MeetingPlatform platform = detectPlatform(request.getMeetingUrl());

        // Stop any stale active bots before starting a new one
        stopAllActiveBots(user);

        Meeting meeting = Meeting.builder()
                .user(user)
                .title(title)
                .meetingUrl(request.getMeetingUrl())
                .platform(platform)
                .startTime(LocalDateTime.now())
                .status(MeetingStatus.LIVE)
                .build();

        meeting = meetingRepository.save(meeting);

        // Start Vexa bot immediately
        try {
            String botId = vexaService.startBot(user, meeting);
            meeting.setVexaBotId(botId);
            meeting = meetingRepository.save(meeting);
        } catch (Exception e) {
            log.warn("Failed to start bot for join-now meeting {}: {}", meeting.getId(), e.getMessage());
            meeting.setStatus(MeetingStatus.UPCOMING);
            meeting = meetingRepository.save(meeting);
        }

        return toResponse(meeting);
    }

    public Page<MeetingResponse> list(User user, Pageable pageable) {
        return meetingRepository.findByUserIdOrderByStartTimeDesc(user.getId(), pageable)
                .map(this::toResponse);
    }

    public List<MeetingResponse> listByStatus(User user, MeetingStatus status) {
        return meetingRepository.findByUserIdAndStatusOrderByStartTimeAsc(user.getId(), status)
                .stream().map(this::toResponse).toList();
    }

    public MeetingResponse getById(User user, Long meetingId) {
        Meeting meeting = findOwned(user, meetingId);
        return toResponse(meeting);
    }

    @Transactional
    public MeetingResponse update(User user, Long meetingId, MeetingRequest request) {
        Meeting meeting = findOwned(user, meetingId);
        if (request.getTitle() != null) meeting.setTitle(request.getTitle());
        if (request.getDescription() != null) meeting.setDescription(request.getDescription());
        if (request.getPlatform() != null) meeting.setPlatform(request.getPlatform());
        if (request.getMeetingUrl() != null) meeting.setMeetingUrl(request.getMeetingUrl());
        if (request.getStartTime() != null) meeting.setStartTime(request.getStartTime());
        if (request.getEndTime() != null) meeting.setEndTime(request.getEndTime());
        return toResponse(meetingRepository.save(meeting));
    }

    @Transactional
    public void delete(User user, Long meetingId) {
        Meeting meeting = findOwned(user, meetingId);
        meetingRepository.delete(meeting);
    }

    @Transactional
    public MeetingResponse startBot(User user, Long meetingId) {
        Meeting meeting = findOwned(user, meetingId);
        if (meeting.getMeetingUrl() == null || meeting.getMeetingUrl().isBlank()) {
            throw new IllegalArgumentException("Meeting has no URL to join");
        }
        // Stop any stale active bots before starting a new one
        stopAllActiveBots(user);
        String botId = vexaService.startBot(user, meeting);
        meeting.setVexaBotId(botId);
        meeting.setStatus(MeetingStatus.LIVE);
        return toResponse(meetingRepository.save(meeting));
    }

    @Transactional
    public MeetingResponse stopBot(User user, Long meetingId) {
        Meeting meeting = findOwned(user, meetingId);
        if (meeting.getVexaBotId() != null) {
            vexaService.stopBot(user, meeting);
            meeting.setVexaBotId(null);
        }
        meeting.setStatus(MeetingStatus.COMPLETED);
        return toResponse(meetingRepository.save(meeting));
    }

    private void stopAllActiveBots(User user) {
        List<Meeting> live = meetingRepository.findLiveMeetingsByUser(user.getId(), MeetingStatus.LIVE);
        for (Meeting m : live) {
            log.info("Stopping stale bot for meeting {} (user {}) before starting new one", m.getId(), user.getId());
            try {
                vexaService.stopBot(user, m);
            } catch (Exception e) {
                log.warn("Failed to stop stale bot for meeting {}: {}", m.getId(), e.getMessage());
            }
            m.setVexaBotId(null);
            m.setStatus(MeetingStatus.COMPLETED);
            m.setEndTime(LocalDateTime.now());
            meetingRepository.save(m);
        }
    }

    @Transactional
    public void handleBotLeft(String platform, String nativeMeetingId) {
        String botRef = platform + "/" + nativeMeetingId;
        meetingRepository.findByVexaBotId(botRef).ifPresent(meeting -> {
            if (meeting.getStatus() == MeetingStatus.LIVE) {
                meeting.setStatus(MeetingStatus.COMPLETED);
                meeting.setVexaBotId(null);
                meeting.setEndTime(LocalDateTime.now());
                meetingRepository.save(meeting);
                webSocketHandler.broadcastStatusChange(meeting.getId(), "COMPLETED");
                log.info("Auto-completed meeting {} after bot left (ref: {})", meeting.getId(), botRef);
            }
        });
    }

    private Meeting findOwned(User user, Long meetingId) {
        return meetingRepository.findByIdAndUserId(meetingId, user.getId())
                .orElseThrow(() -> new NotFoundException("Meeting not found: " + meetingId));
    }

    private MeetingPlatform detectPlatform(String url) {
        if (url == null) return MeetingPlatform.OTHER;
        if (url.contains("meet.google.com")) return MeetingPlatform.GOOGLE_MEET;
        if (url.contains("zoom.us")) return MeetingPlatform.ZOOM;
        if (url.contains("teams.microsoft.com")) return MeetingPlatform.MICROSOFT_TEAMS;
        return MeetingPlatform.OTHER;
    }

    public MeetingResponse toResponse(Meeting meeting) {
        long transcriptCount = transcriptEntryRepository.countByMeetingId(meeting.getId());
        long actionCount = actionItemRepository.countByMeetingId(meeting.getId());
        return MeetingResponse.builder()
                .id(meeting.getId())
                .title(meeting.getTitle())
                .description(meeting.getDescription())
                .platform(meeting.getPlatform())
                .meetingUrl(meeting.getMeetingUrl())
                .startTime(meeting.getStartTime())
                .endTime(meeting.getEndTime())
                .status(meeting.getStatus())
                .botActive(meeting.getVexaBotId() != null)
                .vexaBotId(meeting.getVexaBotId())
                .transcriptCount(transcriptCount)
                .actionItemCount(actionCount)
                .createdAt(meeting.getCreatedAt())
                .build();
    }
}
