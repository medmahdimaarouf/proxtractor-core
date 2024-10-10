export abstract class FileStoreAdapter {
  abstract create(filePath: string): Promise<void>;
  abstract read(filePath: string): Promise<string>;

  abstract write(filePath: string, content: string): Promise<void>;

  abstract delete(filePath: string): Promise<void>;

  abstract exists(filePath: string): Promise<boolean>;

  abstract list(directoryPath: string): Promise<string[]>;

  abstract mkdir(directoryPath: string): Promise<void>;

  abstract rmdir(directoryPath: string): Promise<void>;

  abstract rename(oldFilePath: string, newFilePath: string): Promise<void>;

  abstract stat(filePath: string): Promise<import("fs").Stats>;
  abstract copy(sourceFilePath: string, destinationFilePath: string): Promise<void>;
  abstract move(sourceFilePath: string, destinationFilePath: string): Promise<void>;
  abstract watch(filePath: string, callback: (eventType: string, filename?: string) => void): void;
  abstract unwatch(filePath: string): void;
  abstract close(): Promise<void>;

  abstract existsSync(filePath: string): boolean;
  abstract listSync(directoryPath: string): string[];
  abstract mkdirSync(directoryPath: string): void;
  abstract rmdirSync(directoryPath: string): void;
  abstract renameSync(oldFilePath: string, newFilePath: string): void;
  abstract statSync(filePath: string): import("fs").Stats;
  abstract copySync(sourceFilePath: string, destinationFilePath: string): void;
  abstract moveSync(sourceFilePath: string, destinationFilePath: string): void;
  abstract watchSync(filePath: string, callback: (eventType: string, filename?: string) => void): void;
  abstract unwatchSync(filePath: string): void;
  abstract closeSync(): void;
  abstract createSync(filePath: string): void;
  abstract readSync(filePath: string): string;
  abstract writeSync(filePath: string, content: string): void;
  abstract deleteSync(filePath: string): void;
  abstract readJsonSync(filePath: string): any;
  abstract writeJsonSync(filePath: string, data: any): void;
  abstract readJson(filePath: string): Promise<any>;
  abstract writeJson(filePath: string, data: any): Promise<void>;
  abstract existsRecursive(directoryPath: string): Promise<boolean>;
  abstract listRecursive(directoryPath: string): Promise<string[]>;
  abstract mkdirRecursive(directoryPath: string): Promise<void>;
  abstract rmdirRecursive(directoryPath: string): Promise<void>;
  abstract renameRecursive(oldDirectoryPath: string, newDirectoryPath: string): Promise<void>;
  abstract copyRecursive(sourceDirectoryPath: string, destinationDirectoryPath: string): Promise<void>;
  abstract moveRecursive(sourceDirectoryPath: string, destinationDirectoryPath: string): Promise<void>;
  abstract watchRecursive(directoryPath: string, callback: (eventType: string, filename?: string) => void): void;
  abstract unwatchRecursive(directoryPath: string): void;
  abstract closeRecursive(): Promise<void>;
  abstract existsRecursiveSync(directoryPath: string): boolean;
  abstract listRecursiveSync(directoryPath: string): string[];
  abstract mkdirRecursiveSync(directoryPath: string): void;
  abstract rmdirRecursiveSync(directoryPath: string): void;
  abstract renameRecursiveSync(oldDirectoryPath: string, newDirectoryPath: string): void;
  abstract copyRecursiveSync(sourceDirectoryPath: string, destinationDirectoryPath: string): void;
  abstract moveRecursiveSync(sourceDirectoryPath: string, destinationDirectoryPath: string): void;
  abstract watchRecursiveSync(directoryPath: string, callback: (eventType: string, filename?: string) => void): void;
  abstract unwatchRecursiveSync(directoryPath: string): void;
  abstract closeRecursiveSync(): void;
  abstract createRecursiveSync(directoryPath: string): void;
  abstract readRecursiveSync(directoryPath: string): string;
  abstract writeRecursiveSync(directoryPath: string, content: string): void;
  abstract deleteRecursiveSync(directoryPath: string): void;
  abstract readJsonRecursiveSync(directoryPath: string): any;
  abstract writeJsonRecursiveSync(directoryPath: string, data: any): void;
  abstract readJsonRecursive(directoryPath: string): Promise<any>;
  abstract writeJsonRecursive(directoryPath: string, data: any): Promise<void>;
  abstract watchFile(filePath: string, callback: (eventType: string, filename?: string) => void): void;
  abstract unwatchFile(filePath: string): void;
  abstract closeFile(): Promise<void>;
  abstract existsFileSync(filePath: string): boolean;
  abstract listFileSync(directoryPath: string): string[];
  abstract mkdirFileSync(directoryPath: string): void;
  abstract rmdirFileSync(directoryPath: string): void;
  abstract renameFileSync(oldFilePath: string, newFilePath: string): void;
  abstract statFileSync(filePath: string): import("fs").Stats;
  abstract copyFileSync(sourceFilePath: string, destinationFilePath: string): void;
  abstract moveFileSync(sourceFilePath: string, destinationFilePath: string): void;
  abstract watchFileSync(filePath: string, callback: (eventType: string, filename?: string) => void): void;
  abstract unwatchFileSync(filePath: string): void;
  abstract closeFileSync(): void;
  abstract createFileSync(filePath: string): void;
  abstract readFileSync(filePath: string): string;
  abstract writeFileSync(filePath: string, content: string): void;
  abstract deleteFileSync(filePath: string): void;
  abstract readJsonFileSync(filePath: string): any;
  abstract writeJsonFileSync(filePath: string, data: any): void;
  abstract readJsonFile(filePath: string): Promise<any>;
  abstract writeJsonFile(filePath: string, data: any): Promise<void>;
  abstract watchDirectory(directoryPath: string, callback: (eventType: string, filename?: string) => void): void;
  abstract unwatchDirectory(directoryPath: string): void;
  abstract closeDirectory(): Promise<void>;
  abstract existsDirectorySync(directoryPath: string): boolean;
  abstract listDirectorySync(directoryPath: string): string[];
  abstract mkdirDirectorySync(directoryPath: string): void;
  abstract rmdirDirectorySync(directoryPath: string): void;
  abstract renameDirectorySync(oldDirectoryPath: string, newDirectoryPath: string): void;
  abstract copyDirectorySync(sourceDirectoryPath: string, destinationDirectoryPath: string): void;
  abstract moveDirectorySync(sourceDirectoryPath: string, destinationDirectoryPath: string): void;
}
