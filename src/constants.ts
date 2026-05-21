export const ASSET_LOAD_PATHS = [
  'app/assets/javascripts',
  'app/assets/stylesheets',
  'app/assets/images',
  'vendor/assets/javascripts',
  'vendor/assets/stylesheets',
  'lib/assets/javascripts',
  'lib/assets/stylesheets',
] as const;

export const JS_EXTENSIONS  = new Set(['.js', '.coffee', '.js.erb', '.coffee.erb', '.jsx']);
export const CSS_EXTENSIONS = new Set(['.css', '.scss', '.less', '.sass', '.css.erb']);

// Files/dirs deeper than this level are ignored during asset scanning
export const MAX_SCAN_DEPTH = 15;

// Single-character prefixes that control VS Code completion sort order (lower = higher priority)
export const SORT_RANK = { DIRECTIVE: '0', FILE: '1', DIR: '2' } as const;

export const JS_SELECTORS = [
  { scheme: 'file', language: 'javascript',   pattern: '**/assets/**/*.js'     },
  { scheme: 'file', language: 'javascript',   pattern: '**/assets/**/*.js.erb' },
  { scheme: 'file', language: 'coffeescript', pattern: '**/assets/**/*.coffee' },
] as const;

export const CSS_SELECTORS = [
  { scheme: 'file', language: 'css',  pattern: '**/assets/**/*.css'     },
  { scheme: 'file', language: 'scss', pattern: '**/assets/**/*.scss'    },
  { scheme: 'file', language: 'less', pattern: '**/assets/**/*.less'    },
  { scheme: 'file', language: 'css',  pattern: '**/assets/**/*.css.erb' },
] as const;
