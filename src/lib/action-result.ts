// What every Server Action returns. `error` is already translated for the person who sent the form.
export type ActionResult = { ok: true } | { ok: false; error: string }
