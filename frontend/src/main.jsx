import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./app/store";
import App from "./App";
import "./styles/variables.css";
import "./styles/global.css";
import AuthInitializer from "./components/auth/AuthInitializer";
// import { PersistGate } from "redux-persist/integration/react";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      {/* <PersistGate persistor={persistor} loading={null}> */}
        <AuthInitializer>
          <App />
        </AuthInitializer>
      {/* </PersistGate> */}
    </Provider>
  </React.StrictMode>,
);


// Register Service Worker for PWA support

if (
  process.env.NODE_ENV === "production" &&
  "serviceWorker" in navigator
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/service-worker.js")
      .then((registration) => {
        console.log(
          "FoodOrder Service Worker registered:",
          registration.scope,
        );
      })
      .catch((error) => {
        console.error(
          "FoodOrder Service Worker registration failed:",
          error,
        );
      });
  });
}
