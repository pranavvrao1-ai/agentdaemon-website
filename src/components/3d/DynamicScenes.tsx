"use client";

import dynamic from "next/dynamic";

export const GuardianCrestDynamic = dynamic(
  () => import("./GuardianCrest").then((m) => m.GuardianCrestScene),
  { ssr: false, loading: () => <div className="hero-3d-fallback" aria-hidden="true" /> },
);

export const EcosystemWorldDynamic = dynamic(
  () => import("./EcosystemWorld").then((m) => m.EcosystemWorldScene),
  { ssr: false, loading: () => <div className="world-3d-fallback" aria-hidden="true" /> },
);

export const DaemonWorldDynamic = dynamic(
  () => import("./DaemonWorld").then((m) => m.DaemonWorldScene),
  { ssr: false, loading: () => <div className="world-3d-fallback world-3d-fallback--crimson" aria-hidden="true" /> },
);

export const ArbiterWorldDynamic = dynamic(
  () => import("./ArbiterWorld").then((m) => m.ArbiterWorldScene),
  { ssr: false, loading: () => <div className="world-3d-fallback world-3d-fallback--wine" aria-hidden="true" /> },
);

export const PrinciplesWorldDynamic = dynamic(
  () => import("./PrinciplesWorld").then((m) => m.PrinciplesWorldScene),
  { ssr: false, loading: () => <div className="world-3d-fallback" aria-hidden="true" /> },
);

export const ContactArchDynamic = dynamic(
  () => import("./ContactArch").then((m) => m.ContactArchScene),
  { ssr: false, loading: () => <div className="scene-fallback" aria-hidden="true" /> },
);

export const AboutSculptureDynamic = dynamic(
  () => import("./AboutSculpture").then((m) => m.AboutSculptureScene),
  { ssr: false, loading: () => <div className="scene-fallback" aria-hidden="true" /> },
);
