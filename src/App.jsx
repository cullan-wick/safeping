import { Routes, Route, Navigate } from 'react-router-dom'
import { useAppState } from './hooks/useLocalStorage'
import Welcome from './pages/Welcome'
import SetThreshold from './pages/SetThreshold'
import AddContacts from './pages/AddContacts'
import Dashboard from './pages/Dashboard'
import BreathTest from './pages/BreathTest'
import ResultSafe from './pages/ResultSafe'
import ResultAlert from './pages/ResultAlert'

function App() {
  const appState = useAppState();

  return (
    <Routes>
      <Route
        path="/"
        element={
          appState.state.setupComplete
            ? <Navigate to="/dashboard" replace />
            : <Welcome />
        }
      />
      <Route
        path="/setup/threshold"
        element={<SetThreshold appState={appState} />}
      />
      <Route
        path="/setup/contacts"
        element={<AddContacts appState={appState} />}
      />
      <Route
        path="/dashboard"
        element={<Dashboard appState={appState} />}
      />
      <Route
        path="/test"
        element={<BreathTest appState={appState} />}
      />
      <Route
        path="/result/safe"
        element={<ResultSafe appState={appState} />}
      />
      <Route
        path="/result/alert"
        element={<ResultAlert appState={appState} />}
      />
    </Routes>
  );
}

export default App
