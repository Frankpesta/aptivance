/**
 * Loads the page from scratch, on purpose. After signing in or out this clears every
 * cached query, so nobody ever sees what the last person was looking at.
 */
export function fullPageLoad(path: string): void {
  window.location.assign(path);
}
