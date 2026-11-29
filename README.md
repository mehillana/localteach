# LocalTeach

**LocalTeach** is an open, bilingual (**Català / English**) classroom platform designed for GitHub Pages where **anyone can create, share, and join classes regardless of profile**, with nature photography, frosted glassmorphism, crisp white accents, and universal cross-device sync codes.

## Features / Funcionalitats

- **Open Profiles (`localStorage`)**: Create and switch between unlimited profiles on any device. Every profile can both create classes and join existing ones.
- **Universal Cross-Device Class Codes**:
  - Short universal codes (`LT-XXXX`) for starter and local classes.
  - Portable `LT1:...` sync tokens and shareable `#join=LT1:...` URLs that encode the entire class (tasks, quizzes, exams, announcements, rubrics, and nature theme) so anyone on any computer can join or receive updates immediately without a central server.
  - Portable `SUB1:...` submission tokens so learners can send completed work/quizzes/exams back to the organizer on any device.
  - Full `.localteach.json` backup & restore.
- **Complete Classwork Suite**:
  - **Tasques / Assignments** with instructions, deadlines, and rubrics.
  - **Qüestionaris / Quizzes** with single-choice, multi-select, and short-answer auto-grading.
  - **Feines / Projects** with interactive milestone checklists.
  - **Preguntes / Discussion Questions** with peer response feed.
  - **Exàmens / Exams** with live countdown timer, question navigator, and auto-scoring.
  - **Avaluacions i Rúbriques / Gradebook** with rubric criterion evaluator, `tabular-nums` grade matrix, and CSV export.
  - **Nature Focus Timer & Notes** built right into every classroom.

## Deploy to GitHub Pages / Publicació a GitHub Pages

1. Create a new GitHub repository and push this project to the `main` branch.
2. In your GitHub repository, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` workflow builds `dist/` automatically and publishes your app to `https://<username>.github.io/<repo>/`.

## Local Development

```bash
npm install
npm run dev
```
