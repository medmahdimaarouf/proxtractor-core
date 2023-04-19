import path from "path";

/**
 * You can upload any file to your firebase storage in according to your firebase access config in config/firebase-storage.config.js
 * @returns Promise(done(publicUrl) ,err(error)) , all of those args can not be defined , if any error occured will be called in error before throwing for .catch
 * @param {File} file - The file get from multer or express-fileupload
 * @param {string | undefined} path - path inside the firebase buket (shoold be start with '/' ) ,
 *  this argment can contain the full name of the uploading file  ,
 *  if it is undefined the file will be uploaded in the root of the packet
 * @param {string | null | undefined} name - name/base name of file , if it is null/undefined , the name will be generated as a unique name using the current time seconds
 */
export interface UpoadResult {
    url: string
}

export class StorageSerivce {
    baseDirectory = 'Jobot/';
    private static instance: StorageSerivce | null = null;

    private constructor(config?: any) {
        //cloudinary.config(config || '../');
    }
    public static getInstance(config?: any): StorageSerivce {
        if (!this.instance) this.instance = new StorageSerivce(config);
        return this.instance;
    }
    public upload(file: any, _path?: string | string[], name?: string, overwrite: boolean = true): Promise<UpoadResult> {
        return new Promise<UpoadResult>((resolve, reject) => {
            /*cloudinary.uploader.upload_stream({
                public_id: name || new Date().getTime().toString(),
                overwrite: overwrite,
                folder: path.join(this.baseDirectory, ..._path!)
            }, (err, result) => {
                if (err) {
                    if (reject) reject(err)
                    throw err;
                }
                else
                    if (resolve) resolve(result!);
            }).end(file.buffer || file.data || file);*/
        })

    }
}