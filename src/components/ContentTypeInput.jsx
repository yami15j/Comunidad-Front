import React, { useId } from "react";

const builtins = [
  { value: "course", label: "Curso" },
  { value: "masterclass", label: "Masterclass" },
  { value: "workshop", label: "Taller" },
];

export function ContentTypeInput({ value, onChange, courses = [] }) {
  const id = useId();
  const displayed = builtins.find(item => item.value === value)?.label ?? value ?? "";
  const custom = [...new Set(courses.map(course => course.contentType || course.content_type).filter(type => type && !builtins.some(item => item.value.toLocaleLowerCase() === type.toLocaleLowerCase())))].sort((a, b) => a.localeCompare(b, "es"));
  return <><input required maxLength={80} list={id} value={displayed} placeholder="Ej.: Curso, diplomado o seminario" onChange={event => { const typed = event.target.value; const builtin = builtins.find(item => item.label.toLocaleLowerCase() === typed.toLocaleLowerCase()); onChange(builtin?.value || typed); }} /><datalist id={id}>{builtins.map(item => <option key={item.value} value={item.label} />)}{custom.map(type => <option key={type} value={type} />)}</datalist></>;
}
