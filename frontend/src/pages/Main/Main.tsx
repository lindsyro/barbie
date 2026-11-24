import React from "react";
import "./main.css";

const BASE = import.meta.env.BASE_URL;

export const Main: React.FC = React.memo(() => {
  return (
    <div className="page-main">
      <section className="main-hero" aria-label="Главный баннер GOOSE Fashion House">
        <div className="main-hero__container">
          <img
            src={`${BASE}banner.png`}
            alt="GOOSE Fashion House — PDF-выкройки для одежды кукол"
            className="main-hero__img"
          />
        </div>
      </section>
    </div>
  );
});

Main.displayName = "Main";

export default Main;
