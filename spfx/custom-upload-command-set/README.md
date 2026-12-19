# 🔘 SPFx Upload Command Set

**Adds an *Upload* button to the toolbar of SharePoint document libraries.** The button opens the [Smart Document Uploader](../../pages/smart-document-uploader/README.md) in a dialog, so users upload through the guided, standardised flow instead of the default upload.

![SPFx](https://img.shields.io/badge/SPFx-1.19-3178C6)
![TypeScript](https://img.shields.io/badge/TypeScript-4.7-3178C6?logo=typescript&logoColor=white)
![Node](https://img.shields.io/badge/Node-18.17-339933?logo=nodedotjs&logoColor=white)

---

## How it works

```mermaid
sequenceDiagram
    actor U as User
    participant L as Document library
    participant C as CustomUploadButtonCommandSet
    participant D as IFrameDialog
    participant P as Smart Document Uploader page
    U->>L: Opens a library
    L->>C: onInit → command made visible
    U->>C: Clicks "Upload"
    C->>D: onExecute('COMMAND_1') → dialog.show()
    D->>P: Loads the uploader in an iframe
    P-->>U: Guided upload with metadata
```

## Key files

| File | Purpose |
|---|---|
| `src/extensions/customUploadButton/CustomUploadButtonCommandSet.ts` | The command set: shows the button and opens `IFrameDialog` |
| `src/extensions/customUploadButton/CustomUploadButtonCommandSet.manifest.json` | Declares the command and its title |
| `config/package-solution.json` | Packages the `.sppkg` for the App Catalog |

Change the iframe URL in `CustomUploadButtonCommandSet.ts` to the page that hosts your uploader.

## Build and deploy

```bash
npm install
gulp serve                 # debug against a library
gulp bundle --ship
gulp package-solution --ship   # → sharepoint/solution/custom-upload-command-set.sppkg
```

Upload the `.sppkg` to the tenant **App Catalog** and add the app to the site.

---

[← Back to SharePoint & M365 Solutions](../../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
