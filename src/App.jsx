import { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import HomePage from "./pages/HomePage.jsx";
import YearbookPage from "./pages/YearbookPage.jsx";
import { classNames } from "./data/archives.js";

function getInitialView() {
  return /^\/yearbook(\/|$)/.test(window.location.pathname) ? "yearbook" : "home";
}

export default function App() {
  const [view, setView] = useState(getInitialView);
  const [activeClass, setActiveClass] = useState(classNames[0]);
  const [previousClass, setPreviousClass] = useState(null);
  const [isClassMenuOpen, setIsClassMenuOpen] = useState(false);

  const activeClassIndex = Math.max(0, classNames.indexOf(activeClass));

  useEffect(() => {
    function handlePopState() {
      setView(getInitialView());
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function goHome() {
    setView("home");
    setIsClassMenuOpen(false);
    if (window.location.pathname !== "/") {
      window.history.pushState(null, "", "/");
    }
  }

  function switchToClass(nextClass) {
    if (view !== "yearbook") {
      setView("yearbook");
      window.history.pushState(null, "", "/yearbook/1");
    }
    if (nextClass === activeClass) {
      setIsClassMenuOpen(false);
      return;
    }
    setPreviousClass(activeClass);
    setActiveClass(nextClass);
    setIsClassMenuOpen(false);
  }

  function changeClass(direction) {
    if (classNames.length === 0) return;
    const nextIndex = (activeClassIndex + direction + classNames.length) % classNames.length;
    switchToClass(classNames[nextIndex]);
  }

  return (
    <>
      <Header
        classNames={classNames}
        activeClass={activeClass}
        isMenuOpen={isClassMenuOpen}
        onToggleMenu={() => setIsClassMenuOpen((open) => !open)}
        onSelectClass={switchToClass}
        onGoHome={goHome}
      />

      {view === "home" ? (
        <HomePage onSelectClass={switchToClass} />
      ) : (
        <YearbookPage
          activeClass={activeClass}
          previousClass={previousClass}
          onChangeClass={changeClass}
        />
      )}
    </>
  );
}
