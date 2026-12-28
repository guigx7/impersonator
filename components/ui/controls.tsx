"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { sfx } from "@/lib/sfx";

export function Switch({ checked, onChange, title, detail }: { checked: boolean; onChange: (checked: boolean) => void; title: string; detail: string }) {
  return (
    <label className="switch-row">
      <span><strong>{title}</strong><small>{detail}</small></span>
      <input type="checkbox" role="switch" checked={checked} onChange={(event) => { onChange(event.target.checked); sfx.tap(); }} />
    </label>
  );
}

export function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (value: number) => void; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label="Diminuir" disabled={value <= min} onClick={() => { onChange(value - 1); sfx.drop(); }}><Minus size={20} strokeWidth={3} /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label="Aumentar" disabled={value >= max} onClick={() => { onChange(value + 1); sfx.pop(); }}><Plus size={20} strokeWidth={3} /></button>
    </div>
  );
}

export function Choices<T extends string | number>({ name, legend, value, options, onChange }: {
  name: string;
  legend: string;
  value: T;
  options: { value: T; label: string; detail?: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className={`choices ${options.some((option) => option.detail) ? "choices-detailed" : ""}`}>
      <legend>{legend}</legend>
      <div>
        {options.map((option) => (
          <label key={option.value}>
            <input type="radio" name={name} checked={option.value === value} onChange={() => { onChange(option.value); sfx.tap(); }} />
            <span><strong>{option.label}</strong>{option.detail ? <small>{option.detail}</small> : null}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    if (!open && ref.current?.open) ref.current.close();
  }, [open]);
  return (
    <dialog ref={ref} className="dialog" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      {open ? <div className="dialog-body"><h2>{title}</h2>{children}</div> : null}
    </dialog>
  );
}
