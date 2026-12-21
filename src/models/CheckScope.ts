import { validateTypeAgainstSchema } from '../routine-validator.ts'
import type { ExpressionType, ObjectRoutineInputSchema } from '../types/ExpressionType.ts'

class Shared {
    public routineInputSchema: ObjectRoutineInputSchema = {
        type: 'object',
        properties: {}
    }
}

export default class CheckScope {
    private parent: CheckScope | null
    private variablesTypes: Map<string, ExpressionType> = new Map()
    private shared: Shared

    constructor(parent?: CheckScope) {
        this.parent = parent ?? null
        this.shared = (parent == null) ? new Shared() : parent.shared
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

    public getShared(): Shared {
        return this.shared
    }
}