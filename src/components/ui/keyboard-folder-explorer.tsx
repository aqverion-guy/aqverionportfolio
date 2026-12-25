"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronRight,
  Database,
  FileCode2,
  FileJson,
  FileText,
  Folder,
  FolderOpen,
  Image as ImageIcon,
} from "lucide-react";
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { playCodeFile, playFolder } from "../../lib/sfx";
import { cn } from "../../lib/utils";

export interface TreeNode {
  name: string;
  children?: TreeNode[];
  /** Small note shown on the right, e.g. a size, role, or status. */
  meta?: string;
}

export interface KeyboardFolderExplorerProps {
  /** Label shown in the header bar, usually the repo or folder name. */
  rootLabel?: string;
  nodes?: TreeNode[];
  /** Paths (joined with "/") of folders open at first render. */
  defaultExpanded?: string[];
  /** Path selected at first render. */
  defaultSelected?: string;
  onSelect?: (path: string, node: TreeNode) => void;
  className?: string;
}

const DEFAULT_NODES: TreeNode[] = [
  {
    name: "ai-ml",
    children: [
      { name: "python.py", meta: "Core" },
      { name: "langchain.py", meta: "LLM" },
      { name: "langgraph.py", meta: "Agents" },
    ],
  },
  {
    name: "data-engineering",
    children: [
      { name: "sql.sql", meta: "Queries" },
      { name: "pipelines.py", meta: "ETL" },
    ],
  },
  { name: "README.md", meta: "3.1 KB" },
];

interface FlatRow {
  path: string;
  node: TreeNode;
  depth: number;
  parent: string | null;
  isFolder: boolean;
  posInSet: number;
  setSize: number;
}

function flatten(
  nodes: TreeNode[],
  expanded: Set<string>,
  depth = 0,
  parent: string | null = null,
  out: FlatRow[] = [],
) {
  nodes.forEach((node, i) => {
    const path = parent ? `${parent}/${node.name}` : node.name;
    const isFolder = Array.isArray(node.children);
    out.push({
      path,
      node,
      depth,
      parent,
      isFolder,
      posInSet: i + 1,
      setSize: nodes.length,
    });
    if (isFolder && expanded.has(path)) {
      flatten(node.children!, expanded, depth + 1, path, out);
    }
  });
  return out;
}

function FileIcon({ name }: { name: string }) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const cls = "size-4 shrink-0";
  if (ext === "sql") {
    return <Database className={cn(cls, "text-[#1e6bff] dark:text-[#5aa2ff]")} aria-hidden />;
  }
  if (["py", "ts", "tsx", "js", "jsx", "css", "yml", "yaml"].includes(ext)) {
    return <FileCode2 className={cn(cls, "text-[#1e6bff] dark:text-[#5aa2ff]")} aria-hidden />;
  }
  if (ext === "json") {
    return <FileJson className={cn(cls, "text-[#d91e23] dark:text-[#ff6b72]")} aria-hidden />;
  }
  if (["png", "jpg", "svg", "webp"].includes(ext)) {
    return <ImageIcon className={cn(cls, "text-[#e62429]")} aria-hidden />;
  }
  return <FileText className={cn(cls, "text-[#58657a] dark:text-[#9299aa]")} aria-hidden />;
}

/**
 * Accessible Spider-Verse styled file explorer with full arrow-key navigation,
 * type-ahead jumping, and smooth animated folders.
 */
export function KeyboardFolderExplorer({
  rootLabel = "akash-ai-stack",
  nodes = DEFAULT_NODES,
  defaultExpanded = ["ai-ml", "data-engineering"],
  defaultSelected = "ai-ml/python.py",
  onSelect,
  className,
}: KeyboardFolderExplorerProps) {
  const reduce = useReducedMotion();
  const [expanded, setExpanded] = useState(() => new Set(defaultExpanded));
  const [selected, setSelected] = useState(defaultSelected);
  const [focused, setFocused] = useState(defaultSelected);
  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  const typeahead = useRef({ text: "", at: 0 });

  const rows = useMemo(() => flatten(nodes, expanded), [nodes, expanded]);
  const activePath = rows.some((r) => r.path === focused)
    ? focused
    : rows[0]?.path;

  const focusPath = useCallback((path: string) => {
    setFocused(path);
    itemRefs.current.get(path)?.focus();
  }, []);

  const toggle = (path: string, open?: boolean) =>
    setExpanded((cur) => {
      const next = new Set(cur);
      const shouldOpen = open ?? !next.has(path);
      if (shouldOpen) next.add(path);
      else next.delete(path);
      playFolder(shouldOpen);
      return next;
    });

  const choose = (row: FlatRow) => {
    setSelected(row.path);
    setFocused(row.path);
    if (row.isFolder) toggle(row.path);
    else playCodeFile();
    onSelect?.(row.path, row.node);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const idx = rows.findIndex((r) => r.path === activePath);
    const row = rows[idx];
    if (!row) return;
    const go = (i: number) => {
      const r = rows[Math.max(0, Math.min(rows.length - 1, i))];
      if (r) focusPath(r.path);
    };
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        go(idx + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        go(idx - 1);
        break;
      case "Home":
        e.preventDefault();
        go(0);
        break;
      case "End":
        e.preventDefault();
        go(rows.length - 1);
        break;
      case "ArrowRight":
        e.preventDefault();
        if (row.isFolder && !expanded.has(row.path)) toggle(row.path, true);
        else if (row.isFolder) go(idx + 1);
        break;
      case "ArrowLeft":
        e.preventDefault();
        if (row.isFolder && expanded.has(row.path)) toggle(row.path, false);
        else if (row.parent) focusPath(row.parent);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(row);
        break;
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const now = e.timeStamp;
          const t = typeahead.current;
          t.text =
            now - t.at > 600
              ? e.key.toLowerCase()
              : t.text + e.key.toLowerCase();
          t.at = now;
          const ordered = [...rows.slice(idx + 1), ...rows.slice(0, idx + 1)];
          const hit = ordered.find((r) =>
            r.node.name.toLowerCase().startsWith(t.text),
          );
          if (hit) focusPath(hit.path);
        }
    }
  };

  const crumbs = selected.split("/");

  return (
    <div
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-2xl border border-black/[0.1] bg-white font-mono-tech text-[#0c1220] shadow-xs dark:border-white/[0.1] dark:bg-[#10131d] dark:text-[#f5f7ff] dark:shadow-none",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-black/[0.08] bg-[#f4f6fb] px-4 py-3 dark:border-white/[0.08] dark:bg-[#0c101b]">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-[#e62429]/85" />
          <span className="size-2.5 rounded-full bg-black/20 dark:bg-[#f5f7ff]/25" />
          <span className="size-2.5 rounded-full bg-[#1e6bff]/85" />
        </span>
        <span className="ml-2 truncate text-xs font-medium text-[#334155] dark:text-[#c5cbe0]">
          {rootLabel}
        </span>
        <span className="ml-auto shrink-0 rounded border border-black/[0.1] bg-white px-2 py-0.5 text-[10px] tabular-nums text-[#58657a] dark:border-white/[0.1] dark:bg-[#07090f] dark:text-[#9299aa]">
          {rows.length} visible
        </span>
      </div>

      <ul
        role="tree"
        data-lenis-prevent
        aria-label={`${rootLabel} files`}
        onKeyDown={onKeyDown}
        className="flex-1 max-h-[430px] overflow-y-auto p-2.5 text-[13px] [scrollbar-color:#c1cad9_transparent] dark:[scrollbar-color:#2c3550_transparent] [scrollbar-width:thin]"
      >
        <AnimatePresence initial={false}>
          {rows.map((row) => {
            const isSelected = row.path === selected;
            const isOpen = row.isFolder && expanded.has(row.path);
            return (
              <motion.li
                key={row.path}
                ref={(el) => {
                  if (el) itemRefs.current.set(row.path, el);
                  else itemRefs.current.delete(row.path);
                }}
                role="treeitem"
                data-sfx-custom
                aria-level={row.depth + 1}
                aria-posinset={row.posInSet}
                aria-setsize={row.setSize}
                aria-selected={isSelected}
                aria-expanded={row.isFolder ? isOpen : undefined}
                tabIndex={row.path === activePath ? 0 : -1}
                onClick={() => choose(row)}
                onFocus={() => setFocused(row.path)}
                initial={reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#1e6bff]"
              >
                <div
                  className={cn(
                    "relative flex cursor-pointer items-center gap-2 rounded-lg py-2 pr-2.5 transition-colors",
                    isSelected
                      ? "bg-[#e62429]/10 text-[#0c1220] dark:bg-[#e62429]/12 dark:text-[#f5f7ff]"
                      : "text-[#58657a] hover:bg-black/[0.04] hover:text-[#0c1220] dark:text-[#9299aa] dark:hover:bg-white/[0.04] dark:hover:text-[#f5f7ff]",
                  )}
                  style={{ paddingLeft: 10 + row.depth * 18 }}
                >
                  {Array.from({ length: row.depth }, (_, d) => (
                    <span
                      key={d}
                      aria-hidden
                      className="absolute top-0 bottom-0 w-px bg-black/[0.08] dark:bg-white/[0.08]"
                      style={{ left: 18 + d * 18 }}
                    />
                  ))}
                  {row.isFolder ? (
                    <>
                      <ChevronRight
                        className={cn(
                          "size-3.5 shrink-0 text-[#58657a] transition-transform duration-200 dark:text-[#9299aa]",
                          isOpen && "rotate-90 text-[#0c1220] dark:text-[#f5f7ff]",
                        )}
                        aria-hidden
                      />
                      {isOpen ? (
                        <FolderOpen
                          className="size-4 shrink-0 text-[#e62429]"
                          aria-hidden
                        />
                      ) : (
                        <Folder
                          className="size-4 shrink-0 text-[#1e6bff]"
                          aria-hidden
                        />
                      )}
                    </>
                  ) : (
                    <>
                      <span className="w-3.5 shrink-0" aria-hidden />
                      <FileIcon name={row.node.name} />
                    </>
                  )}
                  <span
                    className={cn(
                      "truncate",
                      isSelected && "font-semibold text-[#0c1220] dark:text-[#f5f7ff]",
                    )}
                  >
                    {row.node.name}
                  </span>
                  {row.node.meta && (
                    <span
                      className={cn(
                        "ml-auto shrink-0 pl-3 text-[10px] tracking-[0.06em] uppercase",
                        isSelected
                          ? "text-[#d91e23] dark:text-[#ff6b72]"
                          : "text-[#64748b] dark:text-[#69738c]",
                      )}
                    >
                      {row.node.meta}
                    </span>
                  )}
                  {isSelected && (
                    <motion.span
                      layoutId="kfe-selected"
                      aria-hidden
                      className="absolute top-1.5 bottom-1.5 left-0 w-[2.5px] rounded-full bg-[#e62429]"
                      transition={
                        reduce
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 500, damping: 40 }
                      }
                    />
                  )}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-black/[0.08] bg-[#f4f6fb] px-4 py-2.5 text-[11px] text-[#58657a] dark:border-white/[0.08] dark:bg-[#0c101b] dark:text-[#9299aa]">
        <nav
          aria-label="Selected path"
          className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden"
        >
          {crumbs.map((c, i) => (
            <span key={i} className="flex min-w-0 items-center gap-1">
              {i > 0 && (
                <ChevronRight
                  className="size-3 shrink-0 text-[#8a97ab] dark:text-[#5a637a]"
                  aria-hidden
                />
              )}
              <span
                className={cn(
                  "truncate",
                  i === crumbs.length - 1 && "text-[#0c1220] dark:text-[#f5f7ff] font-medium",
                )}
              >
                {c}
              </span>
            </span>
          ))}
        </nav>
        <span className="hidden shrink-0 gap-1 sm:flex">
          <kbd className="rounded border border-black/[0.12] bg-white px-1.5 py-0.5 text-[10px] text-[#334155] dark:border-white/[0.12] dark:bg-[#07090f] dark:text-[#c5cbe0]">
            ↑↓
          </kbd>
          <kbd className="rounded border border-black/[0.12] bg-white px-1.5 py-0.5 text-[10px] text-[#334155] dark:border-white/[0.12] dark:bg-[#07090f] dark:text-[#c5cbe0]">
            ←→
          </kbd>
        </span>
      </div>
    </div>
  );
}

export default KeyboardFolderExplorer;
