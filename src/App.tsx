import React, { useEffect, useState, Suspense } from "react";
import { observer } from "mobx-react-lite";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { tokenStore } from "./stores/tokenStore";
import { themeStore } from "./stores/themeStore";
import Loader from "./components/Loader";
import GuestLayout from "./layouts/GuestLayout";
import AuthLayout from "./layouts/AuthLayout";

const Login = React.lazy(() =>
  import("./pages/Login").then((module) => ({ default: module.Login }))
);
const Dashboard = React.lazy(() =>
  import("./pages/Dashboard").then((module) => ({ default: module.Dashboard }))
);
const StartGame = React.lazy(() =>
  import("./pages/StartGame").then((module) => ({ default: module.default }))
);

export const App = observer(() => {
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    tokenStore.loadFromStorage();
    themeStore.applyTheme();
    setTimeout(() => setCheckingAuth(false), 500);
  }, []);

  if (checkingAuth) return <Loader />;

  return (
    <BrowserRouter>
      <Suspense fallback={<Loader />}>
        <Routes>
          {!tokenStore.token && (
            <Route
              path="/"
              element={
                <GuestLayout>
                  <Login />
                </GuestLayout>
              }
            />
          )}

          {tokenStore.token && (
            <>
              <Route
                path="/"
                element={
                  <AuthLayout>
                    <Dashboard />
                  </AuthLayout>
                }
              />
              <Route
                path="/start-game"
                element={
                  <AuthLayout>
                    <StartGame />
                  </AuthLayout>
                }
              />
            </>
          )}

          <Route
            path="*"
            element={<Navigate to={tokenStore.token ? "/" : "/"} replace />}
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
});
