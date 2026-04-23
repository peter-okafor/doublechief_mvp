package com.doublechief.v1.service;

import com.doublechief.v1.config.GoogleOAuthConfig;
import com.doublechief.v1.dto.calendar.CalendarEventResponse;
import com.doublechief.v1.entity.GoogleCredential;
import com.doublechief.v1.entity.User;
import com.doublechief.v1.exception.NotFoundException;
import com.doublechief.v1.repository.GoogleCredentialRepository;
import com.google.api.client.auth.oauth2.TokenResponse;
import com.google.api.client.googleapis.auth.oauth2.GoogleAuthorizationCodeFlow;
import com.google.api.client.googleapis.auth.oauth2.GoogleClientSecrets;
import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.client.util.DateTime;
import com.google.api.services.calendar.Calendar;
import com.google.api.services.calendar.model.Event;
import com.google.api.services.calendar.model.Events;
import com.google.auth.http.HttpCredentialsAdapter;
import com.google.auth.oauth2.AccessToken;
import com.google.auth.oauth2.UserCredentials;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class GoogleCalendarService {

    private final GoogleCredentialRepository credentialRepository;
    private final GoogleOAuthConfig oauthConfig;

    private static final GsonFactory JSON_FACTORY = GsonFactory.getDefaultInstance();

    public String getAuthorizationUrl(Long userId) {
        try {
            GoogleClientSecrets.Details details = new GoogleClientSecrets.Details()
                    .setClientId(oauthConfig.getClientId())
                    .setClientSecret(oauthConfig.getClientSecret());
            GoogleClientSecrets clientSecrets = new GoogleClientSecrets().setInstalled(details);

            NetHttpTransport transport = GoogleNetHttpTransport.newTrustedTransport();
            GoogleAuthorizationCodeFlow flow = new GoogleAuthorizationCodeFlow.Builder(
                    transport, JSON_FACTORY, clientSecrets, GoogleOAuthConfig.SCOPES)
                    .setAccessType("offline")
                    .build();

            return flow.newAuthorizationUrl()
                    .setRedirectUri(oauthConfig.getRedirectUri())
                    .setState(userId.toString())
                    .build();
        } catch (Exception e) {
            log.error("Failed to build Google auth URL", e);
            throw new RuntimeException("Failed to build Google authorization URL");
        }
    }

    @Transactional
    public void handleCallback(String code, Long userId, User user) {
        try {
            GoogleClientSecrets.Details details = new GoogleClientSecrets.Details()
                    .setClientId(oauthConfig.getClientId())
                    .setClientSecret(oauthConfig.getClientSecret());
            GoogleClientSecrets clientSecrets = new GoogleClientSecrets().setInstalled(details);

            NetHttpTransport transport = GoogleNetHttpTransport.newTrustedTransport();
            GoogleAuthorizationCodeFlow flow = new GoogleAuthorizationCodeFlow.Builder(
                    transport, JSON_FACTORY, clientSecrets, GoogleOAuthConfig.SCOPES)
                    .setAccessType("offline")
                    .build();

            TokenResponse tokenResponse = flow.newTokenRequest(code)
                    .setRedirectUri(oauthConfig.getRedirectUri())
                    .execute();

            Long expiryTime = tokenResponse.getExpiresInSeconds() != null
                    ? System.currentTimeMillis() + tokenResponse.getExpiresInSeconds() * 1000
                    : null;

            GoogleCredential credential = credentialRepository.findByUserId(userId)
                    .orElse(GoogleCredential.builder().user(user).build());

            credential.setAccessToken(tokenResponse.getAccessToken());
            if (tokenResponse.getRefreshToken() != null) {
                credential.setRefreshToken(tokenResponse.getRefreshToken());
            }
            credential.setExpiryTime(expiryTime);
            credentialRepository.save(credential);

            log.info("Google Calendar connected for user {}", userId);
        } catch (Exception e) {
            log.error("Failed to handle Google OAuth callback", e);
            throw new RuntimeException("Failed to connect Google Calendar: " + e.getMessage());
        }
    }

    public List<CalendarEventResponse> getEvents(User user) {
        try {
            Calendar service = buildCalendarService(user);
            if (service == null) return Collections.emptyList();

            DateTime now = new DateTime(new Date());
            DateTime futureLimit = new DateTime(System.currentTimeMillis() + 7L * 24 * 60 * 60 * 1000); // 7 days ahead

            Events events = service.events().list("primary")
                    .setTimeMin(now)
                    .setTimeMax(futureLimit)
                    .setOrderBy("startTime")
                    .setSingleEvents(true)
                    .setMaxResults(50)
                    .execute();

            List<CalendarEventResponse> result = new ArrayList<>();
            for (Event event : events.getItems()) {
                result.add(toCalendarResponse(event));
            }
            return result;
        } catch (Exception e) {
            log.error("Failed to fetch Google Calendar events", e);
            return Collections.emptyList();
        }
    }

    @Transactional
    public void disconnect(User user) {
        credentialRepository.deleteByUserId(user.getId());
    }

    public boolean isConnected(User user) {
        return credentialRepository.existsByUserId(user.getId());
    }

    private Calendar buildCalendarService(User user) {
        try {
            GoogleCredential cred = credentialRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new NotFoundException("Google Calendar not connected"));

            if (cred.isExpired() && cred.getRefreshToken() != null) {
                refreshAccessToken(cred);
            }

            UserCredentials credentials = UserCredentials.newBuilder()
                    .setClientId(oauthConfig.getClientId())
                    .setClientSecret(oauthConfig.getClientSecret())
                    .setRefreshToken(cred.getRefreshToken())
                    .setAccessToken(new AccessToken(cred.getAccessToken(),
                            cred.getExpiryTime() != null ? new Date(cred.getExpiryTime()) : null))
                    .build();

            NetHttpTransport transport = GoogleNetHttpTransport.newTrustedTransport();
            return new Calendar.Builder(transport, JSON_FACTORY, new HttpCredentialsAdapter(credentials))
                    .setApplicationName("DoubleChief v1")
                    .build();
        } catch (Exception e) {
            log.error("Failed to build Calendar service for user {}", user.getId(), e);
            return null;
        }
    }

    private void refreshAccessToken(GoogleCredential cred) {
        // Token refresh handled by Google credentials library automatically
        log.debug("Access token expired, will refresh via UserCredentials");
    }

    private CalendarEventResponse toCalendarResponse(Event event) {
        LocalDateTime start = null, end = null;
        if (event.getStart() != null) {
            if (event.getStart().getDateTime() != null) {
                start = LocalDateTime.ofInstant(
                        new Date(event.getStart().getDateTime().getValue()).toInstant(),
                        ZoneId.systemDefault());
            } else if (event.getStart().getDate() != null) {
                start = LocalDateTime.ofInstant(
                        new Date(event.getStart().getDate().getValue()).toInstant(),
                        ZoneId.systemDefault());
            }
        }
        if (event.getEnd() != null && event.getEnd().getDateTime() != null) {
            end = LocalDateTime.ofInstant(
                    new Date(event.getEnd().getDateTime().getValue()).toInstant(),
                    ZoneId.systemDefault());
        }

        String meetingUrl = null;
        if (event.getConferenceData() != null && event.getConferenceData().getEntryPoints() != null) {
            meetingUrl = event.getConferenceData().getEntryPoints().stream()
                    .filter(ep -> "video".equals(ep.getEntryPointType()))
                    .findFirst()
                    .map(ep -> ep.getUri())
                    .orElse(null);
        }
        if (meetingUrl == null && event.getHangoutLink() != null) {
            meetingUrl = event.getHangoutLink();
        }

        return CalendarEventResponse.builder()
                .googleEventId(event.getId())
                .title(event.getSummary())
                .description(event.getDescription())
                .startTime(start)
                .endTime(end)
                .meetingUrl(meetingUrl)
                .location(event.getLocation())
                .hasMeetingLink(meetingUrl != null)
                .build();
    }
}
