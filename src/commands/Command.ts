import { ArgumentParser } from 'argparse';

export abstract class Command {
  protected parser: ArgumentParser;

  protected constructor(public name: string, protected description: string) {
    this.parser = new ArgumentParser({ description: this.description });
    this.setArguments(this.parser);
  }

  abstract setArguments(parser: ArgumentParser): void;

  /**
   * Parse args custom logic
   * @param args
   */
  parse(args: any[]) {
    // Remove command name itself
    args.splice(0, 1);

    // Stage networks such as hoodi_stage are plain --network choices
    return this.parser.parse_args(args);
  }

  abstract run(args: any): void;
}
