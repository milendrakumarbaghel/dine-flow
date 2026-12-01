FROM eclipse-temurin:25-jdk-noble AS build

WORKDIR /app
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY src src
RUN ./mvnw -B -q -Dmaven.test.skip=true package

FROM eclipse-temurin:25-jre-noble

WORKDIR /app
COPY --from=build /app/target/dineflow-1.0.0.jar app.jar
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70.0"
ENV SPRING_PROFILES_ACTIVE=render
EXPOSE 10000
USER 10001
CMD ["java", "-jar", "app.jar"]
