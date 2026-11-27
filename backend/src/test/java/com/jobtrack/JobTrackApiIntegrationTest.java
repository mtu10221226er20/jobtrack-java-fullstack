package com.jobtrack;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.LinkedHashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end coverage of the JobTrack REST API: JWT registration/login, role boundaries,
 * recruiter job publishing, seeker applications and application tracking.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class JobTrackApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    // Spring Boot 4 auto-configures a Jackson 3 mapper, so the test builds its own JSON mapper
    // explicitly instead of relying on the com.fasterxml ObjectMapper bean.
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void registersLogsInAndEnforcesRoleBoundaries() throws Exception {
        JsonNode registered = register("ada@example.com", "SEEKER", null);
        String token = registered.get("token").asText();
        assertThat(token).isNotBlank();
        assertThat(registered.get("user").get("role").asText()).isEqualTo("SEEKER");

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("ada@example.com"))
                .andExpect(jsonPath("$.role").value("SEEKER"));

        // A seeker may not use recruiter endpoints.
        mockMvc.perform(get("/api/recruiter/dashboard").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        // Protected endpoint without a token.
        mockMvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());

        // Duplicate email is rejected.
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Ada Again",
                                "email", "ada@example.com",
                                "password", "Secret123!",
                                "role", "SEEKER"))))
                .andExpect(status().isConflict());

        // Login with the seeded credentials returns a fresh JWT.
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "ada@example.com",
                                "password", "Secret123!"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.fullName").value("Ada Lovelace"));

        // Wrong password is a 401, not a 500.
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "ada@example.com",
                                "password", "wrong-password"))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void recruiterPublishesJobAndSeekerAppliesWithTracking() throws Exception {
        String recruiterToken = register("hiring@nexora.example", "RECRUITER", "Nexora Labs").get("token").asText();
        String seekerToken = register("casey@example.com", "SEEKER", null).get("token").asText();

        MvcResult created = mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jobPayload("Staff Platform Engineer", "Engineering", "FULL_TIME", "SENIOR",
                                "Build and operate the hiring platform APIs with Spring Boot and MySQL.", 150000, 190000)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andExpect(jsonPath("$.companyName").value("Nexora Labs"))
                .andReturn();
        long jobId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // Public catalogue exposes the new posting without a token.
        mockMvc.perform(get("/api/jobs").param("q", "Staff Platform Engineer"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value((int) jobId));

        // Seeker applies once, then is blocked from a duplicate application.
        MvcResult applied = mockMvc.perform(post("/api/seeker/jobs/" + jobId + "/applications")
                        .header("Authorization", "Bearer " + seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "coverLetter", "Five years of Spring Boot in production.",
                                "resumeLink", "https://example.com/cv.pdf"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("APPLIED"))
                .andReturn();
        long applicationId = objectMapper.readTree(applied.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/seeker/jobs/" + jobId + "/applications")
                        .header("Authorization", "Bearer " + seekerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isConflict());

        // Recruiters cannot apply to their own posting.
        mockMvc.perform(post("/api/seeker/jobs/" + jobId + "/applications")
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());

        // Recruiter moves the application through the pipeline.
        mockMvc.perform(patch("/api/recruiter/applications/" + applicationId + "/status")
                        .header("Authorization", "Bearer " + recruiterToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "INTERVIEW"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INTERVIEW"));

        // Seeker dashboard reflects the tracked application.
        mockMvc.perform(get("/api/seeker/dashboard").header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalApplications").value(1))
                .andExpect(jsonPath("$.interviews").value(1))
                .andExpect(jsonPath("$.recentApplications[0].jobTitle").value("Staff Platform Engineer"));

        // Recruiter dashboard aggregates the posting and its applicant.
        mockMvc.perform(get("/api/recruiter/dashboard").header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalJobs").value(1))
                .andExpect(jsonPath("$.totalApplicants").value(1))
                .andExpect(jsonPath("$.jobs[0].applicantCount").value(1));

        // Saved jobs round-trip.
        mockMvc.perform(post("/api/seeker/saved-jobs/" + jobId).header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.saved").value(true));
        mockMvc.perform(get("/api/seeker/saved-jobs").header("Authorization", "Bearer " + seekerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value((int) jobId));
    }

    @Test
    void publicSearchSupportsFiltersAndOwnershipIsEnforced() throws Exception {
        String ownerToken = register("owner@cobalt.example", "RECRUITER", "Cobalt Group").get("token").asText();
        String otherToken = register("other@cobalt.example", "RECRUITER", "Other Co").get("token").asText();

        MvcResult created = mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jobPayload("Remote Data Analyst ZXQ", "Finance", "REMOTE", "MID",
                                "Analyse lending data with SQL and Python for the credit risk team.", 90000, 120000)))
                .andExpect(status().isCreated())
                .andReturn();
        long jobId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/jobs").param("q", "ZXQ"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));

        mockMvc.perform(get("/api/jobs").param("q", "ZXQ").param("jobType", "REMOTE")
                        .param("category", "Finance").param("minSalary", "100000"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));

        mockMvc.perform(get("/api/jobs").param("q", "ZXQ").param("jobType", "INTERNSHIP"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));

        mockMvc.perform(get("/api/jobs/" + jobId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Remote Data Analyst ZXQ"));

        mockMvc.perform(get("/api/jobs/999999")).andExpect(status().isNotFound());

        // Another recruiter cannot edit or delete this posting.
        mockMvc.perform(put("/api/recruiter/jobs/" + jobId)
                        .header("Authorization", "Bearer " + otherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jobPayload("Hijacked title", "Finance", "REMOTE", "MID",
                                "Attempting to edit a posting owned by somebody else entirely.", 1, 2)))
                .andExpect(status().isForbidden());

        // Validation errors surface as 400 with field details.
        mockMvc.perform(post("/api/recruiter/jobs")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"\",\"description\":\"too short\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.title").exists());
    }

    private JsonNode register(String email, String role, String companyName) throws Exception {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("fullName", "Ada Lovelace");
        payload.put("email", email);
        payload.put("password", "Secret123!");
        payload.put("role", role);
        if (companyName != null) {
            payload.put("companyName", companyName);
        }
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    private String jobPayload(String title, String category, String jobType, String experienceLevel,
                              String description, int salaryMin, int salaryMax) throws Exception {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("title", title);
        payload.put("description", description);
        payload.put("location", "Remote");
        payload.put("jobType", jobType);
        payload.put("experienceLevel", experienceLevel);
        payload.put("category", category);
        payload.put("skills", "Java, SQL");
        payload.put("salaryMin", salaryMin);
        payload.put("salaryMax", salaryMax);
        payload.put("currency", "USD");
        payload.put("openings", 1);
        return objectMapper.writeValueAsString(payload);
    }
}
