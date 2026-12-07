import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import NeboCaseStudy from "./NeboCaseStudy.jsx";
import NutritionSourceCaseStudyV2 from "./NutritionSourceCaseStudyV2.jsx";
import QueeringIntakeForms from "./QueeringIntakeForms.jsx";
import RsvInfodemics from "./RsvInfodemics.jsx";
import FranksroomsReelsPreview from "./FranksroomsReelsPreview.jsx";
import { UnderConstruction } from "./SiteNav.jsx";
import { useIsMobile } from "./tnsShared.jsx";
import TypeTuner, { tunerEnabled } from "./TypeTuner.jsx";

function readRoute() {
  const h = window.location.hash.replace(/^#\/?/, "");
  return h || "home";
}

function Home() {
  return <UnderConstruction isMobile={useIsMobile()} />;
}

function App() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const onHash = () => {
      setRoute(readRoute());
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return (
    <>
      <Page route={route} />
      {tunerEnabled() && <TypeTuner />}
    </>
  );
}

function Page({ route }) {
  if (route === "nebo") return <NeboCaseStudy />;
  if (route === "nutrition-source") return <NutritionSourceCaseStudyV2 />;
  if (route === "queering-intake-forms") return <QueeringIntakeForms />;
  if (route === "rsv-infodemics") return <RsvInfodemics />;
  if (route === "franksrooms-reels") return <FranksroomsReelsPreview />;
  return <Home />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
