import * as React from "react";
import { Slot } from "@radix-ui/react-slot";

import { cn } from "@/lib/utils";
import {
  boxStyle,
  buttonSpec,
  type ButtonSize,
  type ButtonType,
} from "@/design/specs";

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  variant?: ButtonType;
  size?: ButtonSize;
  asChild?: boolean;
  htmlType?: "button" | "submit" | "reset";
  /** Forces a visual state. Used by the kit page to show every variant. */
  forceState?: "default" | "hover" | "pressed" | "disabled";
}

/**
 * Every dimension, radius, gradient and type setting comes from the measured
 * Figma specification rather than from a guess. Hover and pressed states swap
 * to their own measured spec on interaction.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className, variant = "primary", size = "medium", asChild,
      htmlType = "button", forceState, disabled, children, ...props
    },
    ref,
  ) => {
    const [hover, setHover] = React.useState(false);
    const [pressed, setPressed] = React.useState(false);

    const state =
      forceState ??
      (disabled ? "disabled" : pressed ? "pressed" : hover ? "hover" : "default");

    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : htmlType}
        disabled={disabled}
        style={boxStyle(buttonSpec(variant, size, state))}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => { setHover(false); setPressed(false); }}
        onMouseDown={() => setPressed(true)}
        onMouseUp={() => setPressed(false)}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap font-sans",
          "transition-[background,color,box-shadow] duration-150",
          "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          disabled && "cursor-not-allowed",
          className,
        )}
        {...props}
      >
        {children}
      </Comp>
    );
  },
);
Button.displayName = "Button";
