import type { LabelHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/utils";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {}

const Label = ({
  className,
  ref,
  ...props
}: LabelProps & { ref?: Ref<HTMLLabelElement> }) => (
  // biome-ignore lint/a11y/noLabelWithoutControl: this is a reusable primitive; every consumer associates it with a control via `htmlFor` or by wrapping the input.
  <label
    className={cn(
      "text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
      className
    )}
    ref={ref}
    {...props}
  />
);
Label.displayName = "Label";

export { Label };
