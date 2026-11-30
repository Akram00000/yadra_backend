import { useCallback, useEffect, useState } from "react";

const TOKEN = "yadra.dashboard.token";
let memoryToken = null;

export const tokenStore = {
	get() {
		try {
			// An admin who signed in on the public site (same origin) is signed in here too.
			const shared = localStorage.getItem("yadra.kind") === "user" ? localStorage.getItem("yadra.token") : null;
			return localStorage.getItem(TOKEN) ?? shared;
		} catch {
			return memoryToken;
		}
	},
	set(token) {
		memoryToken = token;
		try {
			if (token) localStorage.setItem(TOKEN, token);
			else {
				localStorage.removeItem(TOKEN);
				// Signing out here also signs the shared public-site session out.
				if (localStorage.getItem("yadra.kind") === "user") {
					localStorage.removeItem("yadra.token");
					localStorage.removeItem("yadra.kind");
				}
			}
		} catch {
			/* storage blocked: keep the in-memory token */
		}
	},
};

export class ApiError extends Error {
	constructor(message, status, details) {
		super(message);
		this.status = status;
		this.details = details;
	}
}

/** Calls the Yadra API (same origin; proxied to Flask by Vite in development). */
export async function api(path, { method, body } = {}) {
	const headers = { "Content-Type": "application/json" };
	const token = tokenStore.get();
	if (token) headers.Authorization = `Bearer ${token}`;
	const res = await fetch(`/api${path}`, {
		method: method ?? (body ? "POST" : "GET"),
		headers,
		body: body ? JSON.stringify(body) : undefined,
	});
	const data = await res.json().catch(() => ({}));
	if (res.status === 401 && token) {
		tokenStore.set(null);
		if (!window.location.pathname.endsWith("/login")) window.location.assign(`${import.meta.env.BASE_URL}login`);
	}
	if (!res.ok) throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status, data.details);
	return data;
}

// Several widgets read the same endpoint; share one request per path until something changes.
const cache = new Map();
const listeners = new Set();

export function invalidate() {
	cache.clear();
	listeners.forEach((fn) => fn());
}

export function useApi(path) {
	const [state, setState] = useState({ data: null, error: null, loading: true });
	const [version, setVersion] = useState(0);

	useEffect(() => {
		const bump = () => setVersion((v) => v + 1);
		listeners.add(bump);
		return () => listeners.delete(bump);
	}, []);

	useEffect(() => {
		let alive = true;
		if (!cache.has(path)) cache.set(path, api(path));
		setState((s) => ({ ...s, loading: true }));
		cache
			.get(path)
			.then((data) => alive && setState({ data, error: null, loading: false }))
			.catch((error) => {
				cache.delete(path);
				if (alive) setState({ data: null, error, loading: false });
			});
		return () => {
			alive = false;
		};
	}, [path, version]);

	const reload = useCallback(() => invalidate(), []);
	return { ...state, reload };
}

export const PUBLIC_SITE = "/";
export const fmt = (n) => (n == null ? "–" : Number(n).toLocaleString());
export const monthLabel = (ym) =>
	new Date(`${ym}-01T00:00:00`).toLocaleDateString(undefined, { month: "short", year: "2-digit" });
