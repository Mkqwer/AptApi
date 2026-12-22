# ===== 1단계 : React 빌드 (dist 폴더 만들기) =====
FROM node:22 AS front
WORKDIR /front
COPY AptApi-React/package.json AptApi-React/package-lock.json ./
RUN npm ci
COPY AptApi-React/ ./
RUN npm run build

# ===== 2단계 : Spring Boot 빌드 (React 결과를 static 폴더에 넣고 jar 만들기) =====
FROM eclipse-temurin:21-jdk AS back
WORKDIR /back
COPY AptApi-Spring/ ./
COPY --from=front /front/dist/ src/main/resources/static/
RUN chmod +x gradlew && ./gradlew bootJar -x test --no-daemon \
    && cp $(ls build/libs/*.jar | grep -v plain) app.jar

# ===== 3단계 : 실행 (JRE만 있는 가벼운 이미지) =====
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=back /back/app.jar app.jar
# Render 무료 서버 메모리(512MB)에 맞춰 최대 힙 제한
ENV JAVA_TOOL_OPTIONS="-Xmx300m"
CMD ["java", "-jar", "app.jar"]
