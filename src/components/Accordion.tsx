import { useState, ReactNode } from "react";

interface AccordionItemProps {
  title: string;
  children: ReactNode;
  className?: string; // optional className
}

export const AccordionItem = ({
  title,
  children,
  className,
}: AccordionItemProps) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border-b dark:border-gray-700 ${className || ""}`}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex justify-between items-center py-3 px-4 text-left font-medium text-gray-800 dark:text-gray-200"
      >
        {title}
        <span>{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div className="px-4 pb-4 text-gray-600 dark:text-gray-300">
          {children}
        </div>
      )}
    </div>
  );
};

interface AccordionProps {
  children: ReactNode;
  className?: string;
}

export const Accordion = ({ children, className = "" }: AccordionProps) => {
  return (
    <div
      className={`rounded-lg shadow-md bg-white/40 dark:bg-gray-900/40 backdrop-blur ${className}`}
    >
      {children}
    </div>
  );
};
