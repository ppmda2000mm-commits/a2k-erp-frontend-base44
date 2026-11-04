export function RequiredMark() {
  return (
    <span className="co-required-mark" aria-hidden="true">
      {" "}
      *
    </span>
  );
}
export function RequiredNote() {
  return (
    <p className="co-required-note">
      <span className="co-required-mark">*</span> Required fields
    </p>
  );
}
export function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} className="co-field-error">
      {message}
    </p>
  ) : null;
}
