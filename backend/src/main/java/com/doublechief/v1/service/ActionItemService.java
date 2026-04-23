package com.doublechief.v1.service;

import com.doublechief.v1.dto.actionitem.ActionItemRequest;
import com.doublechief.v1.dto.actionitem.ActionItemResponse;
import com.doublechief.v1.entity.ActionItem;
import com.doublechief.v1.entity.ActionItem.Priority;
import com.doublechief.v1.entity.Meeting;
import com.doublechief.v1.entity.User;
import com.doublechief.v1.exception.NotFoundException;
import com.doublechief.v1.repository.ActionItemRepository;
import com.doublechief.v1.repository.MeetingRepository;
import com.doublechief.v1.repository.TranscriptEntryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ActionItemService {

    private final ActionItemRepository actionItemRepository;
    private final MeetingRepository meetingRepository;
    private final TranscriptEntryRepository transcriptEntryRepository;
    private final GeminiService geminiService;

    public List<ActionItemResponse> getByMeeting(Long meetingId) {
        return actionItemRepository.findByMeetingIdOrderByCreatedAtAsc(meetingId)
                .stream().map(this::toResponse).toList();
    }

    public List<ActionItemResponse> getPendingForUser(User user) {
        return actionItemRepository.findByUserIdAndCompletedFalseOrderByDueDateAsc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    public long countPendingForUser(User user) {
        return actionItemRepository.countByUserIdAndCompletedFalse(user.getId());
    }

    @Transactional
    public ActionItemResponse create(User user, Long meetingId, ActionItemRequest request) {
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new NotFoundException("Meeting not found: " + meetingId));

        ActionItem item = ActionItem.builder()
                .meeting(meeting)
                .user(user)
                .title(request.getTitle())
                .description(request.getDescription())
                .assignee(request.getAssignee())
                .dueDate(request.getDueDate())
                .priority(request.getPriority() != null ? request.getPriority() : Priority.MEDIUM)
                .build();

        return toResponse(actionItemRepository.save(item));
    }

    @Transactional
    public ActionItemResponse update(User user, Long itemId, ActionItemRequest request) {
        ActionItem item = actionItemRepository.findById(itemId)
                .orElseThrow(() -> new NotFoundException("Action item not found: " + itemId));

        if (request.getTitle() != null) item.setTitle(request.getTitle());
        if (request.getDescription() != null) item.setDescription(request.getDescription());
        if (request.getAssignee() != null) item.setAssignee(request.getAssignee());
        if (request.getDueDate() != null) item.setDueDate(request.getDueDate());
        if (request.getPriority() != null) item.setPriority(request.getPriority());

        return toResponse(actionItemRepository.save(item));
    }

    @Transactional
    public ActionItemResponse toggleComplete(Long itemId) {
        ActionItem item = actionItemRepository.findById(itemId)
                .orElseThrow(() -> new NotFoundException("Action item not found: " + itemId));

        boolean nowCompleted = !item.getCompleted();
        item.setCompleted(nowCompleted);
        item.setCompletedAt(nowCompleted ? LocalDateTime.now() : null);

        return toResponse(actionItemRepository.save(item));
    }

    @Transactional
    public void delete(Long itemId) {
        actionItemRepository.deleteById(itemId);
    }

    @Transactional
    public List<ActionItemResponse> generateFromTranscript(User user, Long meetingId) {
        Meeting meeting = meetingRepository.findById(meetingId)
                .orElseThrow(() -> new NotFoundException("Meeting not found: " + meetingId));

        List<String> transcriptLines = transcriptEntryRepository.findTranscriptTextByMeetingId(meetingId);
        String transcriptText = String.join("\n", transcriptLines);

        List<GeminiService.ActionItemExtract> extracted = geminiService.extractActionItems(transcriptText);
        log.info("Gemini extracted {} action items for meeting {}", extracted.size(), meetingId);

        return extracted.stream().map(extract -> {
            Priority priority;
            try {
                priority = Priority.valueOf(extract.priority().toUpperCase());
            } catch (IllegalArgumentException e) {
                priority = Priority.MEDIUM;
            }

            LocalDate dueDate = null;
            if (extract.dueDate() != null && !extract.dueDate().isBlank()) {
                try {
                    dueDate = LocalDate.parse(extract.dueDate());
                } catch (Exception ignored) {}
            }

            ActionItem item = ActionItem.builder()
                    .meeting(meeting)
                    .user(user)
                    .title(extract.title())
                    .assignee(extract.assignee())
                    .priority(priority)
                    .dueDate(dueDate)
                    .build();

            return toResponse(actionItemRepository.save(item));
        }).toList();
    }

    private ActionItemResponse toResponse(ActionItem item) {
        return ActionItemResponse.builder()
                .id(item.getId())
                .meetingId(item.getMeeting().getId())
                .meetingTitle(item.getMeeting().getTitle())
                .title(item.getTitle())
                .description(item.getDescription())
                .assignee(item.getAssignee())
                .dueDate(item.getDueDate())
                .priority(item.getPriority())
                .completed(item.getCompleted())
                .completedAt(item.getCompletedAt())
                .createdAt(item.getCreatedAt())
                .build();
    }
}
