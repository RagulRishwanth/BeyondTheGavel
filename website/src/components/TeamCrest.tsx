import React from "react";
import { TeamLogo } from "./TeamLogo";

/**
 * Compatibility wrapper so all existing TeamCrest usages render the official TeamLogo mark cleanly.
 */
export function TeamCrest({
  code,
  size = "md",
}: {
  code: string;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  return <TeamLogo code={code} size={size} />;
}
