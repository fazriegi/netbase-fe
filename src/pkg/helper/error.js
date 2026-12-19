/**
 * Handle API errors for Ant Design forms.
 * Maps 422 validation errors ({ field, message }) directly onto form fields.
 * Falls back to message.error() for non-validation errors.
 */
export function handleFormError(err, form, message) {
  const apiErrors = err?.response?.data?.data?.errors;

  if (
    err?.response?.status === 422 &&
    Array.isArray(apiErrors) &&
    apiErrors.length > 0 &&
    form
  ) {
    const fieldErrors = apiErrors
      .filter((item) => item?.field && item?.message)
      .map((item) => ({
        name: String(item.field).split("."),
        errors: [item.message],
      }));

    if (fieldErrors.length > 0) {
      form.setFields(fieldErrors);
      form.scrollToField(fieldErrors[0].name, { block: "center" });
      return;
    }
  }

  const fallback =
    err?.response?.data?.message ||
    err?.message ||
    "Something went wrong. Please try again.";

  message?.error(fallback);
}
