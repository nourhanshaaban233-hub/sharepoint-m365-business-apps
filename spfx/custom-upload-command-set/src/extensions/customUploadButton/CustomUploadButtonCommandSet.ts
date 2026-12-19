import { Log } from '@microsoft/sp-core-library';
import {
  BaseListViewCommandSet,
  type Command,
  type IListViewCommandSetExecuteEventParameters
} from '@microsoft/sp-listview-extensibility';
import { BaseDialog } from '@microsoft/sp-dialog';

const LOG_SOURCE: string = 'CustomUploadButtonCommandSet';

/**
 * Custom dialog that loads a SharePoint page in an iframe
 */
class IFrameDialog extends BaseDialog {
  public render(): void {
    this.domElement.innerHTML = `
      <iframe src="https://contoso.sharepoint.com/sites/GroupdynamicSharePointdesign/SitePages/Home.aspx"
              width="100%" height="600px" style="border:none;"></iframe>
    `;
  }
}

export default class CustomUploadButtonCommandSet extends BaseListViewCommandSet<{}> {

  public onInit(): Promise<void> {
    Log.info(LOG_SOURCE, 'Initialized CustomUploadButtonCommandSet');

    // Always show the command
    const customCommand: Command = this.tryGetCommand('COMMAND_1');
    if (customCommand) {
      customCommand.visible = true;
    }

    return Promise.resolve();
  }

  public onExecute(event: IListViewCommandSetExecuteEventParameters): void {
    switch (event.itemId) {
      case 'COMMAND_1':
        const dialog = new IFrameDialog();
        dialog.show(); // Show the iframe dialog
        break;
      default:
        throw new Error('Unknown command');
    }
  }
}
