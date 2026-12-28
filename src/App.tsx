import Dashboard from "./components/Dashboard";
import DayDialog from "./components/DayDialog";
import LevelUp from "./components/LevelUp";
import RankUpDialog from "./components/RankUpDialog";
import SettingsDialog from "./components/SettingsDialog";
import TabBar from "./components/TabBar";
import Toast from "./components/Toast";
import TopBar from "./components/TopBar";
import UpdateNotice from "./components/UpdateNotice";
import { useFocusTimer } from "./hooks/useFocusTimer";
import { useTheme } from "./hooks/useTheme";
import { useUi } from "./store/uiStore";

export default function App() {
  useTheme();
  useFocusTimer();
  const ui = useUi();

  return (
    <div className="app" data-drawer={ui.editing && ui.drawerOpen}>
      <TopBar />
      {ui.saveFailed && (
        <p className="warning" role="alert">
          Your browser wouldn't save that. Changes will be lost when you close this page.
        </p>
      )}
      <UpdateNotice />
      <TabBar />
      <Dashboard />

      {ui.settingsOpen && <SettingsDialog />}
      {ui.openDay && <DayDialog key={ui.openDay} day={ui.openDay} />}
      {ui.rankUp && <RankUpDialog rank={ui.rankUp} />}
      {ui.levelUp && <LevelUp key={ui.levelUp} level={ui.levelUp} />}

      {/* Always on the page, so screen readers notice when its content changes. */}
      <div role="status">{ui.toast && <Toast key={ui.toast.id} toast={ui.toast} />}</div>
    </div>
  );
}
