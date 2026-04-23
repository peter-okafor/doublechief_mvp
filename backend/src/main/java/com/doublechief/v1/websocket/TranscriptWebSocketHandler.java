package com.doublechief.v1.websocket;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
@Slf4j
@RequiredArgsConstructor
public class TranscriptWebSocketHandler extends TextWebSocketHandler {

    private final ObjectMapper objectMapper;

    // meetingId -> set of sessions
    private final Map<Long, Set<WebSocketSession>> meetingSessions = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        Long meetingId = extractMeetingId(session);
        if (meetingId != null) {
            meetingSessions.computeIfAbsent(meetingId, k -> new CopyOnWriteArraySet<>()).add(session);
            log.info("WebSocket connected: meeting={} session={}", meetingId, session.getId());
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        Long meetingId = extractMeetingId(session);
        if (meetingId != null) {
            Set<WebSocketSession> sessions = meetingSessions.get(meetingId);
            if (sessions != null) {
                sessions.remove(session);
                if (sessions.isEmpty()) {
                    meetingSessions.remove(meetingId);
                }
            }
        }
    }

    public void broadcastToMeeting(Long meetingId, Object payload) {
        Set<WebSocketSession> sessions = meetingSessions.get(meetingId);
        if (sessions == null || sessions.isEmpty()) return;

        try {
            String message = objectMapper.writeValueAsString(payload);
            TextMessage textMessage = new TextMessage(message);
            for (WebSocketSession session : sessions) {
                if (session.isOpen()) {
                    try {
                        session.sendMessage(textMessage);
                    } catch (IOException e) {
                        log.warn("Failed to send WS message to session {}", session.getId());
                    }
                }
            }
        } catch (Exception e) {
            log.error("Failed to broadcast to meeting {}", meetingId, e);
        }
    }

    public void broadcastStatusChange(Long meetingId, String newStatus) {
        broadcastToMeeting(meetingId, Map.of("type", "meeting_status_change", "status", newStatus));
    }

    private Long extractMeetingId(WebSocketSession session) {
        String path = session.getUri() != null ? session.getUri().getPath() : null;
        if (path == null) return null;
        try {
            String[] parts = path.split("/");
            return Long.parseLong(parts[parts.length - 1]);
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
