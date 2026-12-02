package com.jobtrack.config;

import com.jobtrack.domain.Application;
import com.jobtrack.domain.ApplicationStatus;
import com.jobtrack.domain.ExperienceLevel;
import com.jobtrack.domain.Job;
import com.jobtrack.domain.JobStatus;
import com.jobtrack.domain.JobType;
import com.jobtrack.domain.Role;
import com.jobtrack.domain.SavedJob;
import com.jobtrack.domain.User;
import com.jobtrack.repository.ApplicationRepository;
import com.jobtrack.repository.JobRepository;
import com.jobtrack.repository.SavedJobRepository;
import com.jobtrack.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Seeds a realistic demo dataset (recruiters, seekers, jobs, applications) the first
 * time the application starts against an empty database. Controlled by
 * {@code jobtrack.seed.enabled} so production deployments can keep it switched off.
 */
@Component
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final String DEMO_PASSWORD = "Password123!";

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final SavedJobRepository savedJobRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean seedEnabled;

    public DataSeeder(UserRepository userRepository,
                      JobRepository jobRepository,
                      ApplicationRepository applicationRepository,
                      SavedJobRepository savedJobRepository,
                      PasswordEncoder passwordEncoder,
                      @Value("${jobtrack.seed.enabled:false}") boolean seedEnabled) {
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.savedJobRepository = savedJobRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedEnabled = seedEnabled;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!seedEnabled) {
            return;
        }
        if (userRepository.count() > 0) {
            log.info("JobTrack demo seed skipped: database already contains data.");
            return;
        }

        User recruiterNexora = recruiter("Priya Raman", "priya@nexora.dev", "Nexora Technologies",
                "Talent Acquisition Lead", "Austin, TX", "https://nexora.dev");
        User recruiterBright = recruiter("Daniel Osei", "daniel@brightpath.dev", "Brightpath Health",
                "People Partner", "Boston, MA", "https://brightpath.dev");
        User recruiterCobalt = recruiter("Sofia Marchetti", "sofia@cobalt.dev", "Cobalt Financial Group",
                "Head of Hiring", "New York, NY", "https://cobalt.dev");
        userRepository.saveAll(List.of(recruiterNexora, recruiterBright, recruiterCobalt));

        User seeker = seeker("Alex Mercer", "alex@jobtrack.dev", "Full Stack Developer",
                "Remote, USA", "Java, Spring Boot, React, TypeScript, PostgreSQL", 5);
        User seekerTwo = seeker("Nina Patel", "nina@jobtrack.dev", "Data Analyst",
                "Chicago, IL", "SQL, Python, Tableau, dbt", 3);
        userRepository.saveAll(List.of(seeker, seekerTwo));

        List<Job> jobs = new ArrayList<>();
        jobs.add(job(recruiterNexora, "Senior Frontend Engineer",
                "We are building the next generation of hiring workflows and need a frontend engineer who "
                        + "cares about craft. You will own complex React surfaces, design accessible component "
                        + "systems with Bootstrap, and partner closely with product and design to ship weekly.",
                "Austin, TX", JobType.FULL_TIME, ExperienceLevel.SENIOR, "Engineering",
                "React, TypeScript, Bootstrap, Accessibility, Testing", 120000, 160000, 2, 20));
        jobs.add(job(recruiterNexora, "Java Backend Engineer",
                "Join the platform team building REST APIs with Spring Boot, Spring Data JPA and MySQL. "
                        + "You will design domain models, write integration tests, and improve reliability for "
                        + "services that handle thousands of job applications every day.",
                "Remote", JobType.REMOTE, ExperienceLevel.MID, "Engineering",
                "Java 17, Spring Boot, JPA, MySQL, JWT, Docker", 110000, 145000, 3, 25));
        jobs.add(job(recruiterNexora, "DevOps Engineer",
                "Own the path from commit to production. You will build CI pipelines, harden container images, "
                        + "and keep observability sharp for a fast growing engineering organisation.",
                "Remote", JobType.FULL_TIME, ExperienceLevel.MID, "Engineering",
                "Kubernetes, Terraform, GitHub Actions, Linux, Monitoring", 115000, 150000, 1, 18));
        jobs.add(job(recruiterBright, "Product Designer",
                "Shape how candidates experience hiring. You will run discovery, produce polished UI in Figma, "
                        + "and work with engineers to deliver accessible, responsive interfaces.",
                "Boston, MA", JobType.FULL_TIME, ExperienceLevel.MID, "Design",
                "Figma, Design Systems, UX Research, Prototyping", 95000, 125000, 1, 30));
        jobs.add(job(recruiterBright, "QA Automation Engineer",
                "Build the automated safety net for our clinical scheduling platform. Expect to write API and "
                        + "browser tests, triage failures, and improve release confidence.",
                "Boston, MA", JobType.CONTRACT, ExperienceLevel.JUNIOR, "Engineering",
                "Playwright, JUnit, REST testing, CI", 70000, 95000, 2, 21));
        jobs.add(job(recruiterCobalt, "Financial Data Analyst",
                "Support the lending analytics team with clean models and clear reporting. You will write SQL, "
                        + "automate reconciliation, and present insights to non technical stakeholders.",
                "New York, NY", JobType.FULL_TIME, ExperienceLevel.MID, "Finance",
                "SQL, Excel, Python, Financial Modelling", 90000, 118000, 1, 28));
        jobs.add(job(recruiterCobalt, "Customer Success Manager",
                "Be the trusted voice for our enterprise accounts. You will onboard new customers, run quarterly "
                        + "business reviews, and turn feedback into product improvements.",
                "New York, NY", JobType.FULL_TIME, ExperienceLevel.SENIOR, "Customer Success",
                "SaaS, Account Management, Communication", 85000, 110000, 2, 26));
        jobs.add(job(recruiterCobalt, "Data Engineering Intern",
                "A six month internship on the data platform team. You will build ingestion jobs, document "
                        + "pipelines, and learn modern analytics engineering with mentoring.",
                "Remote", JobType.INTERNSHIP, ExperienceLevel.ENTRY, "Engineering",
                "Python, SQL, Airflow, Git", 35000, 45000, 3, 45));
        jobRepository.saveAll(jobs);

        List<Application> applications = new ArrayList<>();
        applications.add(application(jobs.get(0), seeker, ApplicationStatus.INTERVIEW,
                "I have led two design system migrations in React and would love to bring that experience to JobTrack.",
                "https://example.com/resumes/alex-mercer.pdf", 9));
        applications.add(application(jobs.get(1), seeker, ApplicationStatus.REVIEWING,
                "My last two roles were Spring Boot services backed by MySQL, including JWT based authentication.",
                "https://example.com/resumes/alex-mercer.pdf", 6));
        applications.add(application(jobs.get(2), seeker, ApplicationStatus.OFFER,
                "I introduced Kubernetes based deployments and cut release time from hours to minutes.",
                "https://example.com/resumes/alex-mercer.pdf", 14));
        applications.add(application(jobs.get(3), seekerTwo, ApplicationStatus.SHORTLISTED,
                "I bring strong SQL and reporting skills and a habit of documenting every model I build.",
                "https://example.com/resumes/nina-patel.pdf", 4));
        applications.add(application(jobs.get(5), seekerTwo, ApplicationStatus.APPLIED,
                "Financial modelling and reconciliation automation are the core of my current role.",
                "https://example.com/resumes/nina-patel.pdf", 2));
        applicationRepository.saveAll(applications);

        savedJobRepository.saveAll(List.of(new SavedJob(jobs.get(4), seeker), new SavedJob(jobs.get(7), seeker)));

        log.info("JobTrack demo data seeded: {} recruiters, 2 seekers, {} jobs, {} applications.",
                3, jobs.size(), applications.size());
        log.info("Demo logins -> seeker: alex@jobtrack.dev / {} | recruiter: priya@nexora.dev / {}",
                DEMO_PASSWORD, DEMO_PASSWORD);
    }

    private User recruiter(String name, String email, String company, String headline,
                           String location, String website) {
        User user = new User(name, email, passwordEncoder.encode(DEMO_PASSWORD), Role.RECRUITER);
        user.setCompanyName(company);
        user.setCompanyWebsite(website);
        user.setHeadline(headline);
        user.setLocation(location);
        return user;
    }

    private User seeker(String name, String email, String headline, String location, String skills, int years) {
        User user = new User(name, email, passwordEncoder.encode(DEMO_PASSWORD), Role.SEEKER);
        user.setHeadline(headline);
        user.setLocation(location);
        user.setSkills(skills);
        user.setExperienceYears(years);
        user.setPhone("+1 555 0100");
        user.setBio("Product minded engineer focused on clean architecture, thoughtful UI and measurable outcomes.");
        return user;
    }

    private Job job(User recruiter, String title, String description, String location, JobType type,
                    ExperienceLevel level, String category, String skills, int salaryMin, int salaryMax,
                    int openings, int daysAgo) {
        Job job = new Job();
        job.setRecruiter(recruiter);
        job.setCompanyName(recruiter.getCompanyName());
        job.setTitle(title);
        job.setDescription(description);
        job.setLocation(location);
        job.setJobType(type);
        job.setExperienceLevel(level);
        job.setCategory(category);
        job.setSkills(skills);
        job.setSalaryMin(salaryMin);
        job.setSalaryMax(salaryMax);
        job.setCurrency("USD");
        job.setOpenings(openings);
        job.setStatus(JobStatus.OPEN);
        job.setClosingDate(LocalDate.now().plusDays(30));
        Instant created = Instant.now().minusSeconds(daysAgo * 86_400L);
        job.setCreatedAt(created);
        job.setUpdatedAt(created);
        return job;
    }

    private Application application(Job job, User applicant, ApplicationStatus status,
                                    String coverLetter, String resumeLink, int daysAgo) {
        Application application = new Application();
        application.setJob(job);
        application.setApplicant(applicant);
        application.setStatus(status);
        application.setCoverLetter(coverLetter);
        application.setResumeLink(resumeLink);
        Instant applied = Instant.now().minusSeconds(daysAgo * 86_400L);
        application.setAppliedAt(applied);
        application.setUpdatedAt(applied);
        return application;
    }
}
