declare interface ICustomUploadButtonCommandSetStrings {
  Command1: string;
  Command2: string;
}

declare module 'CustomUploadButtonCommandSetStrings' {
  const strings: ICustomUploadButtonCommandSetStrings;
  export = strings;
}
