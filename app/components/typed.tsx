"use client";

import { useReducedMotion } from "app/lib/use-reduced-motion";
import type React from "react";
import { useState } from "react";
import TypeIt from "typeit-react";

interface TypeItComponentProps {
  children: string;
  speed?: number;
  className?: string;
}

/**
 * Types the text out like a prompt: a block cursor that stays solid while the
 * letters land, then blinks once it's done. No window or chrome around it.
 */
const TypeItComponent: React.FC<TypeItComponentProps> = ({
  children,
  speed = 50,
  className = "",
}) => {
  const reducedMotion = useReducedMotion();
  const [done, setDone] = useState(false);
  return (
    // The caller reserves the line's height (min-h) so nothing below jumps
    // while the text types out.
    <div className={className}>
      {reducedMotion ? (
        children
      ) : (
        <TypeIt
          as="span"
          options={{
            strings: [children],
            speed: speed,
            waitUntilVisible: true,
            lifeLike: true,
            cursor: false,
            afterComplete: () => setDone(true),
          }}
        />
      )}
      <span
        aria-hidden="true"
        className={`prompt-cursor ${done || reducedMotion ? "is-idle" : ""}`}
      />
    </div>
  );
};

export default TypeItComponent;
