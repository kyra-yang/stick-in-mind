# syntax=docker/dockerfile:1

################################################################################
# Stage 1: Download dependencies.

FROM eclipse-temurin:17-jdk-jammy AS deps

WORKDIR /build

COPY --chmod=0755 mvnw mvnw
COPY .mvn/ .mvn/
COPY pom.xml pom.xml

RUN ./mvnw dependency:go-offline -DskipTests

################################################################################
# Stage 2: Build the application.

FROM deps AS package

WORKDIR /build

COPY ./src src/

RUN ./mvnw package -DskipTests && \
    mv target/$(./mvnw help:evaluate -Dexpression=project.artifactId -q -DforceStdout)-$(./mvnw help:evaluate -Dexpression=project.version -q -DforceStdout).jar target/app.jar

################################################################################
# Stage 3: Extract the application into separate layers.

FROM package AS extract

WORKDIR /build

RUN java -Djarmode=tools -jar target/app.jar extract --layers --destination target/extracted

################################################################################
# Stage 4: Run the application with minimal runtime dependencies.

FROM eclipse-temurin:17-jre-jammy AS final

WORKDIR /app

# Create a non-privileged user.
ARG UID=10001

RUN adduser \
    --disabled-password \
    --gecos "" \
    --home "/nonexistent" \
    --shell "/sbin/nologin" \
    --no-create-home \
    --uid "${UID}" \
    appuser

USER appuser

# Copy the extracted application layers.
COPY --from=extract /build/target/extracted/dependencies/ ./
COPY --from=extract /build/target/extracted/spring-boot-loader/ ./
COPY --from=extract /build/target/extracted/snapshot-dependencies/ ./
COPY --from=extract /build/target/extracted/application/ ./

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]