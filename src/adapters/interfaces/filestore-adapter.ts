export abstract class FileStoreAdapter {
  public abstract init(): void;
  public abstract getFolder(path: string): void;
  public abstract createFolder(path: string): void;
  public abstract deleteFolder(path: string, name: string): void;
  public abstract createFile(fileName: string): void;
  public abstract deleteFile(fileName: string): void;
}
