/// <reference types="react/canary" />
import { ViewTransition, type ReactNode } from "react";

export default function TitleTransition({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <ViewTransition name={name} share="title-morph" default="none">
      {children}
    </ViewTransition>
  );
}
