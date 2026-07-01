ARG MAVEN_IMAGE=maven:3.9-eclipse-temurin-17-alpine
ARG JRE_IMAGE=eclipse-temurin:17-jre-alpine

FROM ${MAVEN_IMAGE} AS builder
WORKDIR /app
COPY pom.xml settings-ci.xml ./
RUN mvn -s settings-ci.xml dependency:go-offline -B
COPY src ./src
RUN mvn -s settings-ci.xml package -DskipTests -B

FROM ${JRE_IMAGE} AS runner
WORKDIR /app
RUN apk add --no-cache curl
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring
COPY --from=builder /app/target/site-backend-0.1.0.jar app.jar
ENV JAVA_TOOL_OPTIONS="-Xms128m -Xmx320m"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
