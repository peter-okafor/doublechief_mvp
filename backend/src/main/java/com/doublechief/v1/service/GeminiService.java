package com.doublechief.v1.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
@Slf4j
public class GeminiService {

    @Value("${gemini.api-key}")
    private String apiKey;

    @Value("${gemini.base-url}")
    private String baseUrl;

    @Value("${gemini.model}")
    private String model;

    private final OkHttpClient httpClient = new OkHttpClient.Builder()
            .connectTimeout(30, TimeUnit.SECONDS)
            .readTimeout(60, TimeUnit.SECONDS)
            .build();

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Extracts action items from a meeting transcript using Gemini.
     * Returns list of maps with keys: title, assignee, priority, due_date
     */
    public List<ActionItemExtract> extractActionItems(String transcriptText) {
        if (transcriptText == null || transcriptText.isBlank()) {
            return List.of();
        }

        String prompt = """
                You are an AI assistant that extracts action items from meeting transcripts.

                Analyze the following meeting transcript and extract all action items, tasks, and commitments.
                For each action item, identify:
                - title: a concise description of the task (required)
                - assignee: the person responsible (or null if unclear)
                - priority: HIGH, MEDIUM, or LOW based on urgency (default MEDIUM)
                - due_date: date in YYYY-MM-DD format if mentioned (or null)

                Return ONLY a valid JSON array with no markdown. Example:
                [{"title":"Send follow-up email","assignee":"John","priority":"HIGH","due_date":"2024-01-15"},
                 {"title":"Review budget proposal","assignee":null,"priority":"MEDIUM","due_date":null}]

                Meeting transcript:
                """ + transcriptText;

        try {
            String requestBody = buildGeminiRequest(prompt);
            Request request = new Request.Builder()
                    .url(baseUrl + "/models/" + model + ":generateContent?key=" + apiKey)
                    .post(RequestBody.create(requestBody, MediaType.parse("application/json")))
                    .build();

            try (Response response = httpClient.newCall(request).execute()) {
                if (!response.isSuccessful() || response.body() == null) {
                    log.error("Gemini API error: {}", response.code());
                    return List.of();
                }
                return parseActionItems(response.body().string());
            }
        } catch (Exception e) {
            log.error("Failed to extract action items via Gemini", e);
            return List.of();
        }
    }

    private String buildGeminiRequest(String prompt) throws Exception {
        return objectMapper.writeValueAsString(
                objectMapper.createObjectNode()
                        .set("contents", objectMapper.createArrayNode()
                                .add(objectMapper.createObjectNode()
                                        .set("parts", objectMapper.createArrayNode()
                                                .add(objectMapper.createObjectNode()
                                                        .put("text", prompt)))))
        );
    }

    private List<ActionItemExtract> parseActionItems(String responseBody) {
        List<ActionItemExtract> result = new ArrayList<>();
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            String text = root.at("/candidates/0/content/parts/0/text").asText();

            // Strip markdown code blocks if present
            text = text.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();

            JsonNode array = objectMapper.readTree(text);
            if (array.isArray()) {
                for (JsonNode node : array) {
                    ActionItemExtract item = new ActionItemExtract(
                            node.path("title").asText(null),
                            node.path("assignee").asText(null),
                            node.path("priority").asText("MEDIUM"),
                            node.path("due_date").asText(null)
                    );
                    if (item.title() != null && !item.title().isBlank()) {
                        result.add(item);
                    }
                }
            }
        } catch (Exception e) {
            log.error("Failed to parse Gemini action items response", e);
        }
        return result;
    }

    public record ActionItemExtract(String title, String assignee, String priority, String dueDate) {}
}
