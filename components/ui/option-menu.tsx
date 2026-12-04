"use client";

import { Button, Dropdown, Label } from "@heroui/react";
import { ChevronDown } from "lucide-react";

interface Props<T extends string | number> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

export function OptionMenu<T extends string | number>({ label, value, options, onChange }: Props<T>) {
  const current = options.find((o) => o.value === value)?.label ?? String(value);
  return (
    <Dropdown>
      <Button size="sm" variant="secondary" aria-label={`${label}: ${current}`}>
        {current} <ChevronDown className="size-3.5" aria-hidden />
      </Button>
      <Dropdown.Popover>
        <Dropdown.Menu
          aria-label={label}
          onAction={(key) => {
            const option = options.find((o) => String(o.value) === String(key));
            if (option) onChange(option.value);
          }}
        >
          {options.map((option) => (
            <Dropdown.Item key={option.value} id={String(option.value)} textValue={option.label}>
              <Label className={option.value === value ? "font-semibold text-accent" : undefined}>{option.label}</Label>
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
