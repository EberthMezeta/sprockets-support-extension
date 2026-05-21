import * as path from 'path';
import { CSS_EXTENSIONS, JS_EXTENSIONS } from './constants';

// path.extname only returns the last extension, so 'foo.js.erb' → '.erb'.
// This function returns the full compound extension used by Sprockets.
export function assetExtension(fileName: string): string {
  const base = path.basename(fileName);
  if (base.endsWith('.js.erb'))     { return '.js.erb'; }
  if (base.endsWith('.coffee.erb')) { return '.coffee.erb'; }
  if (base.endsWith('.css.erb'))    { return '.css.erb'; }
  return path.extname(base);
}

export function isCssAsset(fileName: string): boolean {
  return CSS_EXTENSIONS.has(assetExtension(fileName));
}

export function isJsAsset(fileName: string): boolean {
  return JS_EXTENSIONS.has(assetExtension(fileName));
}
