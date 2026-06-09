# Flip7 — Frontend

React + Vite frontend para el juego de cartas Flip7.

## Tech Stack

- React 18 + Vite
- Zustand (estado global)
- Axios (llamadas HTTP)
- Playwright (pruebas E2E)

## Cómo correr el proyecto

```bash
npm install
npm run dev          # servidor en http://localhost:5173
npm run build        # build de producción
```

## Cómo correr las pruebas

```bash
npx playwright test                  # todos los tests (headless)
npx playwright test --headed         # con navegador visible
npx playwright show-report           # abrir reporte HTML
```

## Cómo conectar al backend real

1. Abrir `src/mocks/gameMocks.js`
2. Cambiar `export const USE_MOCKS = true;` → `false`
3. Asegurarse de que el backend corra en `http://localhost:8080`
4. Confirmar que `VITE_API_BASE_URL` en `.env` coincide

## Estructura del proyecto

```
src/
├── mocks/        # Respuestas mock (mientras el backend no está listo)
├── services/     # api.js — TODAS las llamadas HTTP van aquí
├── store/        # gameStore.js — estado global con Zustand
├── hooks/        # useGameActions.js — lógica reutilizable
├── pages/        # SetupScreen, GameBoard
├── components/   # ErrorBanner y otros componentes compartidos
└── index.css     # Design tokens y estilos base
tests/
├── scenario1-normal-round.spec.js
└── scenario2-all-lose.spec.js
```

## Contrato de API esperado del backend

| Método | Endpoint                  | Descripción                  |
|--------|---------------------------|------------------------------|
| POST   | /api/games                | Iniciar partida              |
| GET    | /api/games/:id            | Obtener estado del juego     |
| POST   | /api/games/:id/draw       | Jugador actual pide carta    |
| POST   | /api/games/:id/stand      | Jugador actual se planta     |
| POST   | /api/games/:id/next-round | Avanzar a la siguiente ronda |

### Ejemplo de GameState (respuesta del backend)

```json
{
  "gameId": "abc-123",
  "status": "IN_PROGRESS",
  "round": 1,
  "currentPlayerIndex": 0,
  "winner": null,
  "players": [
    {
      "id": "p1",
      "name": "Alice",
      "cards": [3, 7],
      "totalScore": 0,
      "roundScore": 10,
      "standing": false,
      "eliminated": false
    }
  ]
}
```

### Posibles valores de `status`
- `IN_PROGRESS` — ronda en curso
- `ROUND_OVER` — ronda terminó, mostrar puntajes
- `FINISHED` — juego terminado, hay ganador

## Equipo

| Rol | Persona | Responsabilidad |
|-----|---------|-----------------|
| 🔗 Integración | **Saray** | API layer, estado global, flujo de turnos, Playwright |
| 🎨 UI/UX | **Ariel** | Diseño visual de componentes |
| ⚙️ Backend API | **Henry** | REST endpoints, persistencia |
| 🎯 Game Logic | **Juanpa** | Lógica del dominio, JUnit |
| 🧪 QA | **Stefany** | JaCoCo, PIT, soporte pruebas |
