import type { IncomingMessage, ServerResponse } from "node:http";

export function createRebuildHandler(dir: string): (req: IncomingMessage, res: ServerResponse) => Promise<void>;
