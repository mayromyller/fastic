export const WELCOME_ROUTE = "/welcome";

export function welcomeRedirect(userName: string | null): typeof WELCOME_ROUTE | null {
  return userName ? null : WELCOME_ROUTE;
}
