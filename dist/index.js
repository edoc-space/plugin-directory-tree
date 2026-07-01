import e from "react";
import { FiFileText as t, FiFolder as n } from "react-icons/fi";
import { Fragment as r, jsx as i, jsxs as a } from "react/jsx-runtime";
//#region src/index.tsx
function o({ title: t, description: n, source: r, tree: o, items: l, defaultExpanded: u = !0, variant: d, className: m }) {
	let [_, v] = e.useState(null), [y, b] = e.useState(null), [x, S] = e.useState(!1);
	e.useEffect(() => {
		if (!r) {
			v(null), b(null), S(!1);
			return;
		}
		let e = !0;
		return S(!0), b(null), fetch(r).then((e) => {
			if (!e.ok) throw Error(`Не удалось загрузить JSON: ${e.status}`);
			return e.json();
		}).then((t) => {
			e && (v(t), S(!1));
		}).catch((t) => {
			e && (b(t instanceof Error ? t.message : "Не удалось загрузить JSON"), S(!1));
		}), () => {
			e = !1;
		};
	}, [r]);
	let C = r ? _ : o ?? l ?? [], w = g(C) ? C : null, T = t ?? h(w?.title), E = n ?? h(w?.description), D = e.useMemo(() => c(C), [C]), O = T || "Структура каталога";
	return /* @__PURE__ */ a("section", {
		className: f("directory-tree", m),
		...p(d),
		children: [/* @__PURE__ */ a("div", {
			className: "markdown-directory-tree__header",
			children: [/* @__PURE__ */ a("span", {
				className: "markdown-directory-tree__window-controls",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ i("span", {}),
					/* @__PURE__ */ i("span", {}),
					/* @__PURE__ */ i("span", {})
				]
			}), /* @__PURE__ */ i("span", {
				className: "markdown-directory-tree__title",
				children: O
			})]
		}), /* @__PURE__ */ a("div", {
			className: "markdown-directory-tree__content",
			children: [
				E ? /* @__PURE__ */ i("p", {
					className: "markdown-directory-tree__description",
					children: E
				}) : null,
				x ? /* @__PURE__ */ i("p", {
					className: "markdown-directory-tree__state",
					children: "Загрузка структуры..."
				}) : null,
				y ? /* @__PURE__ */ i("p", {
					className: "markdown-directory-tree__state markdown-directory-tree__state--error",
					children: y
				}) : null,
				!x && !y ? /* @__PURE__ */ i("div", {
					className: "markdown-directory-tree__body",
					children: D.length > 0 ? /* @__PURE__ */ i("ul", {
						className: "markdown-directory-tree__list",
						children: D.map((e) => /* @__PURE__ */ i(s, {
							node: e,
							defaultExpanded: u
						}, e.id))
					}) : /* @__PURE__ */ i("p", {
						className: "markdown-directory-tree__state",
						children: "Структура пока пустая."
					})
				}) : null
			]
		})]
	});
}
function s({ node: e, defaultExpanded: o }) {
	let c = e.children.length > 0, l = /* @__PURE__ */ a(r, { children: [
		/* @__PURE__ */ i(e.type === "directory" ? n : t, {
			className: "markdown-directory-tree__icon",
			"aria-hidden": "true"
		}),
		e.href ? /* @__PURE__ */ i("a", {
			href: e.href,
			className: "markdown-directory-tree__name",
			children: e.name
		}) : /* @__PURE__ */ i("span", {
			className: "markdown-directory-tree__name",
			children: e.name
		}),
		e.description ? /* @__PURE__ */ i("span", {
			className: "markdown-directory-tree__description-inline",
			children: e.description
		}) : null
	] });
	return c ? /* @__PURE__ */ i("li", {
		className: "markdown-directory-tree__item",
		"data-node-type": e.type,
		children: /* @__PURE__ */ a("details", {
			open: e.expanded ?? o,
			children: [/* @__PURE__ */ i("summary", {
				className: "markdown-directory-tree__row",
				children: l
			}), /* @__PURE__ */ i("ul", {
				className: "markdown-directory-tree__list",
				children: e.children.map((e) => /* @__PURE__ */ i(s, {
					node: e,
					defaultExpanded: o
				}, e.id))
			})]
		})
	}) : /* @__PURE__ */ i("li", {
		className: "markdown-directory-tree__item",
		"data-node-type": e.type,
		children: /* @__PURE__ */ i("div", {
			className: "markdown-directory-tree__row",
			children: l
		})
	});
}
function c(e) {
	if (e === null) return [];
	if (Array.isArray(e)) return u(e.map((e, t) => l(e, `${t}`)).filter(d));
	if (typeof e == "string") return [l(e, "0")].filter((e) => e !== null);
	if (!g(e)) return [];
	let t = e, n = m(t.tree) ?? m(t.items) ?? m(t.children);
	return n === null ? [l(t, "0")].filter(d) : u(n.map((e, t) => l(e, `${t}`)).filter(d));
}
function l(e, t) {
	if (typeof e == "string") return {
		id: t,
		name: e,
		type: _(e) ? "file" : "directory",
		children: []
	};
	if (!g(e)) return null;
	let n = u((m(e.children) ?? m(e.items) ?? []).map((e, n) => l(e, `${t}.${n}`)).filter(d)), r = h(e.name) || h(e.label) || h(e.title) || h(e.path) || "Без названия", i = h(e.type).toLocaleLowerCase("en-US");
	return {
		id: t,
		name: r,
		type: i === "file" ? "file" : i === "directory" || i === "folder" || n.length > 0 || !_(r) ? "directory" : "file",
		description: h(e.description) || void 0,
		href: h(e.href) || void 0,
		expanded: typeof e.expanded == "boolean" ? e.expanded : void 0,
		children: n
	};
}
function u(e) {
	return [...e].sort((e, t) => e.type === t.type ? e.name.localeCompare(t.name, "ru", {
		numeric: !0,
		sensitivity: "base"
	}) : e.type === "directory" ? -1 : 1);
}
function d(e) {
	return e !== null;
}
function f(e, t) {
	return [
		"markdown-component",
		`markdown-component--${e}`,
		t
	].filter(Boolean).join(" ");
}
function p(e) {
	return e ? { "data-variant": e } : {};
}
function m(e) {
	return Array.isArray(e) ? e : null;
}
function h(e) {
	return typeof e == "string" ? e.trim() : "";
}
function g(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function _(e) {
	return /\.[a-z0-9]+$/i.test(e);
}
//#endregion
export { o as DirectoryTree };
