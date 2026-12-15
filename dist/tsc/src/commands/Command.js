"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Command = void 0;
const argparse_1 = require("argparse");
class Command {
    constructor(name, description) {
        this.name = name;
        this.description = description;
        this.parser = new argparse_1.ArgumentParser({ description: this.description });
        this.setArguments(this.parser);
    }
    /**
     * Parse args custom logic
     * @param args
     */
    parse(args) {
        // Remove command name itself
        args.splice(0, 1);
        // Stage networks such as hoodi_stage are plain --network choices
        return this.parser.parse_args(args);
    }
}
exports.Command = Command;
//# sourceMappingURL=Command.js.map