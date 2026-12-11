"use client";

import { useEffect, useState } from "react";

export default function LiveClock() {
  const [time, setTime] = useState<string>("--:-- IST");

  useEffect(() => {
    const formatIST = () => {
      const formatter = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      setTime(`${formatter.format(new Date())} IST`);
    };

    formatIST();
    const id = setInterval(formatIST, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="font-mono text-[11px] text-muted tabular-nums">
      {time}
    </span>
  );
}
