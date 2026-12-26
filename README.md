# @grully/i18n-rmu

Rul MarkUp renderer plugin for [@grully/i18n](https://www.npmjs.com/package/@grully/i18n). It lets translation files use [Rul MarkUp](https://github.com/Rul991/rmu) (`.rmu`) syntax while the core plugin handles locale selection, caching, fallback, and language switching.

- **`.rmu` translation files.** Each language lives in `locales/<lang>/`; nested paths form keys such as `start/start`.
- **RMU template features.** Use HTML tags, `#{expr}` / `!{expr}` interpolation, `<if>`, `<each>`, `<for>`, `<while>`, `<js>` blocks, mixins, blocks, and imports in translations.
- **Standard RMU compile options.** Configure `format`, `indent`, and `root` through `i18nRmu(options)`.
- **Options stay accessible.** The returned plugin object exposes `options`.
- **Cache and dev modes.** With `needCache: true`, templates are compiled at startup with `compileFileSync()`. With `needCache: false`, files render from disk with `renderSync()`, so edits are picked up on the next call.

```typescript
// locales/en/start/start.rmu: <p>Hello, #{name}!</p>
bot.use(i18n({ folder: 'locales', defaultLocale: 'en', plugin: i18nRmu() }))

bot.command('start', async ctx => {
    await ctx.reply(ctx.t('start/start', { name: 'Ann' })) //=> "<p>Hello, Ann!</p>"
})
```

## Contents

- [Getting started](#getting-started)
- [Plugin options](#plugin-options)
- [Notes](#notes)
- [Related packages](#related-packages)

## Getting started

Install grammY, the core i18n package, and the RMU plugin:

```bash
npm install grammy @grully/i18n @grully/i18n-rmu
```

Create a translation file for each language:

`locales/en/start/start.rmu`:

```rmu
<p>Hello, #{name}!</p>
```

`locales/ru/start/start.rmu`:

```rmu
<p>Привет, #{name}!</p>
```

Use the plugin in your bot:

```typescript
import { Api, Bot, session, type Context, type SessionFlavor } from "grammy"
import i18n, {
    type GrullyI18nApiFlavor,
    type GrullyI18nFlavor,
    type GrullyI18nSessionData,
} from "@grully/i18n"
import i18nRmu from "@grully/i18n-rmu"

type BotContext = GrullyI18nFlavor<Context & SessionFlavor<GrullyI18nSessionData>>
type BotApi = GrullyI18nApiFlavor<Api>

const bot = new Bot<BotContext, BotApi>(process.env.TOKEN!)

bot.use(session({
    initial: () => ({ languageCode: "en" }),
}))

bot.use(i18n<BotContext>({
    folder: "locales",
    defaultLocale: "en",
    plugin: i18nRmu(),
}))

bot.command("start", async ctx => {
    await ctx.reply(ctx.t("start/start", { name: ctx.from?.first_name }))
})

bot.command("set_lang", async ctx => {
    const lang = ctx.match || "en"
    const applied = ctx.i18n.setLanguage(lang)

    await ctx.reply(applied)
})

bot.start()
```

RMU templates can output HTML, and `#{...}` escapes interpolated values. If you send HTML to Telegram, set `parse_mode: "HTML"` on replies.

## Plugin options

`i18nRmu()` accepts `CompileOptions` from `@rulmarkup/core`, except `filename`, which is filled with the current translation file path:

```typescript
const rmuPlugin = i18nRmu({
    // "preserve" (default) or "pretty"
    format: "pretty",
    // Indentation width for "pretty" (0..16, default 4)
    indent: 2,
    // Base folder for imports starting with "/" (defaults to the locales folder)
    root: "locales",
})

rmuPlugin.options // exposed options object
```

When `root` is not set, imports starting with `/` resolve from the `folder` passed to `@grully/i18n`. Relative imports (`./`, `../`) resolve from the current `.rmu` file.

## Notes

`@grully/i18n` uses a synchronous `ctx.t()` API, so this plugin uses `compileFileSync()` and `renderSync()`. Templates with top-level `await` throw RMU's `async-template` error.

Compile errors do not stop the bot from starting. In cache mode, `@grully/i18n` catches compile errors during middleware initialization, passes them to `onError` with `phase: "compile"`, and leaves that locale entry out of the cache so fallback can run. In dev mode, errors happen during `renderSync()` and are passed to `onError` with `phase: "render"`.

When a template fails to render, `@grully/i18n` falls back to `defaultLocale`. If both fail, `onError` receives the RMU error and `ctx.t()` returns the `{{ key }}` placeholder. Missing translations after fallback are also reported with `phase: "missing"`.

## Related packages

- [@grully/i18n](https://www.npmjs.com/package/@grully/i18n): core plugin
- [@grully/i18n-pug](https://www.npmjs.com/package/@grully/i18n-pug): Pug renderer
- [@grully/i18n-nunjucks](https://www.npmjs.com/package/@grully/i18n-nunjucks): Nunjucks renderer
