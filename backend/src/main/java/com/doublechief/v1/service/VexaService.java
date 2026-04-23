package com.doublechief.v1.service;

import com.doublechief.v1.entity.Meeting;
import com.doublechief.v1.entity.User;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
@Slf4j
public class VexaService {

    @Value("${vexa.api.url}")
    private String vexaApiUrl;

    @Value("${vexa.admin.url}")
    private String vexaAdminUrl;

    @Value("${vexa.admin.token}")
    private String vexaAdminToken;

    @Value("${vexa.bot.name}")
    private String botName;

    @Value("${vexa.webhook.callback-url}")
    private String webhookCallbackUrl;

    private final OkHttpClient httpClient = new OkHttpClient.Builder()
            .connectTimeout(30, TimeUnit.SECONDS)
            .readTimeout(60, TimeUnit.SECONDS)
            .build();

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Starts Vexa bot for the given meeting.
     * Returns "platform/nativeMeetingId" as the bot reference (used to stop the bot later).
     */
    public String startBot(User user, Meeting meeting) {
        log.info("Starting Vexa bot for meeting {} (user {})", meeting.getId(), user.getId());
        try {
            String userApiToken = getOrCreateVexaToken(user);
            log.info("Obtained Vexa API token for user {}, token {}", user.getId(), userApiToken);
            String platform = resolvePlatform(meeting);
            String nativeMeetingId = extractMeetingId(meeting.getMeetingUrl(), platform);

            String requestBody = objectMapper.writeValueAsString(
                    objectMapper.createObjectNode()
                            .put("platform", platform)
                            .put("native_meeting_id", nativeMeetingId)
                            .put("bot_name", botName)
            );

            Request request = new Request.Builder()
                    .url(vexaApiUrl + "/bots")
                    .post(RequestBody.create(requestBody, MediaType.parse("application/json")))
                    .header("X-API-Key", userApiToken)
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful() || response.body() == null) {
                    log.error("Vexa start bot failed: {} for meeting {}", response.code(), meeting.getId());
                    throw new RuntimeException("Vexa API error: " + response.code());
                }
                // Store platform/nativeMeetingId as bot reference for stop calls
                String botRef = platform + "/" + nativeMeetingId;
                log.info("Started Vexa bot for meeting {}, ref: {}", meeting.getId(), botRef);
                return botRef;
            }
        } catch (Exception e) {
            log.error("Failed to start Vexa bot for meeting {}", meeting.getId(), e);
            throw new RuntimeException("Failed to start transcription bot: " + e.getMessage());
        }
    }

    /**
     * Stops the Vexa bot for the given meeting.
     */
    public void stopBot(User user, Meeting meeting) {
        if (meeting.getVexaBotId() == null) return;
        try {
            String userApiToken = getOrCreateVexaToken(user);
            String platform = resolvePlatform(meeting);
            String nativeMeetingId = extractMeetingId(meeting.getMeetingUrl(), platform);

            Request request = new Request.Builder()
                    .url(vexaApiUrl + "/bots/" + platform + "/" + nativeMeetingId)
                    .delete()
                    .header("X-API-Key", userApiToken)
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                log.info("Stopped Vexa bot for meeting {}: {}", meeting.getId(), response.code());
            }
        } catch (Exception e) {
            log.error("Failed to stop Vexa bot for meeting {}", meeting.getId(), e);
        }
    }

    /**
     * Creates or retrieves a Vexa user and returns a fresh API token for them.
     * Step 1: POST /admin/users (find-or-create user) → get user ID
     * Step 2: POST /admin/users/{id}/tokens → get API token
     */
    private String getOrCreateVexaToken(User user) throws Exception {
        // Step 1: find-or-create user in Vexa
        log.info("Creating/finding Vexa user for app user {}", user.getId());
        String createUserBody = objectMapper.writeValueAsString(
                objectMapper.createObjectNode()
                        .put("email", user.getEmail())
                        .put("name", user.getFullName())
        );

        Request createUserRequest = new Request.Builder()
                .url(vexaAdminUrl + "/admin/users")
                .post(RequestBody.create(createUserBody, MediaType.parse("application/json")))
                .header("X-Admin-API-Key", vexaAdminToken)
                .build();

        int vexaUserId;
        try (Response response = httpClient.newCall(createUserRequest).execute()) {
            if (response.body() == null) throw new RuntimeException("No body from Vexa admin (create user)");
            JsonNode json = objectMapper.readTree(response.body().string());
            vexaUserId = json.path("id").asInt(-1);
            if (vexaUserId < 0) throw new RuntimeException("Invalid user ID returned by Vexa admin: " + json);
            log.info("Created/found Vexa user for app user {}: {}", user.getId(), vexaUserId);
        }

        // Step 1.5: ensure webhook URL is set so Vexa notifies us when the bot leaves
        try {
            String webhookBody = objectMapper.writeValueAsString(
                    objectMapper.createObjectNode()
                            .set("data", objectMapper.createObjectNode()
                                    .put("webhook_url", webhookCallbackUrl + "/api/v1/webhook/vexa"))
            );
            Request webhookRequest = new Request.Builder()
                    .url(vexaAdminUrl + "/admin/users/" + vexaUserId)
                    .patch(RequestBody.create(webhookBody, MediaType.parse("application/json")))
                    .header("X-Admin-API-Key", vexaAdminToken)
                    .build();
            try (Response response = httpClient.newCall(webhookRequest).execute()) {
                log.info("Set Vexa webhook URL for user {}: {}", user.getId(), response.code());
            }
        } catch (Exception e) {
            log.warn("Failed to set Vexa webhook URL for user {}: {}", user.getId(), e.getMessage());
        }

        // Step 2: generate API token for that user
        Request createTokenRequest = new Request.Builder()
                .url(vexaAdminUrl + "/admin/users/" + vexaUserId + "/tokens")
                .post(RequestBody.create("{}", MediaType.parse("application/json")))
                .header("X-Admin-API-Key", vexaAdminToken)
                .build();
        
        log.info("Generating Vexa API token for user {}", user.getId());

        try (Response response = httpClient.newCall(createTokenRequest).execute()) {
            if (response.body() == null) throw new RuntimeException("No body from Vexa admin (create token)");
            JsonNode json = objectMapper.readTree(response.body().string());
            String token = json.path("token").asText(null);
            log.info("Generated Vexa API token for user {}", user.getId());
            if (token == null || token.isBlank()) throw new RuntimeException("Empty token from Vexa admin: " + json);
            return token;
        }
    }

    private String resolvePlatform(Meeting meeting) {
        if (meeting.getPlatform() == null) return "google_meet";
        return switch (meeting.getPlatform()) {
            case ZOOM -> "zoom";
            case MICROSOFT_TEAMS -> "teams";
            default -> "google_meet";
        };
    }

    private String extractMeetingId(String url, String platform) {
        if (url == null) return "";
        String[] parts = url.split("/");
        return parts[parts.length - 1].split("\\?")[0];
    }
}
