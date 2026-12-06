import { useEffect } from "react";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import VideoInfo from "./components/VideoInfo.jsx";
import Footer from "./components/Footer.jsx";
import { PlayerProvider } from "./context/PlayerContext.jsx";
import { videoConfig } from "./config/videoConfig.js";

export default function App() {
  useEffect(() => {
    document.title = `${videoConfig.brand} - ${videoConfig.title}`;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", videoConfig.lead);
  }, []);

  return (
    <PlayerProvider>
      <div className="atmosphere" aria-hidden="true" />
      <div className="site">
        <Header />
        <main>
          <Hero />
          <VideoInfo />
        </main>
        <Footer />
      </div>
    </PlayerProvider>
  );
}
