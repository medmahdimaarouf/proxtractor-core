import { DEFAULT_RESSOURCES_PATH, Inject, PrxInjectable, RESSOURCES_PATH_PROVIDER_TOKEN } from "@proxtractor/common";
import * as fs from "fs";
import join from "path";
import { InvalidRessourceNameException } from "../errors";



@PrxInjectable()
export class RessourcesLoaderService {
    constructor(@Inject(RESSOURCES_PATH_PROVIDER_TOKEN) private ressourcesPath: string) { }

    public static fromRessourcePath(path: string): RessourcesLoaderService {
        return new RessourcesLoaderService(path);
    }
    public load(name: string, options?: { encoding?: null | undefined; flag?: string | undefined; } | null): Buffer;

    public load(name: string, options: | { encoding: BufferEncoding; flag?: string | undefined; } | BufferEncoding): string;

    public load(name: string, options?: | (fs.ObjectEncodingOptions & { flag?: string | undefined; }) | BufferEncoding | null): string | Buffer {
        if (this.exists(name))
            return fs.readFileSync(join.join(this.ressourcesPath, name), options);
        else throw new InvalidRessourceNameException(name, this.ressourcesPath);
    }

    public exists(path: string): boolean {
        return fs.existsSync(join.join(this.ressourcesPath, path));
    }
}