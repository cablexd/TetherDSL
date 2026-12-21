import type { Expression } from '../types/Expression.ts'

class Shared {
    public routineInputs: Expression = {}
}

export default class RunScope {
    private parent: RunScope | null
    private variableValues: Map<string, any> = new Map()
    private shared: Shared

    constructor(parent?: RunScope) {
        this.parent = parent ?? null
        this.shared = (parent == null) ? new Shared() : parent.shared
    }

    private updateVariableRecurse(name: string, value: any): boolean {
        if (this.variableValues.has(name)) {
            this.variableValues.set(name, value)
            return true
        }

        return (this.parent == null) ? false : this.parent.updateVariableRecurse(name, value)
    }

    public getVariable(name: string): any {
        return this.variableValues.get(name) ?? (this.parent == null ? null : this.parent.getVariable(name))
    }

    public setVariable(name: string, value: any) {
        if (!this.updateVariableRecurse(name, value)) {
            this.variableValues.set(name, value)
        }
    }

    public getShared(): Shared {
        return this.shared
    }
}