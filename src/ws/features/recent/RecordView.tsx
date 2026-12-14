"use client";

import { useEffect } from "react";
import { recordView } from "./store";

export function RecordView({ id }: { id: string }) {
  useEffect(() => recordView(id), [id]);
  return null;
}
