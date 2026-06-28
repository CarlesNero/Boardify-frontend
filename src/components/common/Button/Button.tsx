import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib";

import styles from "./Button.module.scss";

type ButtonSize = "xs" | "sm" | "md" | "lg";
type ButtonForm = "rounded" | "pill" | "circle";
type FontWeight = "font-xs" | "font-sm" | "font-md" | "font-lg";
type ButtonTheme =
  | "primary"
  | "secondary"
  | "tertiary"
  | "outline"
  | "ghost"
  | "active";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  className?: string;
  size?: ButtonSize;
  fontWeight?: FontWeight;
  form?: ButtonForm;
  theme?: ButtonTheme;
  disabled?: boolean;
  fullWidth?: boolean;
  isLoading?: boolean;
}

export const Button = (props: ButtonProps) => {
  const {
    children,
    className,
    size = "sm",
    fontWeight = "font-sm",
    theme = "active",
    form = "rounded",
    disabled = false,
    fullWidth = false,
    isLoading = false,
    ...rest
  } = props;
  return (
    <button
      {...rest}
      disabled={disabled}
      className={cn(
        styles.button,
        className,
        styles[size],
        styles[form],
        styles[fontWeight],
        styles[theme],
        {
          [styles.disabled]: disabled,
          [styles.fullWidth]: fullWidth,
          [styles.isLoading]: isLoading,
        },
      )}
    >
      {children}
    </button>
  );
};
