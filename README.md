# LocalTeach

**LocalTeach** is an open, bilingual (**Català / English**) classroom platform that runs entirely in the browser, where **anyone can create, share, and join classes regardless of profile**, with nature photography, frosted glassmorphism, crisp white accents, and universal cross-device sync codes.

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

🌐 **[mehillana.github.io/localteach](https://mehillana.github.io/localteach/)**

## Publishing / Publicació

```bash
npm install
npm run build
```

The `dist/` folder is a static site that can be served from any web server. / La carpeta `dist/` és una web estàtica que es pot servir des de qualsevol servidor web.

## Local Development

```bash
npm install
npm run dev
```
