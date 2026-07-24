import { Logo } from "@/components/logo";
import { PlayerSetup } from "@/components/player-setup";

export default function StartGamePage() {
  return <main className="page-shell setup-shell"><header className="topbar setup-topbar"><Logo /></header><PlayerSetup /></main>;
}
