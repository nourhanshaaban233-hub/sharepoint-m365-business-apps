# 🔘 SPFx Upload Command Set

**Adds an *Upload* button to the toolbar of SharePoint document libraries.** The button opens the [Smart Document Uploader](../../pages/smart-document-uploader/README.md) in a dialog, so users upload through the guided, standardised flow instead of the default upload.

![SPFx](https://img.shields.io/badge/SPFx-1.19-3178C6)
![TypeScript](https://img.shields.io/badge/TypeScript-4.7-3178C6?logo=typescript&logoColor=white)
![Node](https://img.shields.io/badge/Node-18.17-339933?logo=nodedotjs&logoColor=white)

---

## How it works

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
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
