// Who touches a top-level name? Scope-aware (a parameter or local with the same name is NOT counted).
// Usage: node tests/globals.js <folder holding acorn> <name,name,...> [--rewrite name=expression] <file.js> [file.js ...]
// --rewrite replaces every plain READ of that name with the expression, in place. Writes, the declaration and
// {name} shorthands are never rewritten: they are listed as LEFT FOR HAND, because moving a write is a decision.
// Prints every read and write of each name that resolves to the page's shared top level, with the
// enclosing top-level function. Ends with a RECORD line per name. Exit 2 if a file does not parse.
const path = require('path'), fs = require('fs')
const [acornDir, nameList, ...rest] = process.argv.slice(2)
const rewrites = {}
while (rest[0] === '--rewrite') { const [name, expression] = rest[1].split('='); rewrites[name] = expression; rest.splice(0, 2) }
const files = rest
const acorn = require(path.resolve(acornDir))
const wanted = new Set(nameList.split(','))
const found = Object.fromEntries([...wanted].map(name => [name, []]))

function patternNames(node, out) {
  if (!node) return out
  if (node.type === 'Identifier') out.push(node.name)
  else if (node.type === 'ObjectPattern') node.properties.forEach(p => patternNames(p.type === 'RestElement' ? p.argument : p.value, out))
  else if (node.type === 'ArrayPattern') node.elements.forEach(e => patternNames(e, out))
  else if (node.type === 'RestElement') patternNames(node.argument, out)
  else if (node.type === 'AssignmentPattern') patternNames(node.left, out)
  return out
}
const isFunction = node => /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(node.type)
function children(node) {
  const list = []
  for (const key of Object.keys(node)) {
    if (key === 'type' || key === 'start' || key === 'end' || key === 'loc') continue
    const value = node[key]
    if (Array.isArray(value)) value.forEach(v => v && typeof v.type === 'string' && list.push([key, v]))
    else if (value && typeof value.type === 'string') list.push([key, value])
  }
  return list
}
// var and function declarations belong to the nearest function, wherever they are written inside it
function hoisted(node, out, top = true) {
  if (!top && isFunction(node)) { if (node.type === 'FunctionDeclaration') out.push(node.id.name); return out }
  if (node.type === 'VariableDeclaration' && node.kind === 'var') node.declarations.forEach(d => patternNames(d.id, out))
  children(node).forEach(([, child]) => hoisted(child, out, false))
  return out
}
// let, const and class belong to the block they are written in
function blockNames(statements) {
  const out = []
  for (const s of statements) {
    if (s.type === 'VariableDeclaration' && s.kind !== 'var') s.declarations.forEach(d => patternNames(d.id, out))
    if (s.type === 'ClassDeclaration') out.push(s.id.name)
  }
  return out
}
function walk(node, scopes, owner, file, role) {
  if (node.type === 'Identifier') {
    if (wanted.has(node.name) && !scopes.some(scope => scope.has(node.name)))
      found[node.name].push({ file, path: currentPath, line: node.loc.start.line, start: node.start, end: node.end, owner, kind: role })
    return
  }
  if (isFunction(node)) {
    const names = new Set(hoisted(node.body, []))
    node.params.forEach(p => patternNames(p, []).forEach(n => names.add(n)))
    if (node.type === 'FunctionExpression' && node.id) names.add(node.id.name)
    if (node.body.type === 'BlockStatement') blockNames(node.body.body).forEach(n => names.add(n))
    const inner = owner === '(top level)' ? (node.id ? node.id.name : '(top level, in a function value)') : owner
    const next = [...scopes, names]
    node.params.forEach(p => walk(p, next, inner, file, 'param'))
    if (node.body.type === 'BlockStatement') node.body.body.forEach(s => walk(s, next, inner, file, 'read'))
    else walk(node.body, next, inner, file, 'read')
    return
  }
  let next = scopes
  if (node.type === 'BlockStatement' || node.type === 'StaticBlock') next = [...scopes, new Set(blockNames(node.body))]
  if (node.type === 'SwitchStatement') next = [...scopes, new Set(blockNames(node.cases.flatMap(c => c.consequent)))]
  if (/^For(In|Of)?Statement$/.test(node.type)) {
    const head = node.init || node.left
    if (head && head.type === 'VariableDeclaration' && head.kind !== 'var') next = [...scopes, new Set(blockNames([head]))]
  }
  if (node.type === 'CatchClause') next = [...scopes, new Set(patternNames(node.param, []))]
  if (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') if (node.id) next = [...scopes, new Set([node.id.name])]
  for (const [key, child] of children(node)) {
    if (node.type === 'MemberExpression' && key === 'property' && !node.computed) continue
    if ((node.type === 'Property' || node.type === 'MethodDefinition' || node.type === 'PropertyDefinition') && key === 'key' && !node.computed) continue
    if ((node.type === 'LabeledStatement' || node.type === 'BreakStatement' || node.type === 'ContinueStatement') && key === 'label') continue
    let childRole = 'read'
    if (node.type === 'Property' && node.shorthand) childRole = 'shorthand'
    if (node.type === 'AssignmentExpression' && key === 'left') childRole = node.operator === '=' ? 'write' : 'read+write'
    if (node.type === 'UpdateExpression') childRole = 'read+write'
    if (node.type === 'VariableDeclarator' && key === 'id') childRole = 'declared'
    if (node.type === 'Property' && key === 'value' && role !== 'read') childRole = role
    if ((node.type === 'ArrayPattern' || node.type === 'ObjectPattern' || node.type === 'RestElement') ) childRole = role
    if (node.type === 'AssignmentPattern' && key === 'left') childRole = role
    walk(child, next, owner, file, childRole)
  }
}
let currentPath
for (const file of files) {
  currentPath = file
  let tree
  try { tree = acorn.parse(fs.readFileSync(file, 'utf8'), { ecmaVersion: 'latest', sourceType: 'script', locations: true, allowAwaitOutsideFunction: true }) }
  catch (error) { console.log('DOES NOT PARSE:', file, error.message); process.exit(2) }
  // the top level of every file is one shared scope on the page, so nothing is hidden at depth 0
  tree.body.forEach(statement => walk(statement, [], '(top level)', path.basename(file), 'read'))
}
for (const name of wanted) {
  const uses = found[name], by = {}
  for (const use of uses) { const key = use.file + ' ' + use.owner; (by[key] ||= []).push(use.line + (use.kind === 'read' ? '' : ' ' + use.kind.toUpperCase())) }
  console.log('\n== ' + name)
  for (const [key, lines] of Object.entries(by)) console.log('  ' + key.padEnd(44) + lines.join(', '))
  console.log('RECORD: ' + name + ' uses=' + uses.length + ' writes=' + uses.filter(u => u.kind.includes('write')).length + ' declared=' + uses.filter(u => u.kind === 'declared').length + ' places=' + Object.keys(by).length)
}
// All names are rewritten in one pass per file, last position first, because every replacement moves the text after it.
const planned = Object.entries(rewrites).flatMap(([name, expression]) => found[name].filter(use => use.kind === 'read').map(use => ({ ...use, name, expression })))
for (const file of new Set(planned.map(use => use.path))) {
  let text = fs.readFileSync(file, 'utf8')
  for (const use of planned.filter(u => u.path === file).sort((a, b) => b.start - a.start)) {
    if (text.slice(use.start, use.end) !== use.name) { console.log('REFUSED, nothing written: text is not', use.name, 'at', file, use.line); process.exit(3) }
    text = text.slice(0, use.start) + use.expression + text.slice(use.end)
  }
  fs.writeFileSync(file, text)
}
for (const [name, expression] of Object.entries(rewrites)) {
  const kept = found[name].filter(use => use.kind !== 'read')
  console.log('REWRITE: ' + name + ' -> ' + expression + ' reads-rewritten=' + planned.filter(u => u.name === name).length + ' LEFT FOR HAND=' + kept.length + (kept.length ? ' (' + kept.map(u => u.file + ':' + u.line + ' ' + u.kind).join(', ') + ')' : ''))
}
