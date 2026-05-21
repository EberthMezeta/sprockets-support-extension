import * as vscode from 'vscode';
import { AssetScanner } from './sprockets/assetScanner';
import { SprocketsCompletionProvider } from './sprockets/completionProvider';
import { SprocketsDefinitionProvider } from './sprockets/definitionProvider';
import { SprocketsHoverProvider } from './sprockets/hoverProvider';
import { CSS_SELECTORS, JS_SELECTORS } from './constants';

export function activate(context: vscode.ExtensionContext): void {
  const scanner      = new AssetScanner();
  const allSelectors = [...JS_SELECTORS, ...CSS_SELECTORS];

  context.subscriptions.push(
    scanner,
    vscode.languages.registerCompletionItemProvider(
      allSelectors,
      new SprocketsCompletionProvider(scanner),
      '/', '=', ' ',
    ),
    vscode.languages.registerHoverProvider(
      allSelectors,
      new SprocketsHoverProvider(),
    ),
    vscode.languages.registerDefinitionProvider(
      allSelectors,
      new SprocketsDefinitionProvider(scanner),
    ),
  );
}

export function deactivate(): void {}
