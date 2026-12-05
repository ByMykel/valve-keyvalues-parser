import { parse as parse1, stringify as stringify1 } from "@node-steam/vdf"
import { parse as parse2, stringify as stringify2 } from "vdf-parser"
// @ts-ignore
import { parse as parse3 } from "kvparser"

import { Library } from "./types"

export const libraries: Library[] = [
    {
        name: "@node-steam/vdf",
        npm: "https://www.npmjs.com/package/@node-steam/vdf",
        github: "https://github.com/node-steam/vdf",
        parse: parse1,
        stringify: stringify1
    },
    {
        name: "vdf-parser",
        npm: "https://www.npmjs.com/package/vdf-parser",
        github: "https://github.com/p0358/vdf-parser",
        parse: parse2,
        stringify: stringify2
    },
    {
        name: "kvparser",
        npm: "https://www.npmjs.com/package/kvparser",
        github: "https://github.com/DoctorMcKay/node-kvparser",
        parse: parse3,
        stringify: null
    }
]
