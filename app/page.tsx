"use client";

import { useState } from "react";
import HeartIntro from "../components/HeartIntro";
import Timeline from "../components/Timeline";

export default function Home() {
  const [opened, setOpened] = useState(false);

  return (
    <>
      {!opened && <HeartIntro onOpen={() => setOpened(true)} />}
      {opened && <Timeline />}
    </>
  );
}
