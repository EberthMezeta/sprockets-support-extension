import * as vscode from 'vscode';
import { SORT_RANK } from '../constants';
import { isCssAsset } from '../utils';
import { CSS_DIRECTIVES, JS_DIRECTIVES } from './directives';
import type { AssetScanner } from './assetScanner';
import type { AssetFile, DirectiveDefinition } from '../types';

// Maps Sprockets asset extensions to VS Code completion icons
const EXT_KIND: Readonly<Record<string, vscode.CompletionItemKind>> = {
  '.js':         vscode.CompletionItemKind.Module,
  '.jsx':        vscode.CompletionItemKind.Module,
  '.mjs':        vscode.CompletionItemKind.Module,
  '.coffee':     vscode.CompletionItemKind.Module,
  '.js.erb':     vscode.CompletionItemKind.Module,
  '.coffee.erb': vscode.CompletionItemKind.Module,
  '.css':        vscode.CompletionItemKind.Color,
  '.scss':       vscode.CompletionItemKind.Color,
  '.sass':       vscode.CompletionItemKind.Color,
  '.less':       vscode.CompletionItemKind.Color,
  '.css.erb':    vscode.CompletionItemKind.Color,
};

// Triggers directive suggestions when the line is empty or contains only a partial directive prefix
const DIRECTIVE_TRIGGER_RE = /^\s*(?:\/\/=?\s*|\/\*=?\s*|\*=?\s*)?$/;

// Matches `//= require foo`, `*= depend_on bar`, etc. — captures the typed path fragment
const FILE_REQUIRE_RE = /^\s*(?:\/\/=|\/\*=|\*=)\s*(?:require|depend_on|depend_on_asset|stub|link)\s+(.*)$/;

// Matches `//= require_tree .` — captures the typed directory fragment
const TREE_REQUIRE_RE = /^\s*(?:\/\/=|\/\*=|\*=)\s*(?:require_tree|link_tree)\s+(.*)$/;

export class SprocketsCompletionProvider implements vscode.CompletionItemProvider {
  constructor(private readonly scanner: AssetScanner) {}

  provideCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
  ): vscode.CompletionItem[] {
    const linePrefix = document.lineAt(position).text.slice(0, position.character);
    const forCss     = isCssAsset(document.fileName);
    const root       = vscode.workspace.getWorkspaceFolder(document.uri)?.uri.fsPath;

    return [
      ...this.buildDirectiveItems(linePrefix, forCss),
      ...(root ? this.buildFileItems(linePrefix, forCss, root, document.uri.fsPath) : []),
      ...(root ? this.buildDirItems(linePrefix, root) : []),
    ];
  }

  private buildDirectiveItems(linePrefix: string, forCss: boolean): vscode.CompletionItem[] {
    if (!DIRECTIVE_TRIGGER_RE.test(linePrefix)) { return []; }
    return (forCss ? CSS_DIRECTIVES : JS_DIRECTIVES).map(d => this.toKeywordItem(d));
  }

  private buildFileItems(
    linePrefix: string,
    forCss: boolean,
    root: string,
    currentFilePath: string,
  ): vscode.CompletionItem[] {
    const match = FILE_REQUIRE_RE.exec(linePrefix);
    if (!match) { return []; }

    const typed = match[1];
    return this.scanner
      .getFiles(root, forCss)
      .filter(f => f.absolutePath !== currentFilePath)
      .filter(f => !typed || f.logicalPath.startsWith(typed))
      .map(f => this.toFileItem(f));
  }

  private buildDirItems(linePrefix: string, root: string): vscode.CompletionItem[] {
    const match = TREE_REQUIRE_RE.exec(linePrefix);
    if (!match) { return []; }

    const typed = match[1];
    return this.scanner
      .getDirs(root)
      .filter(d => !typed || d.startsWith(typed))
      .map(d => {
        const item = new vscode.CompletionItem(
          { label: d, description: 'directory' },
          vscode.CompletionItemKind.Folder,
        );
        item.sortText   = SORT_RANK.DIR + d;
        item.insertText = d;
        return item;
      });
  }

  private toFileItem(file: AssetFile): vscode.CompletionItem {
    const kind = EXT_KIND[file.ext] ?? vscode.CompletionItemKind.File;
    const item = new vscode.CompletionItem(
      { label: file.logicalPath, description: file.ext },
      kind,
    );
    item.sortText   = SORT_RANK.FILE + file.logicalPath;
    item.insertText = file.logicalPath;
    return item;
  }

  private toKeywordItem(def: DirectiveDefinition): vscode.CompletionItem {
    const item = new vscode.CompletionItem(def.label, vscode.CompletionItemKind.Keyword);
    item.detail     = def.detail;
    item.insertText = def.insertText;
    item.sortText   = SORT_RANK.DIRECTIVE + def.label;
    return item;
  }
}
