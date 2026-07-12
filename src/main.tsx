import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { Provider } from "react-redux";
import { store } from "./redux/store.ts";
import { Analytics } from "@vercel/analytics/react"
import { SpeedInsights } from "@vercel/speed-insights/react"
import { Loader } from "lucide-react";

class ChunkErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any) {
    if (
      error?.message?.includes('Failed to fetch dynamically imported module') ||
      error?.message?.includes('Loading chunk')
    ) {
      const resetCount = new URLSearchParams(window.location.search).get(
        'reload_count',
      );
      if (resetCount && parseInt(resetCount) > 3) {
        console.error('Failed to load chunk after multiple attempts:', error);
        return;
      }
      const newCount = resetCount ? parseInt(resetCount) + 1 : 1;
      window.location.href =
        window.location.href.split('?')[0] + '?reload_count=' + newCount;
    }
  }

  render() {
    if (this.state.hasError) {
      return (
       <div className="flex items-center justify-center min-h-screen">
      <Loader className="animate-spin" size={32} />
    </div>
      );
    }

    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ChunkErrorBoundary>
    <Provider store={store}>
      <App />
    </Provider>
    </ChunkErrorBoundary>
    <Analytics />
    <SpeedInsights />
  </React.StrictMode>
);
