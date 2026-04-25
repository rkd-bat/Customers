import AppRouter from "./router";
import BackgroundOrbs from "./components/layout/menu/BackgroundOrbs";
import { SessionProvider } from "@/contexts/SessionContext";


const App = () => {
  return (
    <SessionProvider>
      <BackgroundOrbs count={18} />
      <AppRouter />
    </SessionProvider>
  );
}

export default App;
