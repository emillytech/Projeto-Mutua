FROM eclipse-temurin:25-jdk AS build
WORKDIR /app
COPY mutua-backend/.mvn ./.mvn
COPY mutua-backend/mvnw mutua-backend/pom.xml ./
COPY mutua-backend/src/main ./src/main
RUN sh ./mvnw --batch-mode --no-transfer-progress -Dmaven.test.skip=true package

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /app/target/mutua-backend-0.0.1-SNAPSHOT.jar ./mutua.jar
USER 10001:10001
ENTRYPOINT ["java", "-jar", "/app/mutua.jar"]
