# LocalTeach

Alternativa lliure i bilingüe (**Català / English**) a Google Classroom amb estètica **glassmorphism**, tipografia **Google Sans**, accents blancs i **fotografies reals de natura**. Dissenyada perquè tothom pugui crear perfils, obrir classes, avaluar i sincronitzar entre qualsevol ordinador o dispositiu sense servidors ni restriccions de rol.

> Open, bilingual (**Català / English**) nature-inspired classroom platform where anyone can create profiles, launch or join classes regardless of role, and sync work across any device without external servers.

---

## Característiques principals · Key Features

- **Llibertat total de perfils (`localStorage`)**  
  Crea i canvia entre múltiples perfils locals (*docent, estudiant, mentor, grup d'estudi...*). Qualsevol perfil pot crear classes noves i unir-se a altres aules sense bloquejos de permisos. Comença totalment neta, sense dades de mostra predefinides.
- **Sincronització universal multi-dispositiu**  
  - Codi curt de referència (`LT-XXXX`).
  - Codi universal portàtil (`LT1:...`) i enllaç directe (`#join=LT1:...`) que transporten l'aula completa (avisos, activitats, rúbriques, targetes i tema visual).
  - Fusió intel·ligent no destructiva: en importar una actualització al mateix o a un altre dispositiu, s'incorporen les novetats sense esborrar entregues ni notes locals.
  - Codi portàtil d'entrega (`SUB1:...`) perquè els participants puguin retornar respostes i notes a qui organitza la classe des de qualsevol ordinador.
  - Exportació i importació en fitxers `.localteach.json` i còpia de seguretat completa del navegador.
- **Suite completa d'activitats d'aula**  
  - **Taulell (Stream):** Avisos fixats, enllaços adjunts i comentaris.
  - **Tasques (Assignments):** Instruccions, dates límit i lliuraments amb text o enllaç.
  - **Qüestionaris (Quizzes):** Preguntes d'opció única, selecció múltiple i resposta curta amb correcció automàtica instantània.
  - **Feines (Projects):** Llistes interactives de fites marcables per a projectes.
  - **Preguntes (Questions):** Debats ràpids i respostes participatives.
  - **Exàmens cronometrats (Exams):** Temporitzador en directe, navegador de preguntes i avaluació automàtica.
  - **Materials (Materials):** Recursos i apunts adjunts consultables en qualsevol moment.
  - **Targetes de repàs (Flashcards):** Targetes pregunta-resposta interactives amb gir 3D.
- **Avaluacions, Calendari i Concentració**  
  - **Rúbriques i Llibre de notes:** Avaluació per criteris, càlcul automàtic de mitjanes (`tabular-nums`) i exportació directa a **CSV**.
  - **Calendari mensual i pendents:** Vista mensual interactiva amb totes les entregues pròximes.
  - **Temporitzador Pomodoro i Notes personals:** Rellotge de concentració (25m / 5m) i bloc de notes desat localment per a cada classe.
  - **6 escenaris naturals reals:** Estany alpí, fageda, penya-segats mediterranis, fiord sota l'aurora, prat de flors silvestres i salt d'aigua.

---

## Desenvolupament local · Local Development

```bash
npm install
npm run dev
```

Per generar la versió de producció:

```bash
npm run build
```

Per executar els tests unitaris de lògica i sincronització:

```bash
npx --yes tsx --test src/utils/syncCodec.test.ts src/utils/classroomLogic.test.ts
```

---

## Publicació · Deployment

1. Puja tot el repositori a la branca `main` del teu nou repo a GitHub.
2. Obre **Settings → Pages → Build and deployment → Source** i selecciona **GitHub Actions**.
3. El flux inclòs a `.github/workflows/deploy.yml` compilarà `dist/` automàticament en cada `push` i publicarà l'aplicació.
