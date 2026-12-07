"use client";

import { useReducedMotion } from "app/lib/use-reduced-motion";
import type React from "react";
import TypeIt from "typeit-react";

interface TypeItComponentProps {
  children: string;
  speed?: number;
  className?: string;
}

const TypeItComponent: React.FC<TypeItComponentProps> = ({
  children,
  speed = 50,
  className = "",
}) => {
  const reducedMotion = useReducedMotion();
  return (
    // The caller reserves the line's height (min-h) so nothing below jumps
    // while the text types out.
    <div className={className}>
      {reducedMotion ? (
        children
      ) : (
        <TypeIt
          options={{
            strings: [children],
            speed: speed,
            waitUntilVisible: true,
            lifeLike: true,
            cursor: false,
          }}
        />
      )}
    </div>
  );
};

export default TypeItComponent;
