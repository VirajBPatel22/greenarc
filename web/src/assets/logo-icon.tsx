import type { SVGProps } from 'react';

/**
 * The GreenArc mark, from `design/brand/greenarc-mark.svg`.
 *
 * Geometry is the vector master from `design/brand/greenarc-mark.svg`, and the
 * no-wordmark rule stands — "GreenArc" is set in the interface typeface beside
 * it. The colour, though, is deliberately NOT the brand blue: on this warm
 * paper-and-sage surface the blue was the only cool thing on the page and read
 * as a foreign object. It inherits `currentColor` instead, so the mark sits in
 * the same green as the buttons it appears beside. This departs from
 * design/brand/README.md ("do not re-colour") on an explicit call.
 *
 * The artwork is 42×37, so a square box letterboxes it rather than distorting.
 */
export default function LogoIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 42 37"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M12.6433 23.8419C13.0386 23.9777 13.4767 23.8785 13.7748 23.5855L28.7629 8.856C29.4228 8.20751 29.0389 7.08368 28.1202 6.97436L20.4254 6.0587C20.1119 6.0214 19.7974 6.12026 19.5617 6.33025L6.84696 17.6543C6.71383 17.7728 6.55393 17.8574 6.38097 17.9006L3.61129 18.593C2.54613 18.8593 2.48196 20.3489 3.52026 20.7058L12.6433 23.8419Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="0.275702"
      />
      <path
        d="M19.9674 30.364C20.3346 30.4487 20.7196 30.3401 20.9884 30.076L35.9938 15.3295C36.6601 14.6746 36.2613 13.5397 35.3318 13.4457L27.9222 12.6962C27.5958 12.6632 27.2717 12.7772 27.0378 13.0073L14.7375 25.1092C14.6041 25.2405 14.4395 25.3356 14.2592 25.3857L11.2408 26.2241C10.139 26.5302 10.1738 28.1042 11.288 28.3613L19.9674 30.364Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="0.275702"
      />
    </svg>
  );
}
