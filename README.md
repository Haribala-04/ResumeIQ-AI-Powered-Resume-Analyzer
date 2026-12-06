# ResumeIQ – AI-Powered Resume Analyzer

A full-stack web app that compares a **PDF resume** against a **job description**. It extracts technical skills from both, calculates a match score, lists matching and missing skills, and gives honest suggestions for improving the resume.

**Tech stack:** Java 21 · Spring Boot 3 · Spring Data JPA · MySQL 8 · Apache PDFBox · React 18 (Vite) · Bootstrap 5 · Axios

![Dashboard](docs/screenshots/dashboard.png)

| Home | History | Mobile |
|---|---|---|
| ![Home](docs/screenshots/home.png) | ![History](docs/screenshots/history.png) | ![Mobile](docs/screenshots/mobile.png) |

---

## Features

- **PDF upload** with validation: `.pdf` extension, content type, a real `%PDF-` signature check, a 5 MB limit, and handling for scanned, encrypted or corrupted files.
- **Rule-based skill extraction** from a maintainable dictionary (`skills.json`, ~65 skills in 9 categories, each with aliases). Matching is case-insensitive and respects word boundaries, so `Java` doesn't match inside `JavaScript` and `SQL` doesn't match inside `MySQL`.
- **Match score** = matched required skills ÷ total required skills × 100. If the job description has no recognized skills, the score is shown as **N/A**.
- **Dashboard:** animated score ring, stat cards, matching and missing skill badges, coverage-by-category bar chart, and improvement suggestions.
- **History:** previous analyses are saved in MySQL (skill lists stored in JSON columns), and you can view or delete them.
- **Re-analyze:** the selected resume stays loaded, so you can compare it against several job descriptions.
- **Centralized error handling:** every error comes back as clean JSON with the right HTTP status.
- **Privacy:** the PDF is processed in memory and **never stored**.
- **LLM-ready:** suggestions are produced behind a `SuggestionProvider` interface, so an LLM-based provider can be plugged in later without changing anything else. The app doesn't need any paid API.

> ⚠️ The match score is a **skill-overlap estimate**, not a professional ATS score.

---

## Project structure

```
ai-resume-analyzer/
├── resume-analyzer/                     # Spring Boot backend
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/resumeanalyzer/
│       │   ├── ResumeAnalyzerApplication.java   # entry point
│       │   ├── controller/ResumeController.java # REST endpoints
│       │   ├── service/
│       │   │   ├── ResumeAnalysisService.java   # orchestrates the whole analysis
│       │   │   ├── PdfTextExtractor.java        # validation + PDFBox text extraction
│       │   │   ├── SkillExtractor.java          # dictionary-based skill matching
│       │   │   ├── SuggestionProvider.java      # interface (future LLM seam)
│       │   │   └── RuleBasedSuggestionProvider.java
│       │   ├── repository/AnalysisHistoryRepository.java
│       │   ├── entity/AnalysisHistory.java      # analysis_history table
│       │   ├── dto/                             # API request/response shapes
│       │   ├── exception/                       # custom exceptions + GlobalExceptionHandler
│       │   └── config/CorsConfig.java           # allows the React app to call the API
│       ├── main/resources/
│       │   ├── application.properties
│       │   └── skills.json                      # skill dictionary — edit to add skills
│       └── test/                                # unit + integration tests (H2 in-memory DB)
├── resume-analyzer-frontend/            # React frontend (Vite)
│   └── src/
│       ├── components/   # Navbar, FileDropzone, ScoreRing, SkillCard, CategoryChart, SuggestionList, Toast, Loader
│       ├── pages/        # HomePage, AnalysisPage, HistoryPage, NotFoundPage
│       ├── services/api.js   # all Axios calls
│       ├── styles/global.css
│       ├── App.jsx       # routes
│       └── main.jsx      # entry point
├── database/schema.sql   # MySQL schema (reference / manual setup)
└── docs/                 # screenshots, Postman collection, sample resume + job description
```

---

## Prerequisites

| Tool | Version | Check with |
|---|---|---|
| JDK | 21 | `java -version` |
| Maven | 3.9+ (or the one bundled with IntelliJ) | `mvn -v` |
| Node.js | 18+ | `node -v` |
| MySQL Server | 8.x | MySQL Workbench / `mysql --version` |

---

## How to run it (step by step)

### Step 1 – Database

1. Start MySQL Server.
2. *(Optional)* Open `database/schema.sql` in MySQL Workbench and run it. This step is optional because Spring Boot creates the database and table automatically on first start.

### Step 2 – Backend

Set your database credentials as **environment variables**. Never write the password into `application.properties`.

**Windows (PowerShell):**
```powershell
cd resume-analyzer
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
mvn spring-boot:run
```

**macOS / Linux:**
```bash
cd resume-analyzer
export DB_USERNAME=root
export DB_PASSWORD=your_mysql_password
mvn spring-boot:run
```

**IntelliJ IDEA (recommended on Windows):**
1. **File → Open** → select `resume-analyzer/pom.xml` → **Open as Project** → **Trust Project**, then wait for indexing to finish.
2. Top-right dropdown → **Edit Configurations…** → **+** → **Application**.
3. Fill in:
   - Name: `ResumeAnalyzer`
   - JDK: **21**
   - `-cp`: **resume-analyzer**
   - Main class: `com.resumeanalyzer.ResumeAnalyzerApplication`
   - Environment variables: `DB_USERNAME=root;DB_PASSWORD=your_password`. If this box isn't visible, use *Modify options → Environment variables*.
4. Click **OK**, then press the green ▶.

✅ **Verify:** the console shows `Started ResumeAnalyzerApplication`, and http://localhost:8080/api/resume/history returns `[]`.

| Env variable | Default | Purpose |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/resume_analyzer_db?createDatabaseIfNotExist=true...` | JDBC URL |
| `DB_USERNAME` | `root` | MySQL user |
| `DB_PASSWORD` | *(empty)* | MySQL password |
| `SERVER_PORT` | `8080` | Backend port |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Frontend URL(s), comma-separated |

### Step 3 – Run the backend tests

```bash
cd resume-analyzer
mvn test
```
This runs 13 tests: skill-matching rules, the score formula, and the full HTTP flow (analyze → history → get → delete), plus the error cases. The tests use an in-memory H2 database, so they **don't need MySQL running**.

✅ **Verify:** `Tests run: 13, Failures: 0, Errors: 0` and `BUILD SUCCESS`.

### Step 4 – Frontend

Keep the backend running and open a **second terminal** in the project folder:
```bash
cd resume-analyzer-frontend
npm install
npm run dev
```
Then open **http://localhost:5173**.

> Run the npm commands **inside `resume-analyzer-frontend`**, the folder that contains `package.json`. Running them in the outer folder gives an `ENOENT ... package.json` error.
> `npm install` may report "vulnerabilities" in development dependencies. You can ignore this for local use. Don't run `npm audit fix --force`, because it upgrades major versions and can break the build.

✅ **Verify:** click **Use sample**, upload `docs/samples/sample_resume.pdf`, then click **Analyze Resume**. You should land on the dashboard with a score of **85.7%** (12 of 14 required skills matched), with **Docker** and **AWS** listed as missing skills.

To point the frontend at a different backend URL, copy `.env.example` to `.env` and edit `VITE_API_BASE_URL`.

---

## API documentation

Base URL: `http://localhost:8080`. A ready-to-import Postman collection is in `docs/ResumeAnalyzer.postman_collection.json`.

### `POST /api/resume/analyze`
`multipart/form-data`

| Field | Type | Rules |
|---|---|---|
| `file` | PDF file | required, `.pdf`, ≤ 5 MB, must contain selectable text |
| `jobDescription` | text | required, not blank, ≤ 15,000 characters |

```bash
curl -F "file=@docs/samples/sample_resume.pdf" \
     -F "jobDescription=Java developer with Spring Boot, REST API, MySQL, Docker and AWS" \
     http://localhost:8080/api/resume/analyze
```

**201 Created**
```json
{
  "id": 1,
  "resumeFilename": "sample_resume.pdf",
  "jobDescription": "Java developer with Spring Boot, REST API, MySQL, Docker and AWS",
  "matchPercentage": 66.7,
  "resumeSkills": ["Java", "JavaScript", "HTML", "CSS", "React", "Bootstrap", "Spring Boot", "Hibernate", "REST API", "SQL", "MySQL", "Git", "..."],
  "requiredSkills": ["Java", "Spring Boot", "REST API", "MySQL", "Docker", "AWS"],
  "matchingSkills": ["Java", "Spring Boot", "REST API", "MySQL"],
  "missingSkills": ["Docker", "AWS"],
  "suggestions": [
    { "type": "critical", "title": "Missing skills: Docker, AWS", "message": "...Add them ONLY if you genuinely have experience..." }
  ],
  "skillCategories": { "Java": "Languages", "Docker": "Tools & DevOps" },
  "scoreNote": "This score is a skill-overlap estimate ... It is not a professional ATS score.",
  "createdAt": "2026-12-05T12:30:00"
}
```
`matchPercentage` is `null` when the job description contains no recognized skills.

### `GET /api/resume/history`
**200 OK**: a list of summaries, newest first.
```json
[{ "id": 1, "resumeFilename": "sample_resume.pdf", "matchPercentage": 66.7,
   "requiredSkillCount": 6, "matchingSkillCount": 4,
   "jobDescriptionPreview": "Java developer with Spring Boot...", "createdAt": "2026-12-05T12:30:00" }]
```

### `GET /api/resume/history/{id}`
**200 OK**: the full analysis (same shape as the analyze response). **404** if the id doesn't exist.

### `DELETE /api/resume/history/{id}`
**204 No Content**. **404** if the id doesn't exist.

### Error format (all endpoints)
```json
{ "timestamp": "2026-12-05T12:31:00", "status": 400, "error": "Bad Request",
  "message": "Unsupported file type. Only PDF files (.pdf) are allowed.", "path": "/api/resume/analyze" }
```

| Status | When |
|---|---|
| 400 | Missing, non-PDF, fake, corrupted, encrypted or scanned PDF; empty or too-long job description; invalid id |
| 404 | Analysis not found / unknown endpoint |
| 405 | Wrong HTTP method |
| 413 | File larger than 5 MB |
| 415 | Request isn't multipart |
| 500 | Unexpected server error (logged, no internal details exposed) |

---

## How it works

1. **Controller** receives the multipart request. `@NotBlank` and `@Size` validate the job description.
2. **PdfTextExtractor** checks the file and extracts its text in memory with PDFBox.
3. **SkillExtractor** normalizes the text (lowercase, collapses line breaks) and matches every alias in `skills.json` using a regex with custom word boundaries.
4. **ResumeAnalysisService** compares the two skill lists, calculates the score, asks the `SuggestionProvider` for suggestions, and saves the result.
5. **AnalysisHistory** is stored in MySQL. Its `List<String>` fields map to `JSON` columns via `@JdbcTypeCode(SqlTypes.JSON)`.
6. **GlobalExceptionHandler** (`@RestControllerAdvice`) converts every exception into the JSON error format.

### Adding a skill
Edit `src/main/resources/skills.json` and restart the backend. No Java code changes are needed:
```json
{ "name": "Next.js", "category": "Frontend", "aliases": ["next.js", "nextjs"] }
```

### Future LLM integration
Create `LlmSuggestionProvider implements SuggestionProvider` that calls an LLM API (with the API key read from an environment variable), and mark it `@Primary`. The controller, service and frontend stay the same.

---

## Demo script (for interviews)

1. Show the home page, upload `docs/samples/sample_resume.pdf`, click **Use sample**, then **Analyze**. The loader appears, then the dashboard.
2. Walk through the score ring, the matching and missing badges, the category chart and the suggestions. Point out the "not an ATS score" note.
3. Click **Try another job**. The resume is still selected. Paste a non-technical job description to show the **N/A** case.
4. Open **History**: view one analysis, then delete one.
5. Show the error handling: upload a `.txt` file, or submit an empty job description.
6. Open MySQL Workbench and run `SELECT * FROM analysis_history;` to show the JSON columns.
7. Run `mvn test` to show 13 passing tests.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Access denied for user 'root'` / Hibernate `JdbcEnvironmentInitiator` error | Wrong or missing `DB_PASSWORD` in the run configuration |
| `Communications link failure` | MySQL isn't running. Start the **MySQL80** service. |
| "File not runnable" in IntelliJ | Open `pom.xml` as the project and set the Project SDK to 21 |
| `npm error enoent ... package.json` | `cd resume-analyzer-frontend` first |
| Website says "Cannot reach the server" | The backend isn't running on port 8080 |
| `Port 8080 already in use` | Stop the other app, or set `SERVER_PORT=8081` *and* `VITE_API_BASE_URL=http://localhost:8081` |

## Possible future enhancements
- LLM-generated suggestions and resume rewriting
- User accounts (Spring Security + JWT), so each user sees only their own history
- Weighting skills by importance (e.g. "required" vs "nice to have")
- OCR for scanned PDFs, and DOCX support
- Docker Compose for one-command startup

## Author
Hari Bala – [GitHub](https://github.com/Haribala-04)
