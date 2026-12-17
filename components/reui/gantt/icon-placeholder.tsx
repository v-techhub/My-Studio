"use client";

import * as React from "react";
import {
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GripVerticalIcon,
  MinusIcon,
  PlusIcon,
  RepeatIcon,
} from "lucide-react";

const LUCIDE_ICONS: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GripVerticalIcon,
  MinusIcon,
  PlusIcon,
  RepeatIcon,
};

export interface IconPlaceholderProps extends React.SVGProps<SVGSVGElement> {
  lucide: string;
  tabler?: string;
  hugeicons?: string;
  phosphor?: string;
  remixicon?: string;
}

export function IconPlaceholder({
  lucide,
  tabler: _tabler,
  hugeicons: _hugeicons,
  phosphor: _phosphor,
  remixicon: _remixicon,
  ...props
}: IconPlaceholderProps) {
  const Icon = LUCIDE_ICONS[lucide];
  if (!Icon) return null;
  return <Icon {...props} />;
}
