/** Host-dependent actions stay in the ERP application; the prototype only reports that. */
export function hostOnlyNotice(action: string) {
  return `${action} is handled by the A2000 ERP host application and is unavailable in this standalone preview.`;
}
