import { type GrullyI18nPlugin } from '@grully/i18n'
import {
    compileFileSync,
    renderSync,
    type CompileOptions
} from '@rulmarkup/core'
import { readFileSync } from 'node:fs'

export type GrullyI18nRmuOptions = Omit<CompileOptions, 'filename'>

export type GrullyI18nRmuPlugin = GrullyI18nPlugin & {
    options: GrullyI18nRmuOptions
}

/**
 * Creates a Grully i18n plugin that uses Rul MarkUp (.rmu) templates for translation files
 */
const i18nRmu = (options: GrullyI18nRmuOptions = {}): GrullyI18nRmuPlugin => {
    const createCompileOptions = (filePath: string, rootFolder: string): CompileOptions => ({
        root: rootFolder,
        ...plugin.options,
        filename: filePath
    })

    const plugin: GrullyI18nRmuPlugin = {
        options,
        extension: 'rmu',
        render({
            path: filePath,
            vars = {},
            rootFolder
        }) {
            const source = readFileSync(filePath, 'utf-8')

            return renderSync(
                source,
                vars,
                createCompileOptions(filePath, rootFolder)
            )
        },
        compile({
            path: filePath,
            rootFolder
        }) {
            const renderFn = compileFileSync(
                filePath,
                createCompileOptions(filePath, rootFolder)
            )

            return vars => renderFn(vars ?? {}) as string
        },
    }

    return plugin
}

export default i18nRmu
