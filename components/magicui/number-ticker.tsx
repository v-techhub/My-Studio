"use client";

import * as React from "react";
import { useSpring, useMotionValueEvent } from "motion/react";

export function NumberTicker({
  value,
  suffix = "",
  className,
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const spring = useSpring(value, { stiffness: 140, damping: 24 });
  const [display, setDisplay] = React.useState(value);

  React.useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  useMotionValueEvent(spring, "change", (latest) => {
    setDisplay(Math.round(latest));
  });

  return (
    <span className={className}>
      {display}
      {suffix}
    </span>
  );
}
