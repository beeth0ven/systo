# Changelog


## v0.1.0-alpha.8

[compare changes](https://github.com/beeth0ven/systo/compare/v0.1.0-alpha.7...v0.1.0-alpha.8)

### 💅 Refactors

- **test-utils:** Introduce typed test kits with named events and explicit source emissions ([#33](https://github.com/beeth0ven/systo/pull/33))

### 🏡 Chore

- **deps-dev:** Bump the dev-dependencies group across 1 directory with 6 updates ([#32](https://github.com/beeth0ven/systo/pull/32))

### ❤️ Contributors

- Beeth0ven ([@beeth0ven](https://github.com/beeth0ven))

## v0.1.0-alpha.7

[compare changes](https://github.com/beeth0ven/systo/compare/v0.1.0-alpha.6...v0.1.0-alpha.7)

### 🚀 Enhancements

- **docs:** Introduce executable test docs and `runScenario` spec runner ([#22](https://github.com/beeth0ven/systo/pull/22))

### 💅 Refactors

- **core:** Extract EventOrEvents type and apply across systems ([#18](https://github.com/beeth0ven/systo/pull/18))
- **system:** Refine view operator with strict api ([#20](https://github.com/beeth0ven/systo/pull/20))

### 🏡 Chore

- **deps-dev:** Bump vitest from 4.1.12 to 5.1.0 ([#21](https://github.com/beeth0ven/systo/pull/21))

### ✅ Tests

- Align runSystemTest and SystemTestConfig generic parameters with Operator ([#19](https://github.com/beeth0ven/systo/pull/19))

### ❤️ Contributors

- Beeth0ven ([@beeth0ven](https://github.com/beeth0ven))

## v0.1.0-alpha.6

[compare changes](https://github.com/beeth0ven/systo/compare/v0.1.0-alpha.5...v0.1.0-alpha.6)

### 💅 Refactors

- **core:** Use unique symbol brand for Store state type ([9f2fe71](https://github.com/beeth0ven/systo/commit/9f2fe71))
- **core:** Add variance annotations to Store and System types ([6ff369f](https://github.com/beeth0ven/systo/commit/6ff369f))
- **core:** Reorder generic parameters to source-first order ([678b5ea](https://github.com/beeth0ven/systo/commit/678b5ea))
- **core:** Simplify scan config types for inference ([f8174bc](https://github.com/beeth0ven/systo/commit/f8174bc))
- **core:** Make Store state brand readonly ([5f72462](https://github.com/beeth0ven/systo/commit/5f72462))

### ✅ Tests

- **react:** Fix async effect timing and refactor test input handling ([f0d31a2](https://github.com/beeth0ven/systo/commit/f0d31a2))
- **react:** Add dispatch ordering test and match source dispatches by event ([acda8af](https://github.com/beeth0ven/systo/commit/acda8af))
- **util:** Support multiple source connections in test utils ([845f2b5](https://github.com/beeth0ven/systo/commit/845f2b5))
- **react:** Update multiple observer test to use dispatch events ([342a6cf](https://github.com/beeth0ven/systo/commit/342a6cf))
- **util:** Group test events by timestamp ([c43726e](https://github.com/beeth0ven/systo/commit/c43726e))

### ❤️ Contributors

- Beeth0ven <beeth0vendev@gmail.com>

## v0.1.0-alpha.5

[compare changes](https://github.com/beeth0ven/systo/compare/v0.1.0-alpha.4...v0.1.0-alpha.5)

### 🚀 Enhancements

- **react:** Add side-effect management mechanism for asynchronous operations and state feedback ([#3](https://github.com/beeth0ven/systo/pull/3))

### 🎨 Styles

- Fix formatting and remove unnecessary blank lines ([6534036](https://github.com/beeth0ven/systo/commit/6534036))

### ❤️ Contributors

- Beeth0ven ([@beeth0ven](https://github.com/beeth0ven))

## v0.1.0-alpha.4

[compare changes](https://github.com/beeth0ven/systo/compare/v0.1.0-alpha.3...v0.1.0-alpha.4)

### 📦 Build

- Simplify release:alpha script by using changelogen --push flag ([f01785d](https://github.com/beeth0ven/systo/commit/f01785d))

### ❤️ Contributors

- Beeth0ven ([@beeth0ven](https://github.com/beeth0ven))

## v0.1.0-alpha.3

[compare changes](https://github.com/beeth0ven/systo/compare/v0.1.0-alpha.2...v0.1.0-alpha.3)

### 📖 Documentation

- Update README with GitHub Packages registry and improved formatting ([f4895a9](https://github.com/beeth0ven/systo/commit/f4895a9))

### 📦 Build

- Update release script and publish configuration ([8906730](https://github.com/beeth0ven/systo/commit/8906730))
- Add alpha tag to npm publish configuration ([d933ab6](https://github.com/beeth0ven/systo/commit/d933ab6))

### 🏡 Chore

- **release:** V0.1.0-alpha.2 ([06ec8e1](https://github.com/beeth0ven/systo/commit/06ec8e1))

### ❤️ Contributors

- Beeth0ven <m13477051442@gmail.com>

## v0.1.0-alpha.2


### 🚀 Enhancements

- Add core architecture and system implementations ([4e1f473](https://github.com/beeth0ven/systo/commit/4e1f473))

### 📖 Documentation

- Add README and package.json for systo project ([bb74b14](https://github.com/beeth0ven/systo/commit/bb74b14))

### 📦 Build

- Add .gitignore file ([fce2ad7](https://github.com/beeth0ven/systo/commit/fce2ad7))
- Add eslint, prettier, and typescript configuration files ([2531776](https://github.com/beeth0ven/systo/commit/2531776))
- Update package name and publish configuration ([cb71cfc](https://github.com/beeth0ven/systo/commit/cb71cfc))
- Add changelogen dependency and update release script ([6ded98c](https://github.com/beeth0ven/systo/commit/6ded98c))
- Update release script and publish configuration ([8906730](https://github.com/beeth0ven/systo/commit/8906730))

### 🎨 Styles

- Format code and add test to prettierignore ([de8db4b](https://github.com/beeth0ven/systo/commit/de8db4b))

### ❤️ Contributors

- Beeth0ven <m13477051442@gmail.com>

