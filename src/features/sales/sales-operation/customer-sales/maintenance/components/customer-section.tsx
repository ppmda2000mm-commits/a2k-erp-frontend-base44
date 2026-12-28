import { createContext, useContext, useId, useState, type ReactNode } from "react";

const DisabledFieldsContext = createContext(false);

export function CustomerFieldsProvider({
  disabled,
  children,
}: {
  disabled: boolean;
  children: ReactNode;
}) {
  return <DisabledFieldsContext value={disabled}>{children}</DisabledFieldsContext>;
}

export function CustomerFields({ children }: { children: ReactNode }) {
  const disabled = useContext(DisabledFieldsContext);
  return (
    <fieldset className="cm-fields" disabled={disabled}>
      {children}
    </fieldset>
  );
}

export function CustomerSection({ title, children }: { title: string; children: ReactNode }) {
  const [expanded, setExpanded] = useState(true);
  const contentId = useId();

  return (
    <section className="cm-section">
      <h3>
        <button
          type="button"
          className="cm-section-toggle"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={() => setExpanded((value) => !value)}
        >
          <span aria-hidden="true">{expanded ? "▼" : "▶"}</span>
          {title}
        </button>
      </h3>
      {/* Hide without unmounting so fields, validation and lookups stay intact. */}
      <div id={contentId} hidden={!expanded} className="cm-section-content">
        <CustomerFields>{children}</CustomerFields>
      </div>
    </section>
  );
}
