import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { ASSET_LOAD_PATHS, CSS_EXTENSIONS, JS_EXTENSIONS, MAX_SCAN_DEPTH } from '../constants';
import { assetExtension } from '../utils';
import type { AssetFile } from '../types';

interface ScanResult {
  readonly jsFiles: readonly AssetFile[];
  readonly cssFiles: readonly AssetFile[];
  readonly dirs: readonly string[];
}

export class AssetScanner implements vscode.Disposable {
  private readonly cache = new Map<string, ScanResult>();
  private readonly watcher: vscode.FileSystemWatcher;

  constructor() {
    this.watcher = vscode.workspace.createFileSystemWatcher('**/{app,vendor,lib}/assets/**');
    const invalidate = (uri: vscode.Uri) => this.invalidateContainingRoot(uri);
    this.watcher.onDidCreate(invalidate);
    this.watcher.onDidDelete(invalidate);
    this.watcher.onDidChange(invalidate);
  }

  getFiles(workspaceRoot: string, forCss: boolean): readonly AssetFile[] {
    const result = this.getOrScan(workspaceRoot);
    return forCss ? result.cssFiles : result.jsFiles;
  }

  getDirs(workspaceRoot: string): readonly string[] {
    return this.getOrScan(workspaceRoot).dirs;
  }

  // Returns the absolute path of the first file whose logical path matches.
  // Respects ASSET_LOAD_PATHS order, mirroring Sprockets' own resolution order.
  findDefinition(workspaceRoot: string, logicalPath: string): string | undefined {
    const { jsFiles, cssFiles } = this.getOrScan(workspaceRoot);
    return [...jsFiles, ...cssFiles].find(f => f.logicalPath === logicalPath)?.absolutePath;
  }

  dispose(): void {
    this.watcher.dispose();
  }

  private getOrScan(workspaceRoot: string): ScanResult {
    const cached = this.cache.get(workspaceRoot);
    if (cached) { return cached; }

    const result = this.scan(workspaceRoot);
    this.cache.set(workspaceRoot, result);
    return result;
  }

  private scan(workspaceRoot: string): ScanResult {
    const normalizedRoot = path.resolve(workspaceRoot);
    const jsFiles: AssetFile[] = [];
    const cssFiles: AssetFile[] = [];
    const dirs: string[] = [];

    for (const loadPath of ASSET_LOAD_PATHS) {
      const absLoadPath = path.join(normalizedRoot, loadPath);

      if (!this.isContainedIn(normalizedRoot, absLoadPath)) { continue; }
      if (!fs.existsSync(absLoadPath)) { continue; }

      this.walk(absLoadPath, absLoadPath, 0, jsFiles, cssFiles, dirs);
    }

    dirs.unshift('.'); // '.' is always valid for require_tree
    return { jsFiles, cssFiles, dirs };
  }

  private walk(
    base: string,
    current: string,
    depth: number,
    jsOut: AssetFile[],
    cssOut: AssetFile[],
    dirsOut: string[],
  ): void {
    if (depth > MAX_SCAN_DEPTH) { return; }

    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      // Skip symlinks to avoid traversing outside the workspace
      if (entry.isSymbolicLink()) { continue; }

      const fullPath = path.join(current, entry.name);

      if (!this.isContainedIn(base, fullPath)) { continue; }

      if (entry.isDirectory()) {
        dirsOut.push(path.relative(base, fullPath));
        this.walk(base, fullPath, depth + 1, jsOut, cssOut, dirsOut);
      } else if (entry.isFile()) {
        const ext = assetExtension(entry.name);
        if (JS_EXTENSIONS.has(ext)) {
          jsOut.push({ logicalPath: this.toLogicalPath(base, fullPath), ext, absolutePath: fullPath });
        } else if (CSS_EXTENSIONS.has(ext)) {
          cssOut.push({ logicalPath: this.toLogicalPath(base, fullPath), ext, absolutePath: fullPath });
        }
      }
    }
  }

  // Converts an absolute path to a Sprockets logical path:
  // strips the known asset extensions and removes SCSS partial prefix.
  private toLogicalPath(base: string, fullPath: string): string {
    const relative = path.relative(base, fullPath)
      .replace(/\.(js|coffee|css|scss|less|sass)(\.erb)?$/, '');

    // Normalize to forward slashes (Sprockets requires them on all platforms)
    const parts = relative.split(path.sep);

    // Remove SCSS partial '_' prefix from the filename component only
    const lastIdx = parts.length - 1;
    parts[lastIdx] = parts[lastIdx].replace(/^_/, '');

    return parts.join('/');
  }

  // Guards against path traversal: child must be strictly inside parent.
  private isContainedIn(parent: string, child: string): boolean {
    const normalizedParent = path.resolve(parent) + path.sep;
    const normalizedChild  = path.resolve(child);
    return normalizedChild.startsWith(normalizedParent);
  }

  private invalidateContainingRoot(uri: vscode.Uri): void {
    const changedPath = path.resolve(uri.fsPath);
    for (const root of this.cache.keys()) {
      if (changedPath.startsWith(path.resolve(root) + path.sep)) {
        this.cache.delete(root);
        return;
      }
    }
  }
}
