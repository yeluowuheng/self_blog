# syntax=docker/dockerfile:1

FROM maven:3.9-eclipse-temurin-17-alpine AS builder
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn package -DskipTests -B

FROM eclipse-temurin:17-jre-alpine AS runner
WORKDIR /app
RUN apk add --no-cache curl
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring
COPY --from=builder /app/target/site-backend-0.1.0.jar app.jar
ENV JAVA_TOOL_OPTIONS="-Xms128m -Xmx320m"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
