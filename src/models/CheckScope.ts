import { validateTypeAgainstSchema } from '../routine-validator.ts'
import type { ExpressionType } from '../types/ExpressionType.ts'

export default class CheckScope {
    private parent: CheckScope | null
    private variablesTypes: Map<string, ExpressionType> = new Map()

    constructor(v?: CheckScope) {
        this.parent = v ?? null
    }

    public getVariableType(name: string): ExpressionType | null {
        return this.variablesTypes.get(name) ?? (this.parent == null ? null : this.parent.getVariableType(name))
    }

    public setVariableType(name: string, type: ExpressionType) {
        const currentType = this.getVariableType(name)

        if (currentType == null) {
            this.variablesTypes.set(name, type)
        } else {
            try {
                // check if updated type fits current type
                validateTypeAgainstSchema(type, currentType)
            } catch (err) {
                throw new Error('Cannot redefine variable type')
            }
        }
    }
}