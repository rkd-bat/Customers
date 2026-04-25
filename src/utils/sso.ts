const DEFAULT_LOCAL_SSO_PORTAL_URL = "http://localhost:5173/Login";

export const getSsoPortalUrl = (): string => {
	const configuredUrl = import.meta.env.VITE_SSO_PORTAL_URL as string | undefined;
	return configuredUrl?.trim() || DEFAULT_LOCAL_SSO_PORTAL_URL;
};

export const redirectToSsoPortal = (): void => {
	window.location.replace(getSsoPortalUrl());
};
