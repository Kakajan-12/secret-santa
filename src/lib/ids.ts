import { randomBytes } from "node:crypto";

export const newId = () => randomBytes(8).toString("base64url");
export const newSecret = () => randomBytes(18).toString("base64url");
