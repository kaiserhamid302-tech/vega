import fs from 'node:fs';
import path from 'node:path';

const ts = require('typescript') as typeof import('typescript');
const appRoot = path.resolve(__dirname, '..');
const visibleAttributeNames = new Set([
  'accessibilityHint',
  'accessibilityLabel',
  'buttonText',
  'description',
  'emptyText',
  'hint',
  'label',
  'message',
  'placeholder',
  'subtitle',
  'text',
  'title',
]);

const listSourceFiles = (directory: string): string[] =>
  fs.readdirSync(directory, {withFileTypes: true}).flatMap(entry => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listSourceFiles(entryPath);
    return /\.(?:tsx|ts|jsx)$/.test(entry.name) ? [entryPath] : [];
  });

const literalText = (node: any): string[] => {
  if (!node) return [];
  if (
    ts.isStringLiteral(node) ||
    ts.isNoSubstitutionTemplateLiteral(node) ||
    ts.isJsxText(node)
  ) {
    return [node.text];
  }
  if (ts.isTemplateExpression(node)) {
    return [
      node.head.text,
      ...node.templateSpans.flatMap((span: any) => [
        span.literal.text,
        ...literalText(span.expression),
      ]),
    ];
  }
  if (ts.isArrayLiteralExpression(node)) {
    return node.elements.flatMap((element: any) => literalText(element));
  }
  if (ts.isConditionalExpression(node)) {
    return [
      ...literalText(node.whenTrue),
      ...literalText(node.whenFalse),
    ];
  }
  return [];
};

const getVisibleCopy = (filePath: string): string[] => {
  const sourceText = fs.readFileSync(filePath, 'utf8');
  const extension = path.extname(filePath);
  const sourceFile = ts.createSourceFile(
    filePath,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    extension === '.tsx'
      ? ts.ScriptKind.TSX
      : extension === '.jsx'
        ? ts.ScriptKind.JSX
        : ts.ScriptKind.TS,
  );
  const copy: string[] = [];

  const visit = (node: any, insideJsxExpression = false) => {
    if (ts.isJsxText(node)) copy.push(node.text);

    if (
      ts.isJsxAttribute(node) &&
      visibleAttributeNames.has(node.name.getText(sourceFile))
    ) {
      copy.push(...literalText(node.initializer));
    }

    if (
      ts.isPropertyAssignment(node) &&
      visibleAttributeNames.has(node.name.getText(sourceFile).replaceAll(/^['"]|['"]$/g, ''))
    ) {
      copy.push(...literalText(node.initializer));
    }

    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.expression.getText(sourceFile) === 'Alert' &&
      node.expression.name.text === 'alert'
    ) {
      copy.push(...node.arguments.slice(0, 2).flatMap((arg: any) => literalText(arg)));
    }

    if (insideJsxExpression && ts.isStringLiteralLike(node)) {
      copy.push(node.text);
    }

    const nextInsideJsxExpression =
      insideJsxExpression || ts.isJsxExpression(node);
    ts.forEachChild(node, (child: any) =>
      visit(child, nextInsideJsxExpression),
    );
  };

  visit(sourceFile);
  return copy;
};

describe('9Wolf product identity', () => {
  it('keeps Vega out of user-facing app copy while allowing technical names', () => {
    const sourceFiles = listSourceFiles(path.join(appRoot, 'src'));
    const visibleVegaReferences = sourceFiles.flatMap(filePath =>
      getVisibleCopy(filePath)
        .filter(
          text =>
            /\bvega\b/i.test(text) &&
            !/vega-cast|#vega-app/i.test(text),
        )
        .map(text => `${path.relative(appRoot, filePath)}: ${text.trim()}`),
    );

    expect(visibleVegaReferences).toEqual([]);
  });

  it('keeps the app name, Android ID, launcher icon, and splash assets branded', () => {
    const appConfig = fs.readFileSync(
      path.join(appRoot, 'app.config.js'),
      'utf8',
    );

    expect(appConfig).toContain("name: '9Wolf'");
    expect(appConfig).toContain("displayName: '9Wolf'");
    expect(appConfig).toContain("slug: 'ninewolf'");
    expect(appConfig).toContain("const PACKAGE_NAME = 'com.ninewolf.app'");
    expect(appConfig).toContain('package: PACKAGE_NAME');
    expect(appConfig).toContain(
      "foregroundImage: './assets/adaptive_icon.png'",
    );
    expect(appConfig).toContain("assetsDir: 'assets/bootsplash'");
    expect(
      fs.existsSync(path.join(appRoot, 'assets/adaptive_icon.png')),
    ).toBe(true);
    expect(fs.existsSync(path.join(appRoot, 'assets/9wolf-icon.svg'))).toBe(
      true,
    );
    expect(fs.existsSync(path.join(appRoot, 'assets/bootsplash/logo.png'))).toBe(
      true,
    );
  });
});
