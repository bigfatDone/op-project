import {QueryType} from "~/composables/type";

export function keyToLowerCase(query: Record<string, any>): QueryType {
    const _query: Record<string, any> = {}
    for (const queryKey in query) {
        _query[queryKey?.toLowerCase()] = query[queryKey]
    }
    return _query as QueryType
}
