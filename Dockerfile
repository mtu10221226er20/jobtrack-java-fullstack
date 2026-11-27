# =============================================================================
# JobTrack – Smart Job Portal
# Multi-stage image: React client -> Spring Boot jar -> minimal JRE runtime.
# The Java backend stays the single application server: it exposes the REST API
# and serves the compiled React SPA from classpath:/static.
# =============================================================================

# ---------- Stage 1: build the React + Bootstrap client ----------
FROM node:26-alpine AS client-build
RUN apk upgrade --no-cache
WORKDIR /client
COPY client/package.json client/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY client/ ./
# vite.config.js targets ../backend/... for local development; emit a
# self-contained dist here so the jar stage can copy it in.
RUN npm run build -- --outDir dist --emptyOutDir

# ---------- Stage 2: build the Spring Boot jar (Java 21) ----------
FROM maven:3.9-eclipse-temurin-21-alpine AS api-build
WORKDIR /build
COPY backend/pom.xml ./
RUN mvn -B -q -DskipTests dependency:resolve
COPY backend/src ./src
RUN rm -rf src/main/resources/static
COPY --from=client-build /client/dist ./src/main/resources/static
RUN mvn -B -q -DskipTests package \
    && cp target/jobtrack-api-1.0.0.jar /build/app.jar

# ---------- Stage 3: runtime ----------
FROM eclipse-temurin:21-jre-alpine
# The date keys the build cache so this layer installs today's OS fixes; AppJet keeps it current on deploy.
RUN echo "os-refresh 2026-11-27" && apk upgrade --no-cache
WORKDIR /app
RUN addgroup -g 10001 -S appjet \
    && adduser -u 10001 -S -G appjet -h /app appjet
COPY --from=api-build /build/app.jar /app/app.jar
# PORT is provided by the platform; the demo profile runs on an in-memory H2
# database so the preview works without a MySQL server. Point
# SPRING_PROFILES_ACTIVE at the default (MySQL) profile and supply
# SPRING_DATASOURCE_URL / _USERNAME / _PASSWORD for a real MySQL deployment.
ENV PORT=8080 \
    SPRING_PROFILES_ACTIVE=demo \
    JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70 -XX:+ExitOnOutOfMemoryError"
EXPOSE 8080
USER 10001:10001
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
