"use client";

import { Icon as IconifyIcon } from "@iconify/react";
import type { IconifyIconProps } from "@iconify/react";

interface Props
  extends Omit<IconifyIconProps, "icon" | "width" | "height" | "onLoad"> {
  name: string; // "coleccion:nombre", ej: "lucide:piggy-bank" o "fa-solid:wallet"
  size?: number | string;
  className?: string;
  onClick?: () => void;
}

export function Icon({
  name,
  size = 24,
  className = "",
  onClick,
  ...rest
}: Props) {
  return (
    <IconifyIcon
      icon={name}
      width={size}
      height={size}
      className={`inline-block align-middle ${className}`}
      onClick={onClick}
      {...rest}
    />
  );
}
