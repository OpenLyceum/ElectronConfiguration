import { ElectronConfigurationKeyboardHelpContent } from "../../common/view/ElectronConfigurationKeyboardHelpContent.js";
export class PatternsInTheTableKeyboardHelpContent extends ElectronConfigurationKeyboardHelpContent {
  public constructor() {
    super({ includeTimeControls: true, editable: false });
  }
}
