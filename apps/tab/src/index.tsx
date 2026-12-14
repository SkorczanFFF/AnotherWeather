import React from "react";
import ReactDOM from "react-dom/client";
import "@aw/ui/fonts";
import "./index.scss";
import { LangProvider } from "@aw/ui/text";
import App from "./App";
import { Isolated } from "./components/Isolated";
import { SearchBox } from "./components/search/SearchBox";
import { pageLang } from "./hooks/useSettings";
import { chromeTabIcon } from "./platform/favicon";

chromeTabIcon();

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
root.render(
  <React.StrictMode>
    {/* Whatever else fails, the page keeps its search, where it always is. */}
    <Isolated
      fallback={
        <LangProvider value={pageLang("auto")}>
          <main className="page">
            <div className="page-center">
              <SearchBox />
            </div>
          </main>
        </LangProvider>
      }
    >
      <App />
    </Isolated>
  </React.StrictMode>,
);
