// src/App.jsx
import useGameStore from "./store/gameStore";
import SetupScreen from "./pages/SetupScreen";
import GameBoard from "./pages/GameBoard";
import ErrorBanner from "./components/ErrorBanner";

export default function App() {
  const phase = useGameStore((s) => s.phase);

  return (
    <>
      <ErrorBanner />
      {phase === "SETUP" ? <SetupScreen /> : <GameBoard />}
    </>
  );
}
