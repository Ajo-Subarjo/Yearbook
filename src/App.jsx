import { lazy, Suspense, useEffect, useState } from "react";
import logo from "./assets/optimized/favicon.webp";
import Footer from "./components/Footer.jsx";
import FilmGrain from "./components/FilmGrain.jsx";
import Header from "./components/Header.jsx";
import HomePage from "./pages/HomePage.jsx";
import { classNames } from "./data/classNames.js";

const ExtraculiculerPage = lazy(() => import("./pages/ExtraculiculerPage.jsx"));
const GuruPage = lazy(() => import("./pages/GuruPage.jsx"));
const SejarahPage = lazy(() => import("./pages/SejarahPage.jsx"));
const DovertyPage = lazy(() => import("./pages/DovertyPage.jsx"));
const CelebrationPage = lazy(() => import("./pages/CelebrationPage.jsx"));
const YearbookPage = lazy(() => import("./pages/YearbookPage.jsx"));
const PesanPage = lazy(() => import("./pages/PesanPage.jsx"));
const MemoPage = lazy(() => import("./pages/MemoPage.jsx"));

const basePath = import.meta.env.BASE_URL;

function getRoutePath() {
  const pathname = window.location.pathname;
  return pathname.startsWith(basePath)
    ? `/${pathname.slice(basePath.length)}`
    : pathname;
}

function getInitialView() {
  const routePath = getRoutePath();
  if (/^\/yearbook(\/|$)/.test(routePath)) return "yearbook";
  if (/^\/extraculiculer(\/|$)/.test(routePath)) return "extraculiculer";
  if (/^\/guru(\/|$)/.test(routePath)) return "guru";
  if (/^\/sejarah(\/|$)/.test(routePath)) return "sejarah";
  if (/^\/doverty(\/|$)/.test(routePath)) return "doverty";
  if (/^\/celebration(\/|$)/.test(routePath)) return "celebration";
  if (/^\/pesan(\/|$)/.test(routePath)) return "pesan";
  if (/^\/memo(\/|$)/.test(routePath)) return "memo";
  return "home";
}

export default function App() {
  const [view, setView] = useState(getInitialView);
  const [activeClass, setActiveClass] = useState(classNames[0]);
  const [previousClass, setPreviousClass] = useState(null);

  const activeClassIndex = Math.max(0, classNames.indexOf(activeClass));

  useEffect(() => {
    function handlePopState() {
      setView(getInitialView());
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    let favicon = document.querySelector('link[rel="icon"]');
    if (!favicon) {
      favicon = document.createElement("link");
      favicon.rel = "icon";
      document.head.append(favicon);
    }
    favicon.href = logo;

    document.title =
      view === "extraculiculer"
        ? "EXVERTY 33 — Extraculiculer"
        : view === "guru"
          ? "EXVERTY 33 — Guru"
          : view === "sejarah"
            ? "EXVERTY 33 — Sejarah"
            : view === "doverty"
              ? "EXVERTY 33 — Doverty"
              : view === "celebration"
                ? "EXVERTY 33 — Celebration"
                : view === "pesan"
                  ? "EXVERTY 33 — Pesan"
                  : view === "memo"
                    ? "EXVERTY 33 — Memo"
        : "EXVERTY 33 — Yearbook";
  }, [view]);

  function goHome() {
    setView("home");
    if (getRoutePath() !== "/") {
      window.history.pushState(null, "", basePath);
    }
  }

  function switchToClass(nextClass) {
    if (view !== "yearbook") {
      setView("yearbook");
      window.history.pushState(null, "", `${basePath}yearbook/1`);
    }
    if (nextClass === activeClass) {
      return;
    }
    setPreviousClass(activeClass);
    setActiveClass(nextClass);
  }

  function changeClass(direction) {
    if (classNames.length === 0) return;
    const nextIndex = (activeClassIndex + direction + classNames.length) % classNames.length;
    switchToClass(classNames[nextIndex]);
  }

  return (
    <>
      <Header
        onGoHome={goHome}
        extracurricularHref={`${basePath}extraculiculer/`}
        guruHref={`${basePath}guru/`}
        sejarahHref={`${basePath}sejarah/`}
        dovertyHref={`${basePath}doverty/`}
        celebrationHref={`${basePath}celebration/`}
        pesanHref={`${basePath}pesan/`}
        memoHref={`${basePath}memo/`}
        isExtracurricularPage={view === "extraculiculer"}
        isGuruPage={view === "guru"}
        isSejarahPage={view === "sejarah"}
        isDovertyPage={view === "doverty"}
        isCelebrationPage={view === "celebration"}
        isPesanPage={view === "pesan"}
        isMemoPage={view === "memo"}
      />

      <Suspense fallback={null}>
        {view === "yearbook" ? (
          <YearbookPage
            activeClass={activeClass}
            previousClass={previousClass}
            onChangeClass={changeClass}
          />
        ) : view === "extraculiculer" ? (
          <ExtraculiculerPage />
        ) : view === "guru" ? (
          <GuruPage />
        ) : view === "sejarah" ? (
          <SejarahPage />
        ) : view === "doverty" ? (
          <DovertyPage />
        ) : view === "celebration" ? (
          <CelebrationPage />
        ) : view === "pesan" ? (
          <PesanPage />
        ) : view === "memo" ? (
          <MemoPage />
        ) : (
          <HomePage onSelectClass={switchToClass} />
        )}
      </Suspense>
      <FilmGrain />
      {view !== "yearbook" && (
        <Footer
          className={
            view === "pesan"
              ? "yearbook-footer-pesan"
              : view === "memo"
                ? "yearbook-footer-memo"
                : ""
          }
        />
      )}
    </>
  );
}
