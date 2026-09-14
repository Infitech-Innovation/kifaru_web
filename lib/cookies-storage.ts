import type { StateStorage } from "zustand/middleware";

const cookieOptions = "path=/; SameSite=Lax";

export const cookieStorage: StateStorage = {
	getItem: (name) => {
		const value = document.cookie
			.split("; ")
			.find((cookie) => cookie.startsWith(`${name}=`))
			?.slice(name.length + 1);

		return value ? decodeURIComponent(value) : null;
	},
	setItem: (name, value) => {
		document.cookie = `${name}=${encodeURIComponent(value)}; ${cookieOptions}`;
	},
	removeItem: (name) => {
		document.cookie = `${name}=; ${cookieOptions}; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
	},
};
