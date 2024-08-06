export type TaskMetaDataTypes = "description" | "title" | "version" | "image";

export class TaskTemplateMetaData extends Map<TaskMetaDataTypes, string> {}
